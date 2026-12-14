import type { Observable } from 'rxjs';
import type {
  OrderConnectionState,
  OrderEventDto,
  OrderSnapshotDto,
  OrderStreamProtocolError,
} from '../models/order-event.dto';

export type OrderStreamMessage =
  | { readonly type: 'snapshot'; readonly data: OrderSnapshotDto }
  | { readonly type: 'order'; readonly data: OrderEventDto }
  | { readonly type: 'connection'; readonly data: OrderConnectionState }
  | { readonly type: 'protocol-error'; readonly data: OrderStreamProtocolError };

export abstract class OrderEventsClient {
  abstract connect(): Observable<OrderStreamMessage>;

  abstract disconnect(): void;
}