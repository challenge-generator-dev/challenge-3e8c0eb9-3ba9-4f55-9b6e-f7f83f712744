import { Logger, Module, type Provider } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { OrderEventFeed } from './application/order-event-feed';
import { OrderEventPublisher } from './application/order-event-publisher';
import { KafkaAdminClient } from './domain/port/kafka-admin-client';
import { KafkaConsumerClient } from './domain/port/kafka-consumer-client';
import { KafkaProducerClient } from './domain/port/kafka-producer-client';
import { OrderEventProducer } from './domain/port/order-event-producer';
import { kafkaConfig } from './infrastructure/config/kafka.config';
import { KafkaOrderEventConsumer } from './infrastructure/kafka/kafka-order-event-consumer';
import { KafkaOrderEventProducer } from './infrastructure/kafka/kafka-order-event-producer';
import { KafkaTopicProvisioner } from './infrastructure/kafka/kafka-topic-provisioner';
import { KafkaJsAdminClient } from './infrastructure/kafka/kafkajs-admin-client';
import { KafkajsConsumerClient } from './infrastructure/kafka/kafkajs-consumer-client';
import { KafkajsProducerClient } from './infrastructure/kafka/kafkajs-producer-client';
import { OrderEventsController } from './infrastructure/http/order-events.controller';
import { OrdersCommandsController } from './infrastructure/http/orders-commands.controller';

const kafkaProviders: Provider[] = [
  {
    provide: KafkaJsAdminClient,
    useFactory: (): KafkaAdminClient => new KafkaJsAdminClient(kafkaConfig()),
  },
  {
    provide: KafkajsProducerClient,
    useFactory: (): KafkaProducerClient => new KafkajsProducerClient(kafkaConfig()),
  },
  {
    provide: KafkajsConsumerClient,
    useFactory: (): KafkaConsumerClient => new KafkajsConsumerClient(kafkaConfig()),
  },
  {
    provide: KafkaTopicProvisioner,
    useFactory: (adminClient: KafkaAdminClient): KafkaTopicProvisioner => {
      const config = kafkaConfig();
      return new KafkaTopicProvisioner(adminClient, config.topic);
    },
    inject: [KafkaJsAdminClient],
  },
  {
    provide: KafkaOrderEventProducer,
    useFactory: (client: KafkaProducerClient): OrderEventProducer => {
      const config = kafkaConfig();
      return new KafkaOrderEventProducer(client, config.topicName);
    },
    inject: [KafkajsProducerClient],
  },
  {
    provide: OrderEventPublisher,
    useFactory: (producer: OrderEventProducer): OrderEventPublisher => {
      const config = kafkaConfig();
      return new OrderEventPublisher(producer, config.topicName);
    },
    inject: [KafkaOrderEventProducer],
  },
  {
    provide: OrderEventFeed,
    useFactory: (): OrderEventFeed =>
      new OrderEventFeed({
        logger: new Logger('OrderEventFeed'),
      }),
  },
  {
    provide: KafkaOrderEventConsumer,
    useFactory: (
      client: KafkaConsumerClient,
      handler: OrderEventFeed,
    ): KafkaOrderEventConsumer => {
      const config = kafkaConfig();

      return new KafkaOrderEventConsumer(client, handler, {
        topic: config.topicName,
        logger: new Logger('KafkaOrderEventConsumer'),
      });
    },
    inject: [KafkajsConsumerClient, OrderEventFeed],
  },
];

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      ignoreEnvFile: false,
    }),
  ],
  controllers: [OrdersCommandsController, OrderEventsController],
  providers: kafkaProviders,
  exports: [
    KafkaTopicProvisioner,
    KafkaOrderEventProducer,
    OrderEventPublisher,
    OrderEventFeed,
    KafkaOrderEventConsumer,
  ],
})
export class AppModule {}