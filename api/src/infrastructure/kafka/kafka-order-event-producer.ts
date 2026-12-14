// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { Inject, Injectable, Optional } from '@nestjs/common';
import type { OrderEventMessage } from '../../domain/model/order-event-message';
import type { PublishReceipt } from '../../domain/model/publish-receipt';
import type { KafkaProducerClient } from '../../domain/port/kafka-producer-client';
import type { OrderEventProducer } from '../../domain/port/order-event-producer';
import { KafkajsProducerClient } from './kafkajs-producer-client';

/** Token opcional para el nombre del topic usado por el productor Kafka. */
export const KAFKA_ORDER_EVENTS_TOPIC_TOKEN = 'ORDER_EVENTS_TOPIC';

/** Token opcional para el timeout de acuse de recibo del broker. */
export const KAFKA_PUBLISH_TIMEOUT_MS_TOKEN = 'KAFKA_PUBLISH_TIMEOUT_MS';

export class OrderEventSerializationError extends Error {
  readonly cause?: unknown;

  constructor(message: string, cause?: unknown) {
    super(message);
    this.name = OrderEventSerializationError.name;
    this.cause = cause;
  }
}

export class KafkaUnavailableError extends Error {
  readonly cause?: unknown;

  constructor(message: string, cause?: unknown) {
    super(message);
    this.name = KafkaUnavailableError.name;
    this.cause = cause;
  }
}

export class KafkaPublishTimeoutError extends Error {
  constructor(message: string, cause?: unknown) {
    super(message);
    this.name = KafkaPublishTimeoutError.name;
    this.cause = cause;
  }
}

interface BrokerAcknowledgement {
  readonly topicName?: string;
  readonly topic?: string;
  readonly partition?: number;
  readonly offset?: string | number;
  readonly baseOffset?: string | number;
  readonly errorCode?: number;
}

interface ProducerRecordLike {
  readonly topic: string;
  readonly messages: Array<{
    readonly key: string;
    readonly value: string;
    readonly headers?: Record<string, string>;
  }>;
  readonly acks?: number;
  readonly timeout?: number;
}

@Injectable()
export class KafkaOrderEventProducer implements OrderEventProducer {
  private static readonly DEFAULT_TIMEOUT_MS = 5000;

  constructor(
    @Inject(KafkajsProducerClient)
    private readonly client: KafkaProducerClient,
    @Optional()
    @Inject(KAFKA_ORDER_EVENTS_TOPIC_TOKEN)
    private readonly topic: string = 'order-events',
    @Optional()
    @Inject(KAFKA_PUBLISH_TIMEOUT_MS_TOKEN)
    private readonly timeoutMs: number = KafkaOrderEventProducer.DEFAULT_TIMEOUT_MS,
  ) {}

  async publish(message: OrderEventMessage): Promise<PublishReceipt> {
    throw new Error('TODO(reto): publish');
  }

  private serialize(message: OrderEventMessage): string {
    throw new Error('TODO(reto): serialize');
  }

  private topicOf(message: OrderEventMessage): string {
    throw new Error('TODO(reto): topicOf');
  }

  private keyOf(message: OrderEventMessage): string {
    throw new Error('TODO(reto): keyOf');
  }

  private headersOf(message: OrderEventMessage): Record<string, string> {
    throw new Error('TODO(reto): headersOf');
  }

  private send(record: ProducerRecordLike): Promise<BrokerAcknowledgement> {
    const client = this.client as unknown as {
      send(record: ProducerRecordLike): Promise<BrokerAcknowledgement>;
    };
    return client.send(record);
  }

  private withTimeout(
    publication: Promise<BrokerAcknowledgement>,
  ): Promise<BrokerAcknowledgement> {
    throw new Error('TODO(reto): withTimeout');
  }

  private effectiveTimeout(): number {
    throw new Error('TODO(reto): effectiveTimeout');
  }

  private toReceipt(
    message: OrderEventMessage,
    acknowledgement: BrokerAcknowledgement,
  ): PublishReceipt {
    throw new Error('TODO(reto): toReceipt');
  }
}