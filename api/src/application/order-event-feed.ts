// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { Logger } from '@nestjs/common';

import type { OrderEvent } from '../domain/model/order-event';
import type { OrderEventRecord } from '../domain/model/order-event-record';
import type { OrderState } from '../domain/model/order-state';
import type { OrderEventStream } from '../domain/port/order-event-stream';

export interface OrderEventObserver {
  next(event: OrderEvent): void;
  error?(cause: unknown): void;
  complete?(): void;
}

export interface OrderSubscription {
  unsubscribe(): void;
}

export type DiscardReason =
  | 'missing-payload'
  | 'unreadable-payload'
  | 'malformed-json'
  | 'invalid-event';

export interface DiscardedOrderEvent {
  readonly reason: DiscardReason;
  readonly record: OrderEventRecord;
  readonly payload?: string;
}

export interface OrderEventObserverFailure {
  readonly observer: OrderEventObserver;
  readonly event: OrderEvent;
  readonly error: unknown;
}

export interface OrderEventFeedLogger {
  warn(message: string): void;
  error(message: string): void;
}

export interface OrderEventFeedHooks {
  readonly onDiscarded?: (discarded: DiscardedOrderEvent) => void;
  readonly onObserverError?: (failure: OrderEventObserverFailure) => void;
  readonly now?: () => Date;
  readonly maxRememberedEventIds?: number;
  readonly logger?: OrderEventFeedLogger;
}

interface OrderEventShape {
  readonly eventId: string;
  readonly orderId: string;
  readonly type: string;
  readonly status: string;
  readonly customerId?: string;
  readonly totalAmount?: number;
  readonly currency?: string;
  readonly reason?: string;
  readonly occurredAt: string;
}

interface OrderStateShape {
  readonly orderId: string;
  readonly status: string;
  readonly customerId?: string;
  readonly totalAmount?: number;
  readonly currency?: string;
  readonly reason?: string;
  readonly lastEventId: string;
  readonly lastEventType: string;
  readonly updatedAt: string;
  readonly eventCount: number;
}

const DEFAULT_MAX_REMEMBERED_EVENT_IDS = 10_000;

/**
 * Caso de uso que convierte registros crudos en estado de órdenes y difunde
 * los cambios. Es idempotente por eventId: una reentrega de Kafka no vuelve a
 * modificar el estado ni a notificar a los observadores.
 */
export class OrderEventFeed {
  private readonly states = new Map<string, OrderState>();
  private readonly observers = new Set<OrderEventObserver>();
  private readonly processedEventIds = new Set<string>();
  private readonly eventIdOrder: string[] = [];
  private readonly hooks: OrderEventFeedHooks;
  private readonly logger: OrderEventFeedLogger;
  private readonly now: () => Date;
  private readonly maxRememberedEventIds: number;

  constructor(hooks: OrderEventFeedHooks = {}) {
    this.hooks = hooks;
    this.logger = hooks.logger ?? new Logger(OrderEventFeed.name);
    this.now = hooks.now ?? (() => new Date());
    this.maxRememberedEventIds =
      hooks.maxRememberedEventIds ?? DEFAULT_MAX_REMEMBERED_EVENT_IDS;
  }

  async handle(record: OrderEventRecord): Promise<void> {
    let payload: string | undefined;

    try {
      payload = extractPayload(record);
    } catch {
      this.discard(record, 'unreadable-payload');
      return;
    }

    if (payload === undefined) {
      this.discard(record, 'missing-payload');
      return;
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(payload);
    } catch {
      this.discard(record, 'malformed-json', payload);
      return;
    }

    const event = toOrderEventShape(parsed, this.now);
    if (!event) {
      this.discard(record, 'invalid-event', payload);
      return;
    }

    if (this.processedEventIds.has(event.eventId)) {
      return;
    }

    this.remember(event.eventId);
    this.states.set(
      event.orderId,
      mergeState(this.states.get(event.orderId), event),
    );
    this.publish(event as unknown as OrderEvent);
  }

  subscribe(observer: OrderEventObserver): OrderSubscription {
    throw new Error('TODO(reto): subscribe');
  }

  snapshot(): OrderState[] {
    throw new Error('TODO(reto): snapshot');
  }

  private publish(event: OrderEvent): void {
    throw new Error('TODO(reto): publish');
  }

  private remember(eventId: string): void {
    throw new Error('TODO(reto): remember');
  }

  private discard(
    record: OrderEventRecord,
    reason: DiscardReason,
    payload?: string,
  ): void {
    // El descarte es un resultado controlado: handle resuelve para que el
    // consumidor confirme el offset y la partición no quede bloqueada.
    this.logger.warn(`Order event discarded: ${reason}`);
    try {
      this.hooks.onDiscarded?.({ record, reason, payload });
    } catch (error) {
      this.logger.error(
        `Discard hook failed: ${errorMessage(error)}`,
      );
    }
  }

  private notifyObserverFailure(failure: OrderEventObserverFailure): void {
    throw new Error('TODO(reto): notifyObserverFailure');
  }
}

/** Permite enlazar el feed con el puerto de stream sin acoplar el adaptador. */
export function asOrderEventStream(feed: OrderEventFeed): OrderEventStream {
  throw new Error('TODO(reto): asOrderEventStream');
}

function extractPayload(record: OrderEventRecord): string | undefined {
  const shape = record as unknown as Record<string, unknown>;
  const candidate = shape.value ?? shape.payload ?? shape.data ?? shape.body;

  if (typeof candidate === 'string') {
    return candidate;
  }
  if (candidate instanceof Uint8Array) {
    return Buffer.from(candidate).toString('utf8');
  }
  if (candidate !== null && typeof candidate === 'object') {
    return JSON.stringify(candidate);
  }
  if (typeof shape.eventId === 'string') {
    return JSON.stringify(shape);
  }
  return undefined;
}

function toOrderEventShape(
  payload: unknown,
  now: () => Date,
): OrderEventShape | undefined {
  throw new Error('TODO(reto): toOrderEventShape');
}

function mergeState(
  previous: OrderState | undefined,
  event: OrderEventShape,
): OrderState {
  throw new Error('TODO(reto): mergeState');
}

function statusFromType(type: string): string {
  throw new Error('TODO(reto): statusFromType');
}

function isRecord(value: unknown): value is Record<string, unknown> {
  throw new Error('TODO(reto): isRecord');
}

function nonEmptyString(value: unknown): string | undefined {
  throw new Error('TODO(reto): nonEmptyString');
}

function optionalString(value: unknown): string | undefined {
  throw new Error('TODO(reto): optionalString');
}

function optionalNumber(value: unknown): number | undefined {
  throw new Error('TODO(reto): optionalNumber');
}

function errorMessage(error: unknown): string {
  throw new Error('TODO(reto): errorMessage');
}