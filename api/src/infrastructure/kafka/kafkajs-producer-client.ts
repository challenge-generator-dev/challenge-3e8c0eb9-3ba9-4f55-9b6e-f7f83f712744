import {
  Inject,
  Injectable,
  Logger,
  OnApplicationBootstrap,
  OnApplicationShutdown,
  Optional,
} from '@nestjs/common';
import {
  Kafka,
  KafkaConfig as KafkaJsClientConfig,
  Message,
  Producer,
  ProducerRecord,
  RecordMetadata,
  SASLOptions,
} from 'kafkajs';
import { KAFKA_CONFIG_TOKEN, KafkaConfig } from '../config/kafka.config';
import { KafkaTopicSettings } from '../../domain/model/kafka-topic-settings';
import { OrderEventMessage } from '../../domain/model/order-event-message';
import { PublishReceipt } from '../../domain/model/publish-receipt';
import {
  KafkaOrderEventWriter,
  KafkaProducerClient,
  KafkaProducerMessage,
  KafkaProducerRecord,
  KafkaProducerSendResult,
} from '../../domain/port/kafka-producer-client';
import { errorMessage } from './kafka-error-message';

export class KafkaProducerValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'KafkaProducerValidationError';
  }
}

export class KafkaProducerSerializationError extends Error {
  readonly cause?: unknown;

  constructor(message: string, cause?: unknown) {
    super(message);
    this.name = 'KafkaProducerSerializationError';
    this.cause = cause;
  }
}

export class KafkaProducerSendError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'KafkaProducerSendError';
  }
}

/**
 * Adaptador de salida que implementa el puerto productor con KafkaJS. La
 * conexion es perezosa: arrancar la aplicacion no exige que el broker este
 * disponible y el primer envio (o el calentamiento en segundo plano) la abre.
 */
@Injectable()
export class KafkajsProducerClient
  implements KafkaProducerClient, KafkaOrderEventWriter, OnApplicationBootstrap, OnApplicationShutdown
{
  private static readonly WARM_UP_ATTEMPTS = 3;

  private readonly logger = new Logger(KafkajsProducerClient.name);
  private readonly config: KafkaConfig;
  private kafka?: Kafka;
  private producer?: Producer;
  private connectPromise?: Promise<Producer>;
  private connected = false;
  private closing = false;

  constructor(@Optional() @Inject(KAFKA_CONFIG_TOKEN) config?: KafkaConfig) {
    this.config = config ?? configurationFromEnvironment();
  }

  onApplicationBootstrap(): void {
    // No se espera la promesa: el servidor HTTP debe quedar escuchando aunque
    // Kafka tarde o nunca responda.
    this.warmUp().catch((error: unknown) => {
      this.logger.warn(`Kafka producer warm-up terminated: ${errorMessage(error)}`);
    });
  }

  async onApplicationShutdown(): Promise<void> {
    this.closing = true;
    const producer = this.producer;
    this.producer = undefined;
    this.connectPromise = undefined;
    this.connected = false;
    if (!producer) {
      return;
    }
    try {
      await producer.disconnect();
    } catch (error) {
      this.logger.warn(`Kafka producer shutdown failed: ${errorMessage(error)}`);
    }
  }

  async send(record: KafkaProducerRecord): Promise<KafkaProducerSendResult> {
    this.assertValidRecord(record);
    const producer = await this.ensureProducer();
    const payload: ProducerRecord = {
      topic: record.topic,
      messages: record.messages.map((message) => this.toKafkaMessage(message)),
      acks: record.acks ?? this.config.producer.acks,
      timeout: record.timeout,
    };

    let metadata: RecordMetadata[];
    try {
      metadata = await producer.send(payload);
    } catch (error) {
      if (isConnectionFailure(error)) {
        this.connected = false;
        this.connectPromise = undefined;
      }
      // Se propaga el error original: el caso de uso distingue timeout,
      // indisponibilidad y fallos de serializacion con la informacion del driver.
      throw error;
    }
    return this.toAcknowledgement(record.topic, metadata);
  }

  async write(message: OrderEventMessage, topic: string): Promise<PublishReceipt> {
    const payload = this.serialize(message);
    const orderId = readStringField(message, 'orderId');
    const eventId = readStringField(message, 'eventId');
    const acknowledgement = await this.send({
      topic,
      messages: [{ key: orderId.length > 0 ? orderId : null, value: payload }],
      acks: this.config.producer.acks,
    });
    return {
      eventId,
      orderId,
      topic: acknowledgement.topicName ?? acknowledgement.topic ?? topic,
      partition: acknowledgement.partition ?? 0,
      offset: String(acknowledgement.offset ?? acknowledgement.baseOffset ?? '0'),
      acknowledgedAt: new Date().toISOString(),
    };
  }

  private assertValidRecord(record: KafkaProducerRecord): void {
    if (typeof record.topic !== 'string' || record.topic.trim().length === 0) {
      throw new KafkaProducerValidationError('The Kafka record must declare a topic.');
    }
    if (!Array.isArray(record.messages) || record.messages.length === 0) {
      throw new KafkaProducerValidationError('The Kafka record must contain at least one message.');
    }
  }

  private toKafkaMessage(message: KafkaProducerMessage): Message {
    if (message.value === undefined) {
      throw new KafkaProducerValidationError('Each Kafka message must include a serialized value.');
    }
    const kafkaMessage: Message = { value: message.value };
    if (message.key !== undefined) {
      kafkaMessage.key = message.key;
    }
    if (message.headers !== undefined) {
      kafkaMessage.headers = { ...message.headers };
    }
    if (message.partition !== undefined) {
      kafkaMessage.partition = message.partition;
    }
    if (message.timestamp !== undefined) {
      kafkaMessage.timestamp = message.timestamp;
    }
    return kafkaMessage;
  }

  private toAcknowledgement(topic: string, metadata: readonly RecordMetadata[]): KafkaProducerSendResult {
    const first = metadata[0];
    if (!first) {
      throw new KafkaProducerSendError(`Kafka did not acknowledge the record sent to topic ${topic}.`);
    }
    return {
      topicName: first.topicName ?? topic,
      topic,
      partition: first.partition,
      offset: first.baseOffset,
      baseOffset: first.baseOffset,
      errorCode: first.errorCode,
    };
  }

  private serialize(message: OrderEventMessage): string {
    try {
      const payload = JSON.stringify(message);
      if (payload === undefined) {
        throw new KafkaProducerSerializationError('The order event could not be serialized to JSON.');
      }
      return payload;
    } catch (error) {
      if (error instanceof KafkaProducerSerializationError) {
        throw error;
      }
      throw new KafkaProducerSerializationError('The order event could not be serialized to JSON.', error);
    }
  }

  private async ensureProducer(): Promise<Producer> {
    if (this.closing) {
      throw new KafkaProducerSendError('The Kafka producer is shutting down.');
    }
    if (this.producer && this.connected) {
      return this.producer;
    }
    if (!this.connectPromise) {
      const pending = this.connectProducer();
      this.connectPromise = pending;
      // La promesa observada por el llamador propaga el fallo; este manejador
      // solo limpia el estado para permitir un nuevo intento posterior.
      pending.catch(() => {
        if (this.connectPromise === pending) {
          this.connectPromise = undefined;
        }
      });
    }
    return this.connectPromise;
  }

  private async connectProducer(): Promise<Producer> {
    const producer = this.producer ?? this.createProducer();
    try {
      await producer.connect();
      this.producer = producer;
      this.connected = true;
      return producer;
    } catch (error) {
      this.connected = false;
      this.producer = undefined;
      throw error;
    }
  }

  private createProducer(): Producer {
    if (!this.kafka) {
      this.kafka = new Kafka(this.buildKafkaOptions());
    }
    const idempotent = this.config.producer.idempotent;
    const configuredInFlight = this.config.producer.maxInFlightRequests;
    return this.kafka.producer({
      allowAutoTopicCreation: this.config.producer.allowAutoTopicCreation,
      idempotent,
      maxInFlightRequests: idempotent ? Math.min(Math.max(configuredInFlight, 1), 5) : configuredInFlight,
      retry: {
        retries: this.config.retry.retries,
        initialRetryTime: this.config.retry.initialRetryTime,
        maxRetryTime: this.config.retry.maxRetryTime,
      },
    });
  }

  private buildKafkaOptions(): KafkaJsClientConfig {
    return {
      clientId: this.config.clientId,
      brokers: [...this.config.brokers],
      connectionTimeout: this.config.connectionTimeout,
      authenticationTimeout: this.config.authenticationTimeout,
      requestTimeout: this.config.requestTimeout,
      ssl: this.config.ssl,
      sasl: this.buildSasl(),
      retry: {
        retries: this.config.retry.retries,
        initialRetryTime: this.config.retry.initialRetryTime,
        maxRetryTime: this.config.retry.maxRetryTime,
      },
    };
  }

  private buildSasl(): SASLOptions | undefined {
    const sasl = this.config.sasl;
    if (!sasl) {
      return undefined;
    }
    const username = sasl.username ?? '';
    const password = sasl.password ?? '';
    switch (sasl.mechanism) {
      case 'plain':
        return { mechanism: 'plain', username, password };
      case 'scram-sha-256':
        return { mechanism: 'scram-sha-256', username, password };
      case 'scram-sha-512':
        return { mechanism: 'scram-sha-512', username, password };
      case 'aws':
        return {
          mechanism: 'aws',
          authorizationIdentity: sasl.authorizationIdentity ?? username,
          accessKeyId: sasl.accessKeyId ?? '',
          secretAccessKey: sasl.secretAccessKey ?? '',
          sessionToken: sasl.sessionToken,
        };
      default:
        return undefined;
    }
  }

  private async warmUp(): Promise<void> {
    for (let attempt = 1; attempt <= KafkajsProducerClient.WARM_UP_ATTEMPTS; attempt += 1) {
      if (this.closing) {
        return;
      }
      try {
        await this.ensureProducer();
        this.logger.log(`Kafka producer connected to ${this.config.brokers.join(', ')}`);
        return;
      } catch (error) {
        this.logger.warn(
          `Kafka producer warm-up attempt ${attempt} failed: ${errorMessage(error)}`,
        );
        if (attempt < KafkajsProducerClient.WARM_UP_ATTEMPTS) {
          await delay(attempt * 250);
        }
      }
    }
    this.logger.warn(
      'Kafka is not available at startup; the producer will retry the connection on the first send.',
    );
  }
}

function configurationFromEnvironment(): KafkaConfig {
  const brokers = (process.env.KAFKA_BROKERS ?? 'localhost:9092')
    .split(',')
    .map((broker) => broker.trim())
    .filter((broker) => broker.length > 0);
  const topicName = process.env.KAFKA_TOPIC_NAME ?? process.env.KAFKA_ORDER_EVENTS_TOPIC ?? 'order-events';
  const groupId = process.env.KAFKA_GROUP_ID ?? 'order-events-group';
  const topic: KafkaTopicSettings = {
    name: topicName,
    partitions: integerFromEnvironment('KAFKA_TOPIC_PARTITIONS', 3),
    replicationFactor: integerFromEnvironment('KAFKA_TOPIC_REPLICATION_FACTOR', 1),
    waitForLeaders: true,
  };
  return {
    clientId: process.env.KAFKA_CLIENT_ID ?? 'order-events-producer',
    brokers: brokers.length > 0 ? brokers : ['localhost:9092'],
    connectionTimeout: integerFromEnvironment('KAFKA_CONNECTION_TIMEOUT_MS', 3000),
    authenticationTimeout: integerFromEnvironment('KAFKA_AUTHENTICATION_TIMEOUT_MS', 3000),
    requestTimeout: integerFromEnvironment('KAFKA_REQUEST_TIMEOUT_MS', 30000),
    ssl: booleanFromEnvironment('KAFKA_SSL', false),
    sasl: saslFromEnvironment(),
    retry: {
      retries: integerFromEnvironment('KAFKA_RETRIES', 5),
      initialRetryTime: integerFromEnvironment('KAFKA_INITIAL_RETRY_TIME_MS', 300),
      maxRetryTime: integerFromEnvironment('KAFKA_MAX_RETRY_TIME_MS', 30000),
    },
    topic,
    topicName,
    groupId,
    consumerGroupId: process.env.KAFKA_CONSUMER_GROUP_ID ?? groupId,
    producer: {
      acks: integerFromEnvironment('KAFKA_PRODUCER_ACKS', -1),
      idempotent: booleanFromEnvironment('KAFKA_PRODUCER_IDEMPOTENT', true),
      allowAutoTopicCreation: booleanFromEnvironment('KAFKA_PRODUCER_ALLOW_AUTO_TOPIC_CREATION', false),
      maxInFlightRequests: integerFromEnvironment('KAFKA_PRODUCER_MAX_IN_FLIGHT', 5),
    },
    consumer: {
      groupId,
      autoCommit: false,
      fromBeginning: false,
      sessionTimeout: 30000,
      heartbeatInterval: 3000,
    },
  };
}

function saslFromEnvironment(): KafkaConfig['sasl'] {
  const mechanism = process.env.KAFKA_SASL_MECHANISM?.trim().toLowerCase();
  const username = process.env.KAFKA_SASL_USERNAME;
  const password = process.env.KAFKA_SASL_PASSWORD;
  if (!mechanism && !username && !password) {
    return undefined;
  }
  if (mechanism === 'aws') {
    return {
      mechanism: 'aws',
      authorizationIdentity: process.env.KAFKA_SASL_AUTHORIZATION_IDENTITY,
      accessKeyId: process.env.KAFKA_AWS_ACCESS_KEY_ID,
      secretAccessKey: process.env.KAFKA_AWS_SECRET_ACCESS_KEY,
      sessionToken: process.env.KAFKA_AWS_SESSION_TOKEN,
    };
  }
  if (mechanism === 'plain' || mechanism === 'scram-sha-256' || mechanism === 'scram-sha-512') {
    return { mechanism, username, password };
  }
  return undefined;
}

function integerFromEnvironment(name: string, fallback: number): number {
  const raw = process.env[name];
  if (raw === undefined || raw.trim().length === 0) {
    return fallback;
  }
  const value = Number.parseInt(raw, 10);
  return Number.isFinite(value) ? value : fallback;
}

function booleanFromEnvironment(name: string, fallback: boolean): boolean {
  const raw = process.env[name]?.trim().toLowerCase();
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

function readStringField(value: unknown, field: string): string {
  if (typeof value !== 'object' || value === null) {
    return '';
  }
  const candidate = (value as Record<string, unknown>)[field];
  return typeof candidate === 'string' ? candidate : '';
}

function isConnectionFailure(error: unknown): boolean {
  const name = error instanceof Error ? error.name : '';
  const message = errorMessage(error);
  return (
    name.includes('Connection') ||
    name.includes('Disconnect') ||
    /connection|disconnected|broker/i.test(message)
  );
}

function delay(milliseconds: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}