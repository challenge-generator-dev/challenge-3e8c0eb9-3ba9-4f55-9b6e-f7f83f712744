import { Inject, InjectionToken, Injectable, NgZone, type Provider } from '@angular/core';
import { Subject, type Observable } from 'rxjs';
import type {
  OrderConnectionState,
  OrderConnectionStatus,
  OrderEventDto,
  OrderSnapshotDto,
  OrderStreamProtocolError,
} from '../models/order-event.dto';
import { OrderEventsClient, type OrderStreamMessage } from '../ports/order-events-client';

export interface OrderEventsSseConfig {
  streamUrl: string;
  initialReconnectDelayMs: number;
  maxReconnectDelayMs: number;
}

export const ORDER_EVENTS_SSE_CONFIG = new InjectionToken<OrderEventsSseConfig>(
  'ORDER_EVENTS_SSE_CONFIG',
  {
    providedIn: 'root',
    factory: (): OrderEventsSseConfig => ({
      streamUrl: 'http://localhost:3000/orders/events',
      initialReconnectDelayMs: 1000,
      maxReconnectDelayMs: 30000,
    }),
  },
);

// Adaptador SSE: abre EventSource, reintenta con backoff y publica mensajes tipados.
// El cierre del ciclo de vida lo decide quien consume el puerto (disconnect()).
@Injectable({ providedIn: 'root' })
export class OrderEventsSseClient extends OrderEventsClient {
  private readonly messages = new Subject<OrderStreamMessage>();
  private eventSource: EventSource | null = null;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private reconnectAttempt = 0;
  private manuallyClosed = true;

  constructor(
    private readonly zone: NgZone,
    @Inject(ORDER_EVENTS_SSE_CONFIG) private readonly config: OrderEventsSseConfig,
  ) {
    super();
  }

  override connect(): Observable<OrderStreamMessage> {
    this.manuallyClosed = false;

    if (!this.eventSource && !this.reconnectTimer) {
      this.reconnectAttempt = 0;
      this.openConnection();
    }

    return this.messages.asObservable();
  }

  override disconnect(): void {
    this.manuallyClosed = true;
    this.clearReconnectTimer();
    this.closeEventSource();
    this.reconnectAttempt = 0;
    this.publishConnection(
      'disconnected',
      0,
      null,
      'La escucha de eventos fue detenida por el cliente.',
    );
  }

  private openConnection(): void {
    if (this.manuallyClosed || this.eventSource || this.reconnectTimer) {
      return;
    }

    if (typeof EventSource === 'undefined') {
      this.publishConnection(
        'disconnected',
        0,
        null,
        'El navegador no dispone de soporte para Server-Sent Events.',
      );
      return;
    }

    try {
      this.zone.runOutsideAngular(() => {
        const source = new EventSource(this.config.streamUrl);
        this.eventSource = source;
        source.onopen = () => this.handleSourceOpen(source);
        source.onerror = () => this.handleSourceError(source);
        source.addEventListener('snapshot', (event: Event) => {
          this.handleDomainFrame(source, 'snapshot', event as MessageEvent<string>);
        });
        source.addEventListener('order', (event: Event) => {
          this.handleDomainFrame(source, 'order', event as MessageEvent<string>);
        });
      });
    } catch {
      this.registerReconnection('No fue posible abrir la conexión de eventos.');
    }
  }

  private handleSourceOpen(source: EventSource): void {
    if (source !== this.eventSource) {
      return;
    }

    this.reconnectAttempt = 0;
    this.publishConnection('connected', 0, null, null);
  }

  private handleSourceError(source: EventSource): void {
    if (source !== this.eventSource) {
      return;
    }

    this.eventSource = null;
    source.onopen = null;
    source.onerror = null;
    source.close();
    this.registerReconnection('La conexión SSE se interrumpió; se reintentará automáticamente.');
  }

  private registerReconnection(reason: string): void {
    if (this.manuallyClosed) {
      return;
    }

    this.reconnectAttempt += 1;
    const delay = this.nextReconnectDelay();
    this.publishConnection('reconnecting', this.reconnectAttempt, delay, reason);
    this.clearReconnectTimer();
    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      this.openConnection();
    }, delay);
  }

  private nextReconnectDelay(): number {
    const exponent = Math.min(Math.max(this.reconnectAttempt - 1, 0), 10);
    return Math.min(
      this.config.maxReconnectDelayMs,
      this.config.initialReconnectDelayMs * 2 ** exponent,
    );
  }

  private handleDomainFrame(
    source: EventSource,
    eventName: 'snapshot' | 'order',
    event: MessageEvent<string>,
  ): void {
    if (source !== this.eventSource) {
      return;
    }

    const rawData = typeof event.data === 'string' ? event.data : '';

    if (!rawData.trim()) {
      this.publishProtocolError(eventName, rawData, 'El frame recibido no contiene datos.');
      return;
    }

    let payload: unknown;

    try {
      payload = JSON.parse(rawData);
    } catch {
      this.publishProtocolError(eventName, rawData, 'El frame recibido no es JSON válido.');
      return;
    }

    if (eventName === 'snapshot') {
      if (!isOrderSnapshotDto(payload)) {
        this.publishProtocolError(
          eventName,
          rawData,
          'El snapshot no cumple el contrato OrderSnapshotDto.',
        );
        return;
      }

      this.publish({ type: 'snapshot', data: payload });
      return;
    }

    if (!isOrderEventDto(payload)) {
      this.publishProtocolError(eventName, rawData, 'El evento no cumple el contrato OrderEventDto.');
      return;
    }

    this.publish({ type: 'order', data: payload });
  }

  private publishProtocolError(eventName: string, rawData: string, reason: string): void {
    const error: OrderStreamProtocolError = {
      eventName,
      rawData: rawData.slice(0, 1000),
      reason,
      receivedAt: new Date().toISOString(),
    };
    this.publish({ type: 'protocol-error', data: error });
  }

  private publishConnection(
    status: OrderConnectionStatus,
    attempt: number,
    retryInMs: number | null,
    reason: string | null,
  ): void {
    const connection: OrderConnectionState = {
      status,
      attempt,
      retryInMs,
      reason,
      changedAt: new Date().toISOString(),
    };
    this.publish({ type: 'connection', data: connection });
  }

  private publish(message: OrderStreamMessage): void {
    this.zone.run(() => this.messages.next(message));
  }

  private clearReconnectTimer(): void {
    if (this.reconnectTimer !== null) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
  }

  private closeEventSource(): void {
    if (!this.eventSource) {
      return;
    }

    const source = this.eventSource;
    this.eventSource = null;
    source.onopen = null;
    source.onerror = null;
    source.close();
  }
}

export const ORDER_EVENTS_CLIENT_PROVIDER: Provider = {
  provide: OrderEventsClient,
  useExisting: OrderEventsSseClient,
};

function isOrderSnapshotDto(value: unknown): value is OrderSnapshotDto {
  return (
    isRecord(value) &&
    Array.isArray(value['orders']) &&
    value['orders'].every((order) => isOrderEventDto(order)) &&
    typeof value['generatedAt'] === 'string'
  );
}

function isOrderEventDto(value: unknown): value is OrderEventDto {
  return (
    isRecord(value) &&
    typeof value['eventId'] === 'string' &&
    typeof value['orderId'] === 'string' &&
    typeof value['type'] === 'string' &&
    typeof value['status'] === 'string' &&
    typeof value['occurredAt'] === 'string' &&
    isOptionalString(value['customerId']) &&
    isOptionalString(value['currency']) &&
    isOptionalString(value['reason']) &&
    isOptionalFiniteNumber(value['totalAmount'])
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isOptionalString(value: unknown): boolean {
  return value === undefined || typeof value === 'string';
}

function isOptionalFiniteNumber(value: unknown): boolean {
  return value === undefined || (typeof value === 'number' && Number.isFinite(value));
}