import { Inject, Injectable, Optional } from '@nestjs/common';
import { Kafka } from 'kafkajs';
import type {
  Consumer,
  KafkaConfig as KafkaJsClientConfig,
} from 'kafkajs';
import type { OrderEventRecord } from '../../domain/model/order-event-record';
import type { OrderEventHandler } from '../../domain/port/order-event-handler';
import type {
  KafkaConsumerClient,
  KafkaConsumerRecordHandler,
} from '../../domain/port/kafka-consumer-client';
import {
  KAFKA_CONFIG_TOKEN,
  type KafkaConfig,
} from '../config/kafka.config';

interface BrokerMessage {
  readonly offset: string;
  readonly key: Buffer | null;
  readonly value: Buffer | null;
  readonly timestamp: string;
  readonly headers?: unknown;
}

function environment(name: string): string | undefined {
  const value = process.env[name]?.trim();
  return value ? value : undefined;
}

function environmentNumber(
  name: string,
  fallback: number,
  minimum: number,
): number {
  const raw = environment(name);
  if (!raw) {
    return fallback;
  }

  const parsed = Number(raw);
  return Number.isInteger(parsed) && parsed >= minimum ? parsed : fallback;
}

function environmentBoolean(name: string, fallback: boolean): boolean {
  const raw = environment(name)?.toLowerCase();
  if (!raw) {
    return fallback;
  }
  if (['true', '1', 'yes', 'on'].includes(raw)) {
    return true;
  }
  if (['false', '0', 'no', 'off'].includes(raw)) {
    return false;
  }
  return fallback;
}

function defaultKafkaConfig(): KafkaConfig {
  const groupId =
    environment('KAFKA_CONSUMER_GROUP_ID') ??
    environment('KAFKA_GROUP_ID') ??
    'order-events-consumer';
  const topicName = environment('KAFKA_TOPIC') ?? 'order-events';
  const brokers = (environment('KAFKA_BROKERS') ?? 'localhost:9092')
    .split(',')
    .map((broker) => broker.trim())
    .filter((broker) => broker.length > 0);

  return {
    clientId: environment('KAFKA_CLIENT_ID') ?? 'order-events-api',
    brokers: brokers.length > 0 ? brokers : ['localhost:9092'],
    connectionTimeout: environmentNumber(
      'KAFKA_CONNECTION_TIMEOUT_MS',
      10_000,
      1,
    ),
    authenticationTimeout: environmentNumber(
      'KAFKA_AUTHENTICATION_TIMEOUT_MS',
      10_000,
      1,
    ),
    requestTimeout: environmentNumber('KAFKA_REQUEST_TIMEOUT_MS', 30_000, 1),
    ssl: environmentBoolean('KAFKA_SSL', false),
    retry: {
      retries: environmentNumber('KAFKA_RETRIES', 5, 0),
      initialRetryTime: environmentNumber(
        'KAFKA_INITIAL_RETRY_TIME_MS',
        300,
        1,
      ),
      maxRetryTime: environmentNumber('KAFKA_MAX_RETRY_TIME_MS', 30_000, 1),
    },
    topic: {
      name: topicName,
      partitions: environmentNumber('KAFKA_TOPIC_PARTITIONS', 3, 1),
      replicationFactor: environmentNumber(
        'KAFKA_TOPIC_REPLICATION_FACTOR',
        1,
        1,
      ),
    },
    topicName,
    groupId,
    consumerGroupId: groupId,
    producer: {
      acks: -1,
      idempotent: true,
      allowAutoTopicCreation: false,
      maxInFlightRequests: 1,
    },
    consumer: {
      groupId,
      autoCommit: false,
      fromBeginning: environmentBoolean('KAFKA_FROM_BEGINNING', true),
      sessionTimeout: environmentNumber(
        'KAFKA_SESSION_TIMEOUT_MS',
        30_000,
        1,
      ),
      heartbeatInterval: environmentNumber(
        'KAFKA_HEARTBEAT_INTERVAL_MS',
        3_000,
        1,
      ),
    },
  };
}

@Injectable()
export class KafkajsConsumerClient implements KafkaConsumerClient {
  private readonly config: KafkaConfig;
  private readonly kafka: Kafka;
  private readonly consumer: Consumer;
  private readonly subscriptions = new Set<string>();
  private connecting?: Promise<void>;
  private connected = false;
  private running = false;

  constructor(
    @Optional()
    @Inject(KAFKA_CONFIG_TOKEN)
    config?: KafkaConfig,
  ) {
    this.config = config ?? defaultKafkaConfig();
    this.kafka = new Kafka(this.toKafkaOptions(this.config));
    this.consumer = this.kafka.consumer(this.toConsumerOptions(this.config));
  }

  async connect(): Promise<void> {
    if (this.connected) {
      return;
    }

    if (this.connecting) {
      await this.connecting;
      return;
    }

    this.connecting = this.consumer
      .connect()
      .then(() => {
        this.connected = true;
      })
      .finally(() => {
        this.connecting = undefined;
      });

    await this.connecting;
  }

  async subscribe(topic: string, fromBeginning?: boolean): Promise<void> {
    const normalizedTopic = topic?.trim();
    if (!normalizedTopic) {
      throw new Error('El topic de consumo es obligatorio.');
    }
    if (this.running) {
      throw new Error(
        'No se puede cambiar la suscripción después de iniciar el consumidor.',
      );
    }

    await this.connect();
    if (this.subscriptions.has(normalizedTopic)) {
      return;
    }

    await this.consumer.subscribe({
      topic: normalizedTopic,
      fromBeginning:
        fromBeginning ?? this.config.consumer?.fromBeginning ?? false,
    });
    this.subscriptions.add(normalizedTopic);
  }

  async run(handler: KafkaConsumerRecordHandler): Promise<void> {
    if (typeof handler !== 'function') {
      throw new Error('El manejador de registros es obligatorio.');
    }

    await this.connect();
    if (this.running) {
      return;
    }

    this.running = true;
    try {
      await this.consumer.run({
        autoCommit: false,
        eachMessage: async ({ topic, partition, message }) => {
          const record = this.toRecord(topic, partition, message);
          await handler(record);
        },
      });
    } catch (error) {
      this.running = false;
      throw error;
    }
  }

  async runWithHandler(handler: OrderEventHandler): Promise<void> {
    if (!handler || typeof handler.handle !== 'function') {
      throw new Error('El manejador de eventos es obligatorio.');
    }

    await this.run((record) => handler.handle(record));
  }

  async commitOffset(record: OrderEventRecord): Promise<void> {
    if (!this.connected) {
      throw new Error('El consumidor Kafka no está conectado.');
    }

    const nextOffset = this.nextOffset(record.offset);
    await this.consumer.commitOffsets([
      {
        topic: record.topic,
        partition: record.partition,
        offset: nextOffset,
      },
    ]);
  }

  async disconnect(): Promise<void> {
    try {
      await this.consumer.disconnect();
    } finally {
      this.connected = false;
      this.running = false;
      this.subscriptions.clear();
    }
  }

  async onApplicationShutdown(): Promise<void> {
    if (!this.connected && !this.running) {
      return;
    }
    await this.disconnect();
  }

  private toKafkaOptions(config: KafkaConfig): KafkaJsClientConfig {
    const sasl = this.toSasl(config);

    return {
      clientId: config.clientId,
      brokers: [...config.brokers],
      connectionTimeout: config.connectionTimeout,
      authenticationTimeout: config.authenticationTimeout,
      requestTimeout: config.requestTimeout,
      ssl: config.ssl,
      ...(sasl ? { sasl } : {}),
      retry: {
        retries: config.retry.retries,
        initialRetryTime: config.retry.initialRetryTime,
        maxRetryTime: config.retry.maxRetryTime,
      },
    };
  }

  private toConsumerOptions(config: KafkaConfig) {
    return {
      groupId:
        config.consumer?.groupId ??
        config.groupId ??
        config.consumerGroupId,
      sessionTimeout: config.consumer?.sessionTimeout,
      heartbeatInterval: config.consumer?.heartbeatInterval,
      allowAutoTopicCreation: false,
    };
  }

  private toSasl(config: KafkaConfig): KafkaJsClientConfig['sasl'] {
    const sasl = config.sasl;
    if (!sasl) {
      return undefined;
    }

    if (sasl.mechanism === 'aws') {
      if (
        !sasl.authorizationIdentity ||
        !sasl.accessKeyId ||
        !sasl.secretAccessKey
      ) {
        return undefined;
      }

      return {
        mechanism: 'aws',
        authorizationIdentity: sasl.authorizationIdentity,
        accessKeyId: sasl.accessKeyId,
        secretAccessKey: sasl.secretAccessKey,
        ...(sasl.sessionToken ? { sessionToken: sasl.sessionToken } : {}),
      };
    }

    if (!sasl.username || !sasl.password) {
      return undefined;
    }

    return {
      mechanism: sasl.mechanism,
      username: sasl.username,
      password: sasl.password,
    };
  }

  private toRecord(
    topic: string,
    partition: number,
    message: BrokerMessage,
  ): OrderEventRecord {
    const value = this.toText(message.value);
    const key = this.toText(message.key);
    const headers = this.toHeaders(message.headers);

    return {
      topic,
      partition,
      offset: message.offset,
      key,
      value,
      payload: value,
      headers,
      timestamp: message.timestamp,
    } as OrderEventRecord;
  }

  private toHeaders(headers: unknown): Record<string, string> {
    if (!headers || typeof headers !== 'object') {
      return {};
    }

    const decodedHeaders: Record<string, string> = {};
    for (const [name, rawValue] of Object.entries(
      headers as Record<string, unknown>,
    )) {
      const value = this.toHeaderValue(rawValue);
      if (value !== undefined) {
        decodedHeaders[name] = value;
      }
    }
    return decodedHeaders;
  }

  private toHeaderValue(value: unknown): string | undefined {
    if (Array.isArray(value)) {
      return value
        .map((entry) => this.toText(entry))
        .filter((entry): entry is string => entry !== null)
        .join(',');
    }

    return this.toText(value) ?? undefined;
  }

  private toText(value: unknown): string | null {
    if (value === null || value === undefined) {
      return null;
    }
    if (typeof value === 'string') {
      return value;
    }
    if (Buffer.isBuffer(value)) {
      return value.toString('utf8');
    }
    if (value instanceof Uint8Array) {
      return Buffer.from(value).toString('utf8');
    }
    return String(value);
  }

  private nextOffset(offset: string): string {
    try {
      return (BigInt(offset) + 1n).toString();
    } catch {
      throw new Error(`El offset recibido no es válido: ${offset}`);
    }
  }
}

export { KafkajsConsumerClient as KafkaJsConsumerClient };
export default KafkajsConsumerClient;