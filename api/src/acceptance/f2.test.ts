import { OrderEventPublisher } from '../application/order-event-publisher';
import { KafkaOrderEventProducer } from '../infrastructure/kafka/kafka-order-event-producer';
import { OrderEvent } from '../domain/model/order-event';
import { OrderEventMessage } from '../domain/model/order-event-message';
import { PublishReceipt } from '../domain/model/publish-receipt';
import { OrderEventProducer } from '../domain/port/order-event-producer';
import { KafkaProducerClient } from '../domain/port/kafka-producer-client';

const receipt: PublishReceipt = {
  eventId: 'evt-1',
  orderId: 'order-1',
  topic: 'order-events',
  partition: 2,
  offset: '17',
  acknowledgedAt: '2026-01-01T00:00:00.000Z',
};

const validEvent: OrderEvent = {
  eventId: 'evt-1',
  orderId: 'order-1',
  type: 'ORDER_CREATED',
  status: 'CREATED',
  customerId: 'customer-1',
  totalAmount: 125.5,
  currency: 'USD',
  occurredAt: '2026-01-01T00:00:00.000Z',
};

const validMessage: OrderEventMessage = {
  eventId: 'evt-1',
  orderId: 'order-1',
  type: 'ORDER_CREATED',
  status: 'CREATED',
  customerId: 'customer-1',
  totalAmount: 125.5,
  currency: 'USD',
  occurredAt: '2026-01-01T00:00:00.000Z',
};

describe('OrderEventPublisher', () => {
  it('publica un evento válido con la orden como clave', async () => {
    const calls: OrderEventMessage[] = [];
    const producer: OrderEventProducer = {
      publish: async (message: OrderEventMessage) => {
        calls.push(message);
        return receipt;
      },
    };
    const publisher = new OrderEventPublisher(producer);

    await expect(publisher.publish(validEvent)).resolves.toBe(receipt);
    expect(calls).toHaveLength(1);
    expect(calls[0]).toMatchObject({
      eventId: 'evt-1',
      orderId: 'order-1',
      type: 'ORDER_CREATED',
      status: 'CREATED',
      customerId: 'customer-1',
      totalAmount: 125.5,
      currency: 'USD',
      occurredAt: '2026-01-01T00:00:00.000Z',
      key: 'order-1',
    });
  });

  it('rechaza un evento inválido sin invocar el puerto', async () => {
    const publish = jest.fn<Promise<PublishReceipt>, [OrderEventMessage]>();
    const publisher = new OrderEventPublisher({ publish });

    await expect(
      publisher.publish({ ...validEvent, orderId: '   ' }),
    ).rejects.toThrow(/valid/i);
    await expect(
      publisher.publish({ ...validEvent, status: 'NOT_A_STATUS' }),
    ).rejects.toThrow(/valid/i);
    expect(publish).not.toHaveBeenCalled();
  });

  it('no devuelve recibo cuando falla el puerto', async () => {
    const producer: OrderEventProducer = {
      publish: jest.fn().mockRejectedValue(new Error('broker unavailable')),
    };
    const publisher = new OrderEventPublisher(producer);

    await expect(publisher.publish(validEvent)).rejects.toThrow(/publish|public/i);
    expect(producer.publish).toHaveBeenCalledTimes(1);
  });
});

describe('KafkaOrderEventProducer', () => {
  it('envía el mensaje y devuelve el acuse del broker', async () => {
    const send = jest.fn().mockResolvedValue({
      topicName: 'order-events',
      partition: 3,
      errorCode: 0,
      offset: '42',
    });
    const client = { send } as unknown as KafkaProducerClient;
    const producer = new KafkaOrderEventProducer(client, 'order-events', 100);

    const result = await producer.publish(validMessage);

    expect(send).toHaveBeenCalledTimes(1);
    const sent = send.mock.calls[0][0];
    expect(sent.topic).toBe('order-events');
    expect(sent.messages).toHaveLength(1);
    expect(sent.messages[0].key).toBe('order-1');
    expect(JSON.parse(sent.messages[0].value)).toMatchObject({
      eventId: 'evt-1',
      orderId: 'order-1',
      status: 'CREATED',
    });
    expect(result).toMatchObject({
      eventId: 'evt-1',
      orderId: 'order-1',
      topic: 'order-events',
      partition: 3,
      offset: '42',
    });
    expect(typeof result.acknowledgedAt).toBe('string');
  });

  it('no envía un mensaje que no puede serializarse', async () => {
    const send = jest.fn();
    const client = { send } as unknown as KafkaProducerClient;
    const producer = new KafkaOrderEventProducer(client, 'order-events', 100);
    const circular: Record<string, unknown> = { ...validMessage };
    circular.circular = circular;

    await expect(
      producer.publish(circular as unknown as OrderEventMessage),
    ).rejects.toThrow(/serial/i);
    expect(send).not.toHaveBeenCalled();
  });

  it('mapea la indisponibilidad del broker', async () => {
    const send = jest.fn().mockRejectedValue(new Error('Connection lost'));
    const client = { send } as unknown as KafkaProducerClient;
    const producer = new KafkaOrderEventProducer(client, 'order-events', 100);

    await expect(producer.publish(validMessage)).rejects.toThrow(/available|disponible|connection/i);
    expect(send).toHaveBeenCalledTimes(1);
  });

  it('mapea un timeout de acuse sin duplicar el envío', async () => {
    jest.useFakeTimers();
    const send = jest.fn().mockImplementation(() => new Promise(() => undefined));
    const client = { send } as unknown as KafkaProducerClient;
    const producer = new KafkaOrderEventProducer(client, 'order-events', 50);

    const publication = producer.publish(validMessage);
    const assertion = expect(publication).rejects.toThrow(/timeout|timed out|tiempo/i);
    await jest.advanceTimersByTimeAsync(50);

    await assertion;
    expect(send).toHaveBeenCalledTimes(1);
    jest.useRealTimers();
  });
});