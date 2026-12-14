// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { Logger } from '@nestjs/common';

import type { OrderEventRecord } from '../../domain/model/order-event-record';
import type { KafkaConsumerClient } from '../../domain/port/kafka-consumer-client';
import type { OrderEventHandler } from '../../domain/port/order-event-handler';

/**
 * Vista estrecha del cliente Kafka que necesita el consumidor.
 * El adaptador concreto traduce estas operaciones al cliente del broker.
 */
export interface KafkaOrderEventConsumerClientPort {
  connect(): Promise<void>;
  subscribe(topic: string): Promise<void>;
  run(onRecord: (record: OrderEventRecord) => Promise<void>): Promise<void>;
  commitOffset(record: OrderEventRecord): Promise<void>;
  disconnect(): Promise<void>;
}

export interface KafkaOrderEventConsumerHandlerPort {
  handle(record: OrderEventRecord): Promise<void>;
}

export interface KafkaOrderEventConsumerLogger {
  log(message: string): void;
  warn(message: string): void;
  error(message: string, trace?: string): void;
}

export interface KafkaOrderEventConsumerOptions {
  readonly topic?: string;
  readonly logger?: KafkaOrderEventConsumerLogger;
}

/**
 * Adaptador de entrada que consume los registros del topic y los entrega al
 * manejador de aplicación. La confirmación es manual: el offset solo avanza
 * cuando el manejador terminó, incluso si el evento fue descartado de forma
 * controlada por inválido.
 */
export class KafkaOrderEventConsumer {
  private readonly client: KafkaOrderEventConsumerClientPort;
  private readonly handler: KafkaOrderEventConsumerHandlerPort;
  private readonly topic: string;
  private readonly logger: KafkaOrderEventConsumerLogger;
  private accepting = false;
  private started = false;

  constructor(
    client: KafkaConsumerClient | KafkaOrderEventConsumerClientPort,
    handler: OrderEventHandler | KafkaOrderEventConsumerHandlerPort,
    options: KafkaOrderEventConsumerOptions = {},
  ) {
    this.client = client as KafkaOrderEventConsumerClientPort;
    this.handler = handler as KafkaOrderEventConsumerHandlerPort;
    this.topic = options.topic ?? process.env.ORDER_EVENTS_TOPIC ?? 'order-events';
    this.logger = options.logger ?? new Logger(KafkaOrderEventConsumer.name);
  }

  async start(): Promise<void> {
    throw new Error('TODO(reto): start');
  }

  async stop(): Promise<void> {
    throw new Error('TODO(reto): stop');
  }

  private async onRecord(record: OrderEventRecord): Promise<void> {
    if (!this.accepting) {
      this.logger.warn('Record ignored because the consumer is stopped');
      return;
    }

    try {
      await this.handler.handle(record);
    } catch (error) {
      // Sin commit: el registro vuelve a entregarse desde el último offset
      // confirmado y el fallo queda visible para reintento o supervisión.
      this.logger.warn(
        `Record processing failed before commit: ${errorMessage(error)}`,
      );
      throw error;
    }

    try {
      await this.client.commitOffset(record);
    } catch (error) {
      this.logger.error(`Offset commit failed: ${errorMessage(error)}`);
      throw error;
    }
  }
}

function errorMessage(error: unknown): string {
  throw new Error('TODO(reto): errorMessage');
}