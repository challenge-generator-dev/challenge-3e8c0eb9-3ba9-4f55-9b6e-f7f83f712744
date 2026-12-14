import type { KafkaTopicSettings } from './kafka-topic-settings';

export type TopicProvisioningStatus =
  | 'created'
  | 'updated'
  | 'unchanged'
  | 'incompatible';

export interface TopicProvisioningResult {
  readonly topic: string;
  readonly status: TopicProvisioningStatus;
  readonly created: boolean;
  readonly updated: boolean;
  readonly alreadyExists: boolean;
  readonly compatible: boolean;
  readonly ready: boolean;
  readonly partitions: number;
  readonly replicationFactor: number;
  readonly expectedPartitions: number;
  readonly expectedReplicationFactor: number;
  readonly message: string;
  readonly verifiedAt: string;
}

export interface TopicProvisioningResultInput {
  readonly settings: KafkaTopicSettings;
  readonly status: TopicProvisioningStatus;
  readonly actualPartitions?: number;
  readonly actualReplicationFactor?: number;
  readonly message: string;
}

export function buildTopicProvisioningResult(
  input: TopicProvisioningResultInput,
): TopicProvisioningResult {
  const compatible = input.status !== 'incompatible';
  return {
    topic: input.settings.name,
    status: input.status,
    created: input.status === 'created',
    updated: input.status === 'updated',
    alreadyExists: input.status !== 'created',
    compatible,
    ready: compatible,
    partitions: input.actualPartitions ?? input.settings.partitions,
    replicationFactor:
      input.actualReplicationFactor ?? input.settings.replicationFactor,
    expectedPartitions: input.settings.partitions,
    expectedReplicationFactor: input.settings.replicationFactor,
    message: input.message,
    verifiedAt: new Date().toISOString(),
  };
}