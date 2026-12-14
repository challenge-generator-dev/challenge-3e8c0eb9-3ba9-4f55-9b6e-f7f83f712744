/**
 * Confirmación de que el broker aceptó un evento de orden.
 *
 * El offset se representa como texto porque KafkaJS lo entrega en ese
 * formato y puede superar el rango seguro de un número JavaScript.
 */
export interface PublishReceipt {
  readonly eventId: string;
  readonly orderId: string;
  readonly topic: string;
  readonly partition: number;
  readonly offset: string;
  readonly acknowledgedAt: string;
}