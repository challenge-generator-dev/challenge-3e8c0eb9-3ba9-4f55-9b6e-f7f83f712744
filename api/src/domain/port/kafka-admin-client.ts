import type { KafkaTopicSettings } from '../model/kafka-topic-settings';
import type { TopicProvisioningResult } from '../model/topic-provisioning-result';

export const KAFKA_ADMIN_CLIENT = 'KAFKA_ADMIN_CLIENT';
export const KAFKA_ADMIN_CLIENT_TOKEN = KAFKA_ADMIN_CLIENT;
export const KAFKA_ADMIN_PORT = KAFKA_ADMIN_CLIENT;

export interface KafkaAdminClient {
  ensureTopic(settings: KafkaTopicSettings): Promise<TopicProvisioningResult>;
  createTopicIfNotExists(
    settings: KafkaTopicSettings,
  ): Promise<TopicProvisioningResult>;
  provisionTopic(
    settings: KafkaTopicSettings,
  ): Promise<TopicProvisioningResult>;
}

export type KafkaAdminPort = KafkaAdminClient;