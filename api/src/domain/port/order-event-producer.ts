import { OrderEventMessage } from '../model/order-event-message';
import { PublishReceipt } from '../model/publish-receipt';

/**
 * Puerto de salida para publicar eventos de órdenes.
 *
 * La capa de aplicación depende de este contrato; el adaptador de Kafka
 * decide cómo serializar, enviar y confirmar el mensaje. Un resultado
 * incierto debe rechazarse, nunca convertirse en un recibo exitoso.
 */
export interface OrderEventProducer {
  publish(message: OrderEventMessage): Promise<PublishReceipt>;
}

export type OrderEventProducerPort = OrderEventProducer;