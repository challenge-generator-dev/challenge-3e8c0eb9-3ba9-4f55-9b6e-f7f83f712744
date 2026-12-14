import { OrderEventRecord } from '../model/order-event-record';

/**
 * Puerto de entrada para el procesamiento de eventos consumidos. El adaptador
 * de Kafka entrega cada registro a este contrato y solo confirma el offset
 * cuando la promesa se resuelve; un evento invalido debe resolverse como
 * descarte controlado para no bloquear la particion.
 */
export interface OrderEventHandler {
  handle(record: OrderEventRecord): Promise<void>;
}

export type OrderEventHandlerPort = OrderEventHandler;

/** Token de inyeccion para registrar el manejador activo en el modulo. */
export const ORDER_EVENT_HANDLER = Symbol('ORDER_EVENT_HANDLER');

/**
 * Permite validar en tiempo de ejecucion que un colaborador cumple el puerto.
 * Resulta util al cablear adaptadores o dobles de prueba sin acoplarlos a una
 * clase concreta del feed de aplicacion.
 */
export function isOrderEventHandler(value: unknown): value is OrderEventHandler {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  return typeof (value as { handle?: unknown }).handle === 'function';
}