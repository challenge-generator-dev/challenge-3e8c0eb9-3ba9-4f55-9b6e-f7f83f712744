import { registerAs } from '@nestjs/config';
import {
  KafkaTopicConfigEntry,
  KafkaTopicSettings,
  validateKafkaTopicSettings,
} from '../../domain/model/kafka-topic-settings';

export const KAFKA_CONFIG_NAMESPACE = 'kafka';
export const KAFKA_CONFIG_TOKEN = 'KAFKA_CONFIG';
export const KAFKA_CONFIG = KAFKA_CONFIG_TOKEN;

export interface KafkaRetrySettings {
  readonly retries: number;
  readonly initialRetryTime: number;
  readonly maxRetryTime: number;
}

export interface KafkaSaslConfig {
  readonly mechanism: 'plain' | 'scram-sha-256' | 'scram-sha-512' | 'aws';
  readonly username?: string;
  readonly password?: string;
  readonly authorizationIdentity?: string;
  readonly accessKeyId?: string;
  readonly secretAccessKey?: string;
  readonly sessionToken?: string;
}

export interface KafkaProducerSettings {
  readonly acks: number;
  readonly idempotent: boolean;
  readonly allowAutoTopicCreation: boolean;
  readonly maxInFlightRequests: number;
}

export interface KafkaConsumerSettings {
  readonly groupId: string;
  readonly autoCommit: boolean;
  readonly fromBeginning: boolean;
  readonly sessionTimeout: number;
  readonly heartbeatInterval: number;
}

export interface KafkaConfig {
  readonly clientId: string;
  readonly brokers: string[];
  readonly connectionTimeout: number;
  readonly authenticationTimeout: number;
  readonly requestTimeout: number;
  readonly ssl: boolean;
  readonly sasl?: KafkaSaslConfig;
  readonly retry: KafkaRetrySettings;
  readonly topic: KafkaTopicSettings;
  readonly topicName: string;
  readonly groupId: string;
  readonly consumerGroupId: string;
  readonly producer: KafkaProducerSettings;
  readonly consumer: KafkaConsumerSettings;
}

function readString(
  env: NodeJS.ProcessEnv,
  keys: readonly string[],
  fallback: string,
): string {
  for (const key of keys) {
    const value = env[key];
    if (typeof value === 'string' && value.trim().length > 0) {
      return value.trim();
    }
  }
  return fallback;
}

function readInteger(
  env: NodeJS.ProcessEnv,
  keys: readonly string[],
  fallback: number,
  minimum: number,
): number {
  const raw = readString(env, keys, '');
  if (!raw) {
    return fallback;
  }
  const value = Number(raw);
  return Number.isInteger(value) && value >= minimum ? value : fallback;
}

function readBoolean(
  env: NodeJS.ProcessEnv,
  keys: readonly string[],
  fallback: boolean,
): boolean {
  const raw = readString(env, keys, '').toLowerCase();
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

function readBrokers(env: NodeJS.ProcessEnv): string[] {
  const raw = readString(env, ['KAFKA_BROKERS'], 'localhost:9092');
  const brokers = raw
    .split(',')
    .map((broker) => broker.trim())
    .filter((broker) => broker.length > 0);
  return brokers.length > 0 ? brokers : ['localhost:9092'];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function toConfigEntry(value: unknown): KafkaTopicConfigEntry | undefined {
  if (!isRecord(value) || typeof value.name !== 'string') {
    return undefined;
  }
  const name = value.name.trim();
  const entryValue = value.value;
  if (!name || entryValue === null || entryValue === undefined) {
    return undefined;
  }
  if (
    typeof entryValue !== 'string' &&
    typeof entryValue !== 'number' &&
    typeof entryValue !== 'boolean'
  ) {
    return undefined;
  }
  return { name, value: String(entryValue) };
}

function parseConfigEntries(raw: string): KafkaTopicConfigEntry[] {
  const value = raw.trim();
  if (!value) {
    return [];
  }

  if (value.startsWith('[') || value.startsWith('{')) {
    try {
      const parsed: unknown = JSON.parse(value);
      if (Array.isArray(parsed)) {
        return parsed
          .map((entry) => toConfigEntry(entry))
          .filter((entry): entry is KafkaTopicConfigEntry => entry !== undefined);
      }
      if (isRecord(parsed)) {
        const singleEntry = toConfigEntry(parsed);
        if (singleEntry) {
          return [singleEntry];
        }
        return Object.entries(parsed)
          .filter(([, entryValue]) =>
            ['string', 'number', 'boolean'].includes(typeof entryValue),
          )
          .map(([name, entryValue]) => ({ name, value: String(entryValue) }));
      }
    } catch {
      return [];
    }
  }

  return value
    .split(/[;,]/)
    .map((part) => {
      const separator = part.indexOf('=');
      if (separator <= 0) {
        return undefined;
      }
      const name = part.slice(0, separator).trim();
      const entryValue = part.slice(separator + 1).trim();
      return name && entryValue ? { name, value: entryValue } : undefined;
    })
    .filter((entry): entry is KafkaTopicConfigEntry => entry !== undefined);
}

function loadSasl(env: NodeJS.ProcessEnv): KafkaSaslConfig | undefined {
  const mechanism = readString(env, ['KAFKA_SASL_MECHANISM'], '').toLowerCase();
  const username = readString(env, ['KAFKA_SASL_USERNAME'], '');
  const password = readString(env, ['KAFKA_SASL_PASSWORD'], '');

  if (mechanism === 'aws') {
    const accessKeyId = readString(env, ['KAFKA_AWS_ACCESS_KEY_ID'], '');
    const secretAccessKey = readString(env, ['KAFKA_AWS_SECRET_ACCESS_KEY'], '');
    if (!accessKeyId || !secretAccessKey) {
      return undefined;
    }
    return {
      mechanism,
      accessKeyId,
      secretAccessKey,
      authorizationIdentity:
        readString(env, ['KAFKA_AWS_AUTHORIZATION_IDENTITY'], '') || undefined,
      sessionToken: readString(env, ['KAFKA_AWS_SESSION_TOKEN'], '') || undefined,
    };
  }

  if (
    mechanism === 'plain' ||
    mechanism === 'scram-sha-256' ||
    mechanism === 'scram-sha-512'
  ) {
    return username && password ? { mechanism, username, password } : undefined;
  }

  return username && password
    ? { mechanism: 'scram-sha-512', username, password }
    : undefined;
}

export function loadKafkaConfig(
  env: NodeJS.ProcessEnv = process.env,
): KafkaConfig {
  const groupId = readString(
    env,
    ['KAFKA_GROUP_ID', 'KAFKA_CONSUMER_GROUP_ID'],
    'order-events-consumer',
  );
  const topicName = readString(
    env,
    ['KAFKA_TOPIC', 'KAFKA_ORDER_EVENTS_TOPIC'],
    'order-events',
  );
  const idempotent = readBoolean(env, ['KAFKA_PRODUCER_IDEMPOTENT'], true);
  const configuredAcks = readInteger(env, ['KAFKA_PRODUCER_ACKS'], -1, -1);
  const acks = idempotent
    ? -1
    : configuredAcks === 0 || configuredAcks === 1
      ? configuredAcks
      : -1;
  const configuredInFlight = readInteger(
    env,
    ['KAFKA_PRODUCER_MAX_IN_FLIGHT'],
    5,
    1,
  );

  return {
    clientId: readString(env, ['KAFKA_CLIENT_ID'], 'order-events-api'),
    brokers: readBrokers(env),
    connectionTimeout: readInteger(env, ['KAFKA_CONNECTION_TIMEOUT'], 3000, 1),
    authenticationTimeout: readInteger(
      env,
      ['KAFKA_AUTHENTICATION_TIMEOUT'],
      3000,
      1,
    ),
    requestTimeout: readInteger(env, ['KAFKA_REQUEST_TIMEOUT'], 30000, 1),
    ssl: readBoolean(env, ['KAFKA_SSL'], false),
    sasl: loadSasl(env),
    retry: {
      retries: readInteger(env, ['KAFKA_RETRY_RETRIES'], 5, 0),
      initialRetryTime: readInteger(
        env,
        ['KAFKA_RETRY_INITIAL_DELAY'],
        300,
        1,
      ),
      maxRetryTime: readInteger(env, ['KAFKA_RETRY_MAX_DELAY'], 30000, 1),
    },
    topic: {
      name: topicName,
      partitions: readInteger(env, ['KAFKA_TOPIC_PARTITIONS'], 6, 1),
      replicationFactor: readInteger(
        env,
        ['KAFKA_TOPIC_REPLICATION_FACTOR'],
        1,
        1,
      ),
      configEntries: parseConfigEntries(
        readString(env, ['KAFKA_TOPIC_CONFIG_ENTRIES'], ''),
      ),
      waitForLeaders: readBoolean(env, ['KAFKA_TOPIC_WAIT_FOR_LEADERS'], true),
      operationTimeoutMs: readInteger(
        env,
        ['KAFKA_TOPIC_OPERATION_TIMEOUT'],
        10000,
        1,
      ),
    },
    topicName,
    groupId,
    consumerGroupId: groupId,
    producer: {
      acks,
      idempotent,
      allowAutoTopicCreation: readBoolean(
        env,
        ['KAFKA_PRODUCER_ALLOW_AUTO_TOPIC_CREATION'],
        false,
      ),
      maxInFlightRequests: idempotent
        ? Math.min(configuredInFlight, 5)
        : configuredInFlight,
    },
    consumer: {
      groupId,
      autoCommit: readBoolean(env, ['KAFKA_CONSUMER_AUTO_COMMIT'], false),
      fromBeginning: readBoolean(env, ['KAFKA_CONSUMER_FROM_BEGINNING'], true),
      sessionTimeout: readInteger(
        env,
        ['KAFKA_CONSUMER_SESSION_TIMEOUT'],
        30000,
        1,
      ),
      heartbeatInterval: readInteger(
        env,
        ['KAFKA_CONSUMER_HEARTBEAT_INTERVAL'],
        3000,
        1,
      ),
    },
  };
}

export function validateKafkaConfig(config: KafkaConfig): void {
  if (
    !config ||
    typeof config.clientId !== 'string' ||
    config.clientId.trim().length === 0
  ) {
    throw new Error('Kafka clientId must be a non-empty string.');
  }
  if (
    !Array.isArray(config.brokers) ||
    config.brokers.length === 0 ||
    config.brokers.some(
      (broker) => typeof broker !== 'string' || broker.trim().length === 0,
    )
  ) {
    throw new Error('Kafka brokers must contain at least one valid host.');
  }
  if (
    typeof config.groupId !== 'string' ||
    config.groupId.trim().length === 0
  ) {
    throw new Error('Kafka consumer groupId must be a non-empty string.');
  }
  validateKafkaTopicSettings(config.topic);
}

export const kafkaConfig = registerAs(
  KAFKA_CONFIG_NAMESPACE,
  (): KafkaConfig => loadKafkaConfig(),
);

export default kafkaConfig;