import { EventEmitter } from 'events';

import type { Request, Response } from 'express';

import {
  OrderEventFeed,
  DiscardedOrderEvent,
  OrderEventObserverFailure,
} from '../application/order-event-feed';
import type { OrderEvent } from '../domain/model/order-event';
import type { OrderEventRecord } from '../domain/model/order-event-record';
import type { OrderState } from '../domain/model/order-state';
import type { OrderEventHandler } from '../domain/port/order-event-handler';
import type { KafkaConsumerClient } from '../domain/port/kafka-consumer-client';
import type { OrderEventStream } from '../domain/port/order-event-stream';
import {
  KafkaOrderEventConsumer,
  KafkaOrderEventConsumerClientPort,
  KafkaOrderEventConsumerHandlerPort,
} from '../infrastructure/kafka/kafka-order-event-consumer';
import {
  OrderEventsController,
  OrderEventStreamPort,
} from '../infrastructure/http/order-events.controller';
import type { OrderSubscription } from '../application/order-event-feed';

const silentLogger = {
  log: (_message: string): void => undefined,
  warn: (_message: string): void => undefined,
  error: (_message: string, _trace?: string): void => undefined,
};

function kafkaRecord(offset: string): OrderEventRecord {
  return {
    topic: 'order-events',
    partition: 0,
    offset,
    key: 'order-1',
    value: JSON.stringify({
      eventId: `evt-${offset}`,
      orderId: 'order-1',
      type: 'ORDER_CREATED',
      status: 'CREATED',
      occurredAt: '2026-01-01T00:00:00.000Z',
    }),
    timestamp: '2026-01-01T00:00:00.000Z',
  } as unknown as OrderEventRecord;
}

function eventRecord(payload: unknown, offset = '0'): OrderEventRecord {
  return {
    topic: 'order-events',
    partition: 0,
    offset,
    key: 'order-1',
    value: typeof payload === 'string' ? payload : JSON.stringify(payload),
    timestamp: '2026-01-01T00:00:00.000Z',
  } as unknown as OrderEventRecord;
}

function validEvent(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    eventId: 'evt-1',
    orderId: 'order-1',
    type: 'ORDER_CREATED',
    status: 'CREATED',
    customerId: 'customer-1',
    totalAmount: 120.5,
    currency: 'USD',
    occurredAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  };
}

class FakeConsumerClient implements KafkaOrderEventConsumerClientPort {
  connected = false;
  disconnected = false;
  readonly subscribedTopics: string[] = [];
  readonly committed: OrderEventRecord[] = [];
  private onRecord?: (record: OrderEventRecord) => Promise<void>;

  async connect(): Promise<void> {
    this.connected = true;
  }

  async subscribe(topic: string): Promise<void> {
    this.subscribedTopics.push(topic);
  }

  async run(onRecord: (record: OrderEventRecord) => Promise<void>): Promise<void> {
    this.onRecord = onRecord;
  }

  async commitOffset(record: OrderEventRecord): Promise<void> {
    this.committed.push(record);
  }

  async disconnect(): Promise<void> {
    this.disconnected = true;
  }

  async emit(record: OrderEventRecord): Promise<void> {
    if (!this.onRecord) {
      throw new Error('El consumidor todavía no se suscribió al cliente');
    }
    await this.onRecord(record);
  }
}

class FakeOrderEventHandler implements KafkaOrderEventConsumerHandlerPort {
  readonly handled: OrderEventRecord[] = [];
  failure?: Error;

  async handle(record: OrderEventRecord): Promise<void> {
    this.handled.push(record);
    if (this.failure) {
      throw this.failure;
    }
  }
}

class FakeOrderEventStream implements OrderEventStreamPort {
  readonly observers = new Set<{ next(event: OrderEvent): void }>();
  unsubscribeCount = 0;

  constructor(private readonly initial: OrderState[]) {}

  snapshot(): OrderState[] {
    return this.initial;
  }

  subscribe(observer: { next(event: OrderEvent): void }): OrderSubscription {
    this.observers.add(observer);
    return {
      unsubscribe: () => {
        this.observers.delete(observer);
        this.unsubscribeCount += 1;
      },
    };
  }

  emit(event: OrderEvent): void {
    for (const observer of [...this.observers]) {
      observer.next(event);
    }
  }
}

class FakeRequest extends EventEmitter {}

class FakeResponse {
  readonly headers = new Map<string, string>();
  readonly chunks: string[] = [];
  ended = false;

  setHeader(name: string, value: string): void {
    this.headers.set(name, value);
  }

  write(chunk: string): boolean {
    this.chunks.push(chunk);
    return true;
  }

  end(): void {
    this.ended = true;
  }

  flushHeaders(): void {
    return undefined;
  }

  text(): string {
    return this.chunks.join('');
  }
}

function orderState(overrides: Record<string, unknown> = {}): OrderState {
  return {
    orderId: 'order-1',
    status: 'CREATED',
    customerId: 'customer-1',
    totalAmount: 120.5,
    currency: 'USD',
    lastEventId: 'evt-1',
    lastEventType: 'ORDER_CREATED',
    updatedAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  } as unknown as OrderState;
}

function orderEvent(overrides: Record<string, unknown> = {}): OrderEvent {
  return {
    eventId: 'evt-2',
    orderId: 'order-1',
    type: 'ORDER_UPDATED',
    status: 'PAID',
    customerId: 'customer-1',
    totalAmount: 120.5,
    currency: 'USD',
    occurredAt: '2026-01-01T00:00:01.000Z',
    ...overrides,
  } as unknown as OrderEvent;
}

function openStream(
  controller: OrderEventsController,
  request: FakeRequest,
  response: FakeResponse,
): void {
  controller.stream(
    request as unknown as Request,
    response as unknown as Response,
  );
}

describe('KafkaOrderEventConsumer', () => {
  it('entrega un registro Kafka al manejador y confirma el offset', async () => {
    const client = new FakeConsumerClient();
    const handler = new FakeOrderEventHandler();
    const consumer = new KafkaOrderEventConsumer(
      client as unknown as KafkaConsumerClient,
      handler as unknown as OrderEventHandler,
      { topic: 'order-events', logger: silentLogger },
    );

    await consumer.start();
    const record = kafkaRecord('41');
    await client.emit(record);

    expect(client.connected).toBe(true);
    expect(client.subscribedTopics).toEqual(['order-events']);
    expect(handler.handled).toEqual([record]);
    expect(client.committed).toEqual([record]);
  });

  it('no confirma el offset cuando el manejador falla', async () => {
    const client = new FakeConsumerClient();
    const handler = new FakeOrderEventHandler();
    handler.failure = new Error('fallo de negocio');
    const consumer = new KafkaOrderEventConsumer(
      client as unknown as KafkaConsumerClient,
      handler as unknown as OrderEventHandler,
      { topic: 'order-events', logger: silentLogger },
    );

    await consumer.start();

    await expect(client.emit(kafkaRecord('42'))).rejects.toThrow('fallo de negocio');
    expect(handler.handled).toHaveLength(1);
    expect(client.committed).toHaveLength(0);
  });

  it('cierra el consumo sin aceptar nuevos registros', async () => {
    const client = new FakeConsumerClient();
    const handler = new FakeOrderEventHandler();
    const consumer = new KafkaOrderEventConsumer(
      client as unknown as KafkaConsumerClient,
      handler as unknown as OrderEventHandler,
      { topic: 'order-events', logger: silentLogger },
    );

    await consumer.start();
    await consumer.stop();
    await client.emit(kafkaRecord('43'));

    expect(client.disconnected).toBe(true);
    expect(handler.handled).toHaveLength(0);
    expect(client.committed).toHaveLength(0);
  });

  it('reanuda desde offsets confirmados tras una desconexión', async () => {
    const client = new FakeConsumerClient();
    const handler = new FakeOrderEventHandler();
    const consumer = new KafkaOrderEventConsumer(
      client as unknown as KafkaConsumerClient,
      handler as unknown as OrderEventHandler,
      { topic: 'order-events', logger: silentLogger },
    );
    const record = kafkaRecord('44');

    handler.failure = new Error('conexión interrumpida');
    await consumer.start();
    await expect(client.emit(record)).rejects.toThrow('conexión interrumpida');
    expect(client.committed).toHaveLength(0);

    await consumer.stop();
    handler.failure = undefined;
    await consumer.start();
    await client.emit(record);

    expect(client.subscribedTopics).toEqual(['order-events', 'order-events']);
    expect(client.committed).toEqual([record]);
  });
});

describe('OrderEventFeed', () => {
  it('actualiza el estado y difunde un evento válido', async () => {
    const feed = new OrderEventFeed({
      now: () => new Date('2026-01-01T00:00:01.000Z'),
      logger: silentLogger,
    });
    const received: OrderEvent[] = [];
    feed.subscribe({ next: (event) => received.push(event) });

    await feed.handle(eventRecord(validEvent()));

    const snapshot = feed.snapshot();
    expect(snapshot).toHaveLength(1);
    expect(snapshot[0]).toMatchObject({
      orderId: 'order-1',
      status: 'CREATED',
      lastEventId: 'evt-1',
      eventCount: 1,
    });
    expect(received).toHaveLength(1);
    expect(received[0]).toMatchObject({ eventId: 'evt-1', orderId: 'order-1' });
  });

  it('ignora un identificador de evento duplicado', async () => {
    const feed = new OrderEventFeed({ logger: silentLogger });
    const received: OrderEvent[] = [];
    feed.subscribe({ next: (event) => received.push(event) });
    const record = eventRecord(validEvent());

    await feed.handle(record);
    await feed.handle(record);

    expect(feed.snapshot()).toHaveLength(1);
    expect(feed.snapshot()[0]).toMatchObject({ eventCount: 1 });
    expect(received).toHaveLength(1);
  });

  it('descarta un evento inválido sin alterar el estado', async () => {
    const discarded: DiscardedOrderEvent[] = [];
    const feed = new OrderEventFeed({
      onDiscarded: (entry) => discarded.push(entry),
      logger: silentLogger,
    });
    const received: OrderEvent[] = [];
    feed.subscribe({ next: (event) => received.push(event) });

    await expect(feed.handle(eventRecord('{json-invalido'))).resolves.toBeUndefined();
    await expect(
      feed.handle(eventRecord({ eventId: 'evt-incompleto', type: 'ORDER_CREATED' })),
    ).resolves.toBeUndefined();

    expect(discarded.map((entry) => entry.reason)).toEqual([
      'malformed-json',
      'invalid-event',
    ]);
    expect(feed.snapshot()).toHaveLength(0);
    expect(received).toHaveLength(0);
  });

  it('aísla a un suscriptor que falla', async () => {
    const failures: OrderEventObserverFailure[] = [];
    const feed = new OrderEventFeed({
      onObserverError: (failure) => failures.push(failure),
      logger: silentLogger,
    });
    const received: OrderEvent[] = [];
    feed.subscribe({
      next: () => {
        throw new Error('observador caído');
      },
    });
    feed.subscribe({ next: (event) => received.push(event) });

    await feed.handle(eventRecord(validEvent()));

    expect(received).toHaveLength(1);
    expect(failures).toHaveLength(1);
    expect(failures[0].error).toBeInstanceOf(Error);
    expect(feed.snapshot()).toHaveLength(1);
  });
});

describe('OrderEventsController', () => {
  it('entrega primero el snapshot y luego los eventos en vivo', () => {
    const stream = new FakeOrderEventStream([orderState()]);
    const controller = new OrderEventsController(
      stream as unknown as OrderEventStream,
      {
        heartbeatIntervalMs: 60_000,
        now: () => new Date('2026-01-01T00:00:01.000Z'),
        logger: silentLogger,
      },
    );
    const request = new FakeRequest();
    const response = new FakeResponse();

    openStream(controller, request, response);

    const snapshotFrame = response.text();
    expect(snapshotFrame).toContain('event: snapshot');
    const snapshotPayload = JSON.parse(
      snapshotFrame.split('data: ')[1].split('\n\n')[0],
    );
    expect(snapshotPayload.generatedAt).toBe('2026-01-01T00:00:01.000Z');
    expect(snapshotPayload.orders[0]).toMatchObject({
      eventId: 'evt-1',
      orderId: 'order-1',
      status: 'CREATED',
    });

    stream.emit(orderEvent({ eventId: 'evt-2', status: 'PAID' }));

    const body = response.text();
    expect(body.indexOf('event: snapshot')).toBeLessThan(body.indexOf('event: order'));
    expect(body).toContain('id: evt-2');
    expect(body).toContain('"status":"PAID"');
    request.emit('close');
  });

  it('libera la suscripción al cerrar la conexión', () => {
    const stream = new FakeOrderEventStream([orderState()]);
    const controller = new OrderEventsController(
      stream as unknown as OrderEventStream,
      { heartbeatIntervalMs: 60_000, logger: silentLogger },
    );
    const request = new FakeRequest();
    const response = new FakeResponse();

    openStream(controller, request, response);
    expect(stream.observers.size).toBe(1);

    request.emit('close');

    expect(stream.unsubscribeCount).toBe(1);
    expect(stream.observers.size).toBe(0);

    stream.emit(orderEvent());
    expect(response.text()).not.toContain('event: order');
  });

  it('aísla un fallo de serialización del stream afectado', () => {
    const errorsA: unknown[] = [];
    const streamA = new FakeOrderEventStream([orderState()]);
    const streamB = new FakeOrderEventStream([]);
    const controllerA = new OrderEventsController(
      streamA as unknown as OrderEventStream,
      {
        heartbeatIntervalMs: 60_000,
        onError: (error) => errorsA.push(error),
        logger: silentLogger,
      },
    );
    const controllerB = new OrderEventsController(
      streamB as unknown as OrderEventStream,
      { heartbeatIntervalMs: 60_000, logger: silentLogger },
    );
    const requestA = new FakeRequest();
    const responseA = new FakeResponse();
    const requestB = new FakeRequest();
    const responseB = new FakeResponse();

    openStream(controllerA, requestA, responseA);
    openStream(controllerB, requestB, responseB);

    streamA.emit(
      orderEvent({ eventId: 'evt-bad', totalAmount: 10n as unknown as number }),
    );

    expect(errorsA).toHaveLength(1);
    expect(responseA.text()).not.toContain('event: order');

    streamB.emit(orderEvent({ eventId: 'evt-ok', status: 'PAID' }));

    expect(responseB.text()).toContain('event: order');
    expect(responseB.text()).toContain('evt-ok');

    requestA.emit('close');
    requestB.emit('close');
  });
});