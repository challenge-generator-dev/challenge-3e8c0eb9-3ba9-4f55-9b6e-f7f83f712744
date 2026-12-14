/**
 * Estados validos del ciclo de vida de un pedido. El estado se mantiene como
 * texto en la fotografia para tolerar estados de negocio adicionales sin
 * romper el contrato del stream, pero las transiciones conocidas se declaran
 * de forma explicita para validaciones y pruebas.
 */

export const ORDER_STATUS = {
  CREATED: 'CREATED',
  UPDATED: 'UPDATED',
  PENDING: 'PENDING',
  CONFIRMED: 'CONFIRMED',
  PROCESSING: 'PROCESSING',
  SHIPPED: 'SHIPPED',
  DELIVERED: 'DELIVERED',
  CANCELLED: 'CANCELLED',
} as const;

export type OrderStatus = (typeof ORDER_STATUS)[keyof typeof ORDER_STATUS];

export const ORDER_STATUSES: readonly OrderStatus[] = Object.values(ORDER_STATUS);

/** Estados a partir de los cuales el pedido ya no deberia recibir cambios. */
export const TERMINAL_ORDER_STATUSES: readonly OrderStatus[] = [
  ORDER_STATUS.DELIVERED,
  ORDER_STATUS.CANCELLED,
];

export function isOrderStatus(value: unknown): value is OrderStatus {
  return typeof value === 'string' && (ORDER_STATUSES as readonly string[]).includes(value);
}

export function isTerminalOrderStatus(status: string): boolean {
  return (TERMINAL_ORDER_STATUSES as readonly string[]).includes(status);
}

/**
 * Fotografia del ultimo estado conocido de una orden. El feed mantiene una
 * instancia por orden y la expone en el snapshot inicial del canal SSE.
 */
export interface OrderState {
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