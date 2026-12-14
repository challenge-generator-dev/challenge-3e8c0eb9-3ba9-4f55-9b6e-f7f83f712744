import { OrderEventRecord } from '../../domain/model/order-event-record';
import { OrderState } from '../../domain/model/order-state';

/**
 * Representación HTTP de un evento de pedido expuesta por el stream SSE.
 * Los nombres siguen el contrato público en camelCase y las fechas viajan
 * siempre como cadenas ISO 8601.
 */
export interface OrderEventDto {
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

/**
 * Fotografía inicial que abre el canal SSE antes de los cambios en vivo.
 */
export interface OrderSnapshotDto {
  readonly orders: OrderEventDto[];
  readonly generatedAt: string;
}

/**
 * Contexto de trazabilidad que conserva el registro Kafka que originó el
 * último estado conocido. El DTO no interpreta el payload: la validación
 * y el descarte de registros pertenece a la capa de aplicación.
 */
export interface OrderEventTraceDto {
  readonly record: OrderEventRecord;
  readonly observedAt: string;
}

/**
 * Proyecta el estado consolidado de una orden al contrato de transporte.
 * Solo copia atributos opcionales cuando existen, para no serializar
 * claves con valor undefined.
 */
export const toOrderEventDto = (state: OrderState): OrderEventDto => ({
  eventId: state.lastEventId,
  orderId: state.orderId,
  type: state.lastEventType,
  status: state.status,
  ...(state.customerId !== undefined ? { customerId: state.customerId } : {}),
  ...(state.totalAmount !== undefined ? { totalAmount: state.totalAmount } : {}),
  ...(state.currency !== undefined ? { currency: state.currency } : {}),
  ...(state.reason !== undefined ? { reason: state.reason } : {}),
  occurredAt: state.updatedAt,
});

export const toOrderEventDtos = (
  states: readonly OrderState[],
): OrderEventDto[] => states.map((state) => toOrderEventDto(state));

export const toOrderSnapshotDto = (
  states: readonly OrderState[],
  generatedAt: string,
): OrderSnapshotDto => ({
  orders: toOrderEventDtos(states),
  generatedAt,
});

/**
 * Construye la traza sin exponer el contenido crudo del registro en el
 * stream; sirve para correlacionar logs del adaptador HTTP.
 */
export const toOrderEventTraceDto = (
  record: OrderEventRecord,
  observedAt: string,
): OrderEventTraceDto => ({ record, observedAt });