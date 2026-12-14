import type { OrderState } from './order-state';

/**
 * Evento de dominio asociado a un pedido. Se transporta serializado en el
 * valor del mensaje Kafka y se reconstruye en el consumidor para alimentar el
 * estado por orden y el stream SSE.
 */
export type OrderEventType = 'ORDER_CREATED' | 'ORDER_UPDATED' | 'ORDER_CANCELLED' | (string & {});

export interface OrderEvent {
  readonly eventId: string;
  readonly orderId: string;
  readonly type: OrderEventType;
  readonly status: string;
  readonly customerId?: string;
  readonly totalAmount?: number;
  readonly currency?: string;
  readonly reason?: string;
  readonly occurredAt: string;
  readonly [attribute: string]: any;
}

/**
 * Proyecta un evento sobre el último estado conocido de la orden. La operación
 * es pura: no publica, no persiste y no modifica el evento recibido.
 */
export function toOrderState(event: OrderEvent, previous?: OrderState): OrderState {
  const sameOrder = previous !== undefined && previous.orderId === event.orderId;
  const previousCount = sameOrder && typeof previous?.eventCount === 'number' ? previous.eventCount : 0;

  const state = {
    orderId: event.orderId,
    status: event.status,
    customerId: event.customerId ?? previous?.customerId,
    totalAmount: event.totalAmount ?? previous?.totalAmount,
    currency: event.currency ?? previous?.currency,
    reason: event.reason ?? previous?.reason,
    lastEventId: event.eventId,
    lastEventType: event.type,
    updatedAt: event.occurredAt,
    eventCount: previousCount + 1,
  };

  return state as OrderState;
}