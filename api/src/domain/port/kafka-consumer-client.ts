import type { OrderEventRecord } from '../model/order-event-record';
import type { OrderEventHandler } from './order-event-handler';

export type KafkaConsumerRecordHandler = (
  record: OrderEventRecord,
) => Promise<void>;

/**
 * Puerto de bajo nivel para el consumidor de mensajería. La aplicación decide
 * cuándo suscribirse, cómo procesar cada registro y cuándo confirmar su offset;
 * el adaptador concreto solo traduce esas operaciones al cliente de Kafka.
 */
export interface KafkaConsumerClient {
  connect(): Promise<void>;
  subscribe(topic: string, fromBeginning?: boolean): Promise<void>;
  run(handler: KafkaConsumerRecordHandler): Promise<void>;
  commitOffset(record: OrderEventRecord): Promise<void>;
  disconnect(): Promise<void>;
  runWithHandler?(handler: OrderEventHandler): Promise<void>;
}

export type KafkaConsumerPort = KafkaConsumerClient;