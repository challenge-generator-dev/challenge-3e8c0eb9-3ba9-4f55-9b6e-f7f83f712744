/**
 * Representa un registro consumido desde Kafka junto con los metadatos del
 * broker. El consumidor y el manejador trabajan sobre esta abstraccion para
 * no acoplar el dominio al tipo `KafkaMessage` de la libreria cliente.
 */

/** Metadatos de posicion del registro dentro del log de Kafka. */
export interface OrderEventRecordMetadata {
  readonly topic: string;
  readonly partition: number;
  readonly offset: string;
  readonly timestamp?: string;
  readonly highWatermark?: string;
}

/**
 * Forma en la que puede llegar el valor del registro. KafkaJS entrega
 * `Buffer | null`, pero el contrato admite tambien texto ya decodificado para
 * que los adaptadores y las pruebas no dependan de la libreria concreta.
 */
export type OrderEventRecordValue = string | Uint8Array | null;

export interface OrderEventRecord {
  readonly topic: string;
  readonly partition: number;
  readonly offset: string;
  readonly key?: string | Uint8Array | null;
  readonly value?: OrderEventRecordValue;
  readonly payload?: string | null;
  readonly timestamp?: string;
  readonly headers?: Readonly<Record<string, unknown>>;
  readonly highWatermark?: string;
  readonly metadata?: OrderEventRecordMetadata;
}

/**
 * Obtiene el payload textual del registro. Se prefiere el payload ya
 * normalizado por el adaptador y, como respaldo, se decodifica el valor crudo.
 * Devuelve `null` cuando el registro no trae contenido interpretable.
 */
export function orderEventRecordPayload(record: OrderEventRecord): string | null {
  if (typeof record.payload === 'string') {
    return record.payload;
  }

  if (typeof record.value === 'string') {
    return record.value;
  }

  if (record.value instanceof Uint8Array) {
    return Buffer.from(record.value).toString('utf-8');
  }

  return null;
}

/**
 * Obtiene la clave de particion como texto. La clave de una orden conserva el
 * orden relativo de sus eventos dentro de una misma particion.
 */
export function orderEventRecordKey(record: OrderEventRecord): string | null {
  if (typeof record.key === 'string') {
    return record.key;
  }

  if (record.key instanceof Uint8Array) {
    return Buffer.from(record.key).toString('utf-8');
  }

  return null;
}