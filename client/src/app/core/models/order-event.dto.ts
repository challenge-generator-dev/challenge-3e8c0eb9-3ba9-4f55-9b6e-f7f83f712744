export interface OrderEventDto {
  eventId: string;
  orderId: string;
  type: string;
  status: string;
  customerId?: string;
  totalAmount?: number;
  currency?: string;
  reason?: string;
  occurredAt: string;
}

export interface OrderSnapshotDto {
  orders: OrderEventDto[];
  generatedAt: string;
}

export type OrderConnectionStatus = 'connected' | 'reconnecting' | 'disconnected';

export interface OrderConnectionState {
  status: OrderConnectionStatus;
  attempt: number;
  retryInMs: number | null;
  reason: string | null;
  changedAt: string;
}

export interface OrderStreamProtocolError {
  eventName: string;
  rawData: string;
  reason: string;
  receivedAt: string;
}