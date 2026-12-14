import type { OrderEventMessage } from '../model/order-event-message';
import type { PublishReceipt } from '../model/publish-receipt';

/**
 * Mensaje individual que viaja dentro de un registro de Kafka. La clave es la
 * que usa el broker para elegir particion; para el dominio sera normalmente el
 * identificador de la orden, de modo que sus eventos conserven orden relativo.
 */
export interface KafkaProducerMessage {
  readonly key?: string | Buffer | null;
  readonly value?: string | Buffer | null;
  readonly headers?: Record<string, string | Buffer | Array<string | Buffer> | undefined>;
  readonly partition?: number;
  readonly timestamp?: string;
}

/**
 * Registro de bajo nivel aceptado por el cliente productor. Se mantiene libre
 * de tipos de KafkaJS para que el dominio no dependa del driver concreto.
 */
export interface KafkaProducerRecord {
  readonly topic: string;
  readonly messages: readonly KafkaProducerMessage[];
  readonly acks?: number;
  readonly timeout?: number;
}

/**
 * Acuse minimo que el broker entrega por cada registro confirmado. Los campos
 * son opcionales porque distintas versiones del driver exponen el offset con
 * nombres ligeramente diferentes.
 */
export interface KafkaProducerSendResult {
  readonly topicName?: string;
  readonly topic?: string;
  readonly partition?: number;
  readonly offset?: string | number;
  readonly baseOffset?: string | number;
  readonly errorCode?: number;
}

/**
 * Puerto de salida de bajo nivel. El caso de uso de publicacion decide la
 * serializacion, la clave y el tratamiento de errores; este puerto solo
 * garantiza la entrega al broker y la espera del acuse.
 */
export interface KafkaProducerClient {
  send(record: KafkaProducerRecord): Promise<KafkaProducerSendResult>;
}

/**
 * Operacion de conveniencia para adaptadores que necesiten publicar un evento
 * de orden sin orquestar el caso de uso. La logica de negocio debe preferir el
 * puerto de aplicacion correspondiente.
 */
export interface KafkaOrderEventWriter {
  write(message: OrderEventMessage, topic: string): Promise<PublishReceipt>;
}

export type KafkaProducerPort = KafkaProducerClient;