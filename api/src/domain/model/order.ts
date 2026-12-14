/**
 * Modelo de dominio del pedido que circula entre los comandos HTTP y los
 * eventos publicados en Kafka. El identificador es la clave de partición, por
 * lo que se mantiene estable durante todo el ciclo de vida de la orden.
 */
export type OrderStatus = 'CREATED' | 'UPDATED' | 'CANCELLED' | (string & {});

export interface Order {
  readonly orderId: string;
  readonly customerId?: string;
  readonly totalAmount?: number;
  readonly currency?: string;
  readonly status?: OrderStatus;
  readonly createdAt?: string;
  readonly updatedAt?: string;
  readonly lastEventId?: string;
  readonly cancellationReason?: string;
  readonly [attribute: string]: any;
}

export interface OrderDraft {
  readonly orderId: string;
  readonly customerId: string;
  readonly totalAmount: number;
  readonly currency: string;
}

export function createOrder(draft: OrderDraft, now: () => Date = () => new Date()): Order {
  if (!draft || typeof draft.orderId !== 'string' || draft.orderId.trim().length === 0) {
    throw new Error('El pedido requiere un orderId no vacío.');
  }
  if (typeof draft.customerId !== 'string' || draft.customerId.trim().length === 0) {
    throw new Error('El pedido requiere un customerId no vacío.');
  }
  if (typeof draft.totalAmount !== 'number' || !Number.isFinite(draft.totalAmount)) {
    throw new Error('El pedido requiere un totalAmount numérico y finito.');
  }
  if (typeof draft.currency !== 'string' || draft.currency.trim().length === 0) {
    throw new Error('El pedido requiere una currency no vacía.');
  }

  const timestamp = now().toISOString();

  return {
    orderId: draft.orderId.trim(),
    customerId: draft.customerId.trim(),
    totalAmount: draft.totalAmount,
    currency: draft.currency.trim().toUpperCase(),
    status: 'CREATED',
    createdAt: timestamp,
    updatedAt: timestamp,
  };
}

export function isOrder(value: unknown): value is Order {
  if (value === null || typeof value !== 'object') {
    return false;
  }
  const candidate = value as Record<string, unknown>;
  return typeof candidate.orderId === 'string' && candidate.orderId.trim().length > 0;
}