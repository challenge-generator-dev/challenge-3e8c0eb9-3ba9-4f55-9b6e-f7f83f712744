// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { Inject, Injectable, Optional } from '@nestjs/common';
import type { OrderEvent } from '../domain/model/order-event';
import type { OrderEventMessage } from '../domain/model/order-event-message';
import type { PublishReceipt } from '../domain/model/publish-receipt';
import type { OrderEventProducer } from '../domain/port/order-event-producer';

/** Token con el que el módulo provee el puerto de publicación de eventos. */
export const ORDER_EVENT_PRODUCER_TOKEN = 'ORDER_EVENT_PRODUCER';

/** Token opcional para el nombre del topic de eventos de órdenes. */
export const ORDER_EVENTS_TOPIC_TOKEN = 'ORDER_EVENTS_TOPIC';

export class OrderEventValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = OrderEventValidationError.name;
  }
}

export class OrderEventPublicationError extends Error {
  readonly cause?: unknown;

  constructor(message: string, cause?: unknown) {
    super(message);
    this.name = OrderEventPublicationError.name;
    this.cause = cause;
  }
}

const ADMITTED_STATUSES = new Set([
  'CREATED',
  'PENDING',
  'CONFIRMED',
  'PROCESSING',
  'PAID',
  'SHIPPED',
  'DELIVERED',
  'UPDATED',
  'CANCELLED',
  'CANCELED',
  'REJECTED',
  'FAILED',
]);

@Injectable()
export class OrderEventPublisher {
  constructor(
    @Inject(ORDER_EVENT_PRODUCER_TOKEN)
    private readonly producer: OrderEventProducer,
    @Optional()
    @Inject(ORDER_EVENTS_TOPIC_TOKEN)
    private readonly topic: string = 'order-events',
  ) {}

  async publish(event: OrderEvent): Promise<PublishReceipt> {
    throw new Error('TODO(reto): publish');
  }

  private assertValid(event: OrderEvent): void {
    throw new Error('TODO(reto): assertValid');
  }

  private toMessage(event: OrderEvent): OrderEventMessage {
    throw new Error('TODO(reto): toMessage');
  }
}