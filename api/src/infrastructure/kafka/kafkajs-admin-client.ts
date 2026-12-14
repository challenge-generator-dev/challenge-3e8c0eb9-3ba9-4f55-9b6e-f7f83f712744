import {
  Inject,
  Injectable,
  OnApplicationShutdown,
  Optional,
} from '@nestjs/common';
import {
  ConfigOperationTypes,
  ConfigResourceTypes,
  Kafka,
} from 'kafkajs';
import type {
  Admin,
  KafkaConfig as KafkaJsClientConfig,
  SASLOptions,
} from 'kafkajs';
import {
  KAFKA_CONFIG_TOKEN,
  KafkaConfig,
  loadKafkaConfig,
  validateKafkaConfig,
} from '../config/kafka.config';
import {
  KafkaTopicConfigEntry,
  KafkaTopicSettings,
  resolveKafkaTopicSettings,
} from '../../domain/model/kafka-topic-settings';
import {
  buildTopicProvisioningResult,
  TopicProvisioningResult,
} from '../../domain/model/topic-provisioning-result';
import { KafkaAdminClient } from '../../domain/port/kafka-admin-client';
import { errorMessage } from './kafka-error-message';

export class KafkaAdminConnectionError extends Error {
  constructor(brokers: readonly string[], cause: unknown) {
    super(
      `Kafka admin connection failed for ${brokers.join(', ')}: ${errorMessage(cause)}`,
    );
    this.name = 'KafkaAdminConnectionError';
  }
}

export class KafkaTopicProvisioningError extends Error {
  constructor(topic: string, operation: string, cause: unknown) {
    super(
      `Kafka topic ${operation} failed for "${topic}": ${errorMessage(cause)}`,
    );
    this.name = 'KafkaTopicProvisioningError';
  }
}

export class KafkaTopicConfigurationError extends Error {
  constructor(topic: string, configName: string) {
    super(
      `Kafka topic "${topic}" exposes read-only configuration "${configName}".`,
    );
    this.name = 'KafkaTopicConfigurationError';
  }
}

function errorCode(error: unknown): number | undefined {
  if (typeof error !== 'object' || error === null || !('code' in error)) {
    return undefined;
  }
  const code = (error as { code?: unknown }).code;
  return typeof code === 'number' ? code : undefined;
}

function errorType(error: unknown): string | undefined {
  if (typeof error !== 'object' || error === null || !('type' in error)) {
    return undefined;
  }
  const type = (error as { type?: unknown }).type;
  return typeof type === 'string' ? type : undefined;
}

function isTopicAlreadyExistsError(error: unknown): boolean {
  return (
    errorCode(error) === 36 ||
    errorType(error) === 'TOPIC_ALREADY_EXISTS' ||
    errorMessage(error).includes('TOPIC_ALREADY_EXISTS')
  );
}

// Adaptador de salida que aprovisiona topics Kafka mediante el cliente de
// administración de KafkaJS. Crea el topic si falta y reconcilia los existentes
// sin modificar particiones ni réplicas incompatibles.
@Injectable()
export class KafkaJsAdminClient
  implements KafkaAdminClient, OnApplicationShutdown
{
  private readonly config: KafkaConfig;
  private kafka?: Kafka;
  private admin?: Admin;
  private connectPromise?: Promise<Admin>;

  constructor(
    @Optional()
    @Inject(KAFKA_CONFIG_TOKEN)
    config?: KafkaConfig,
  ) {
    this.config = config ?? loadKafkaConfig();
  }

  async ensureTopic(
    settings: KafkaTopicSettings,
  ): Promise<TopicProvisioningResult> {
    const resolved = resolveKafkaTopicSettings(settings);
    validateKafkaConfig(this.config);

    const admin = await this.getAdmin();
    const topics = await admin.listTopics().catch((error: unknown) => {
      throw new KafkaTopicProvisioningError(resolved.name, 'list', error);
    });

    if (!topics.includes(resolved.name)) {
      return this.createMissingTopic(admin, resolved);
    }
    return this.reconcileTopic(admin, resolved);
  }

  async createTopicIfNotExists(
    settings: KafkaTopicSettings,
  ): Promise<TopicProvisioningResult> {
    return this.ensureTopic(settings);
  }

  async provisionTopic(
    settings: KafkaTopicSettings,
  ): Promise<TopicProvisioningResult> {
    return this.ensureTopic(settings);
  }

  async onApplicationShutdown(): Promise<void> {
    const admin = this.admin;
    this.admin = undefined;
    this.kafka = undefined;
    this.connectPromise = undefined;
    if (admin) {
      await admin.disconnect().catch(() => undefined);
    }
  }

  private buildKafkaOptions(): KafkaJsClientConfig {
    const options: KafkaJsClientConfig = {
      clientId: this.config.clientId,
      brokers: [...this.config.brokers],
      connectionTimeout: this.config.connectionTimeout,
      authenticationTimeout: this.config.authenticationTimeout,
      requestTimeout: this.config.requestTimeout,
      enforceRequestTimeout: true,
      ssl: this.config.ssl,
      retry: {
        retries: this.config.retry.retries,
        initialRetryTime: this.config.retry.initialRetryTime,
        maxRetryTime: this.config.retry.maxRetryTime,
      },
    };

    if (this.config.sasl) {
      options.sasl = this.config.sasl as SASLOptions;
    }
    return options;
  }

  private getAdmin(): Promise<Admin> {
    if (this.admin) {
      return Promise.resolve(this.admin);
    }
    if (this.connectPromise) {
      return this.connectPromise;
    }

    const kafka = this.kafka ?? new Kafka(this.buildKafkaOptions());
    this.kafka = kafka;
    const admin = kafka.admin();

    this.connectPromise = admin
      .connect()
      .then(() => {
        this.admin = admin;
        return admin;
      })
      .catch((error: unknown) => {
        this.connectPromise = undefined;
        this.kafka = undefined;
        throw new KafkaAdminConnectionError(this.config.brokers, error);
      });

    return this.connectPromise;
  }

  private async createMissingTopic(
    admin: Admin,
    settings: Required<KafkaTopicSettings>,
  ): Promise<TopicProvisioningResult> {
    let created: boolean;

    try {
      created = await admin.createTopics({
        topics: [
          {
            topic: settings.name,
            numPartitions: settings.partitions,
            replicationFactor: settings.replicationFactor,
            configEntries: settings.configEntries.map((entry) => ({
              name: entry.name,
              value: entry.value,
            })),
          },
        ],
        waitForLeaders: settings.waitForLeaders,
        timeout: settings.operationTimeoutMs,
      });
    } catch (error) {
      if (isTopicAlreadyExistsError(error)) {
        return this.reconcileTopic(admin, settings);
      }
      throw new KafkaTopicProvisioningError(settings.name, 'create', error);
    }

    if (!created) {
      return this.reconcileTopic(admin, settings);
    }

    return buildTopicProvisioningResult({
      settings,
      status: 'created',
      message: `Topic "${settings.name}" created with ${settings.partitions} partitions.`,
    });
  }

  private async reconcileTopic(
    admin: Admin,
    settings: Required<KafkaTopicSettings>,
  ): Promise<TopicProvisioningResult> {
    const metadataResponse = await admin
      .fetchTopicMetadata({ topics: [settings.name] })
      .catch((error: unknown) => {
        throw new KafkaTopicProvisioningError(
          settings.name,
          'describe',
          error,
        );
      });

    const metadata = metadataResponse.topics.find(
      (candidate) => candidate.name === settings.name,
    );

    if (!metadata) {
      throw new KafkaTopicProvisioningError(
        settings.name,
        'describe',
        new Error('Topic metadata was not returned by the broker.'),
      );
    }

    const actualPartitions = metadata.partitions.length;
    const replicaCounts = metadata.partitions.map(
      (partition) => partition.replicas.length,
    );
    const actualReplicationFactor =
      replicaCounts.length > 0 ? Math.max(...replicaCounts) : 0;
    const hasExpectedReplication =
      replicaCounts.length > 0 &&
      replicaCounts.every(
        (replicaCount) => replicaCount === settings.replicationFactor,
      );

    if (
      actualPartitions !== settings.partitions ||
      !hasExpectedReplication
    ) {
      return buildTopicProvisioningResult({
        settings,
        status: 'incompatible',
        actualPartitions,
        actualReplicationFactor,
        message:
          `Topic "${settings.name}" is incompatible: expected ` +
          `${settings.partitions} partitions and replication factor ` +
          `${settings.replicationFactor}, found ${actualPartitions} and ` +
          `${actualReplicationFactor}. No changes were applied.`,
      });
    }

    const updated = await this.synchronizeTopicConfiguration(admin, settings);
    return buildTopicProvisioningResult({
      settings,
      status: updated ? 'updated' : 'unchanged',
      actualPartitions,
      actualReplicationFactor,
      message: updated
        ? `Topic "${settings.name}" configuration was updated.`
        : `Topic "${settings.name}" already satisfies the requested settings.`,
    });
  }

  private async synchronizeTopicConfiguration(
    admin: Admin,
    settings: Required<KafkaTopicSettings>,
  ): Promise<boolean> {
    if (settings.configEntries.length === 0) {
      return false;
    }

    const response = await admin
      .describeConfigs({
        resources: [
          {
            type: ConfigResourceTypes.TOPIC,
            name: settings.name,
          },
        ],
        includeSynonyms: false,
      })
      .catch((error: unknown) => {
        throw new KafkaTopicProvisioningError(
          settings.name,
          'describe configuration for',
          error,
        );
      });

    const resource = response.resources.find(
      (candidate) => candidate.resourceName === settings.name,
    );
    const currentEntries = resource?.configEntries ?? [];
    const changes: KafkaTopicConfigEntry[] = [];

    for (const desired of settings.configEntries) {
      const current = currentEntries.find(
        (entry) => entry.configName === desired.name,
      );
      if (current?.configValue === desired.value) {
        continue;
      }
      if (current?.readOnly) {
        throw new KafkaTopicConfigurationError(settings.name, desired.name);
      }
      changes.push({ name: desired.name, value: desired.value });
    }

    if (changes.length === 0) {
      return false;
    }

    await admin
      .incrementalAlterConfigs({
        resources: [
          {
            type: ConfigResourceTypes.TOPIC,
            name: settings.name,
            configEntries: changes.map((entry) => ({
              name: entry.name,
              value: entry.value,
              configOperation: ConfigOperationTypes.SET,
            })),
          },
        ],
      })
      .catch((error: unknown) => {
        throw new KafkaTopicProvisioningError(
          settings.name,
          'update configuration for',
          error,
        );
      });

    return true;
  }
}

export {
  KafkaJsAdminClient as KafkajsAdminClient,
  KafkaJsAdminClient as KafkaAdminClientAdapter,
};
export default KafkaJsAdminClient;