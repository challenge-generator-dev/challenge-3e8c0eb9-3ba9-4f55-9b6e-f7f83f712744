import type { OrderEvent } from '../model/order-event';
import type { OrderState } from '../model/order-state';

/**
 * Observador de los cambios de órdenes ya interpretados por la aplicación.
 * El transporte SSE implementa esta interfaz sin conocer detalles de Kafka.
 */
export interface OrderEventObserver {
  next(event: OrderEvent): void;
}

/**
 * Representa una suscripción activa y permite liberarla de forma idempotente.
 */
export interface OrderSubscription {
  unsubscribe(): void;
}

/**
 * Puerto de lectura del flujo de órdenes. Expone primero una fotografía del
 * estado actual y después los cambios en vivo, sin acoplar el dominio al
 * mecanismo de transporte utilizado por los clientes.
 */
export interface OrderEventStream {
  snapshot(): OrderState[];
  subscribe(observer: OrderEventObserver): OrderSubscription;
}

export type OrderEventStreamPort = OrderEventStream;
export type OrderEventSubscription = OrderSubscription;
export type OrderStreamObserver = OrderEventObserver;