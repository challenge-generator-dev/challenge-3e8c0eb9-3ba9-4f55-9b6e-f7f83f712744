/**
 * Sobre de transporte que viaja en un registro Kafka. Conserva la identidad
 * del evento y de la orden, y admite la metadata propia del broker (clave de
 * partición, topic, encabezados y payload serializado) sin acoplar el dominio
 * a los tipos concretos del cliente Kafka.
 */
export interface OrderEventMessage {
  readonly eventId: string;
  readonly orderId: string;
  readonly [attribute: string]: any;
}

export type OrderEventHeaders = Record<string, string>;

/**
 * Valida el sobre antes de entregarlo a un adaptador de infraestructura. La
 * verificación de negocio del evento pertenece al publicador de aplicación.
 */
export function isOrderEventMessage(value: unknown): value is OrderEventMessage {
  if (value === null || typeof value !== 'object') {
    return false;
  }

  const candidate = value as Record<string, unknown>;

  return (
    typeof candidate.eventId === 'string' &&
    candidate.eventId.trim().length > 0 &&
    typeof candidate.orderId === 'string' &&
    candidate.orderId.trim().length > 0
  );
}