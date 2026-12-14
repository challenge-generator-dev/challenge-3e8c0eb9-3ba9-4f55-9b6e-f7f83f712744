import {
  Body,
  Controller,
  HttpCode,
  HttpException,
  HttpStatus,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import {
  OrderEventPublicationError,
  OrderEventValidationError,
} from '../../application/order-event-publisher';
import { OrderEventPublisher } from '../../application/order-event-publisher';
import { PublishReceipt } from '../../domain/model/publish-receipt';

export interface CreateOrderRequest {
  orderId: string;
  customerId: string;
  totalAmount: number;
  currency: string;
}

export interface UpdateOrderRequest {
  status: string;
  totalAmount?: number;
}

export interface CancelOrderRequest {
  reason?: string;
}

export interface ApiError {
  statusCode: number;
  message: string;
  error: string;
  timestamp: string;
}

interface KnownOrder {
  orderId: string;
  customerId: string;
  totalAmount: number;
  currency: string;
  status: string;
}

interface EventDraft {
  orderId: string;
  type: string;
  status: string;
  customerId?: string;
  totalAmount?: number;
  currency?: string;
  reason?: string;
}

type PublishableOrderEvent = Parameters<OrderEventPublisher['publish']>[0];

const ORDER_CREATED = 'ORDER_CREATED';
const ORDER_UPDATED = 'ORDER_UPDATED';
const ORDER_CANCELLED = 'ORDER_CANCELLED';

// Controlador de entrada: valida la forma de la petición, traduce los comandos
// a eventos de orden y delega la publicación en el puerto de aplicación.
@Controller('orders')
export class OrdersCommandsController {
  private readonly knownOrders = new Map<string, KnownOrder>();

  constructor(private readonly orderEventPublisher: OrderEventPublisher) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createOrder(@Body() body: unknown): Promise<PublishReceipt> {
    const request = this.parseCreateRequest(body);
    const event = this.toEvent({
      orderId: request.orderId,
      type: ORDER_CREATED,
      status: 'CREATED',
      customerId: request.customerId,
      totalAmount: request.totalAmount,
      currency: request.currency,
    });

    const receipt = await this.publish(event);

    this.knownOrders.set(request.orderId, {
      orderId: request.orderId,
      customerId: request.customerId,
      totalAmount: request.totalAmount,
      currency: request.currency,
      status: 'CREATED',
    });

    return receipt;
  }

  @Patch(':orderId')
  @HttpCode(HttpStatus.OK)
  async updateOrder(
    @Param('orderId') orderIdValue: string,
    @Body() body: unknown,
  ): Promise<PublishReceipt> {
    const orderId = this.requiredText(orderIdValue, 'orderId');
    const request = this.parseUpdateRequest(body);
    const current = this.knownOrders.get(orderId);

    if (!current) {
      throw this.notFound(orderId);
    }

    const totalAmount = request.totalAmount ?? current.totalAmount;
    const event = this.toEvent({
      orderId,
      type: ORDER_UPDATED,
      status: request.status,
      customerId: current.customerId,
      totalAmount,
      currency: current.currency,
    });

    const receipt = await this.publish(event);

    this.knownOrders.set(orderId, {
      ...current,
      status: request.status,
      totalAmount,
    });

    return receipt;
  }

  @Post(':orderId/cancellation')
  @HttpCode(HttpStatus.OK)
  async cancelOrder(
    @Param('orderId') orderIdValue: string,
    @Body() body: unknown,
  ): Promise<PublishReceipt> {
    const orderId = this.requiredText(orderIdValue, 'orderId');
    const request = this.parseCancelRequest(body);
    const current = this.knownOrders.get(orderId);

    if (!current) {
      throw this.notFound(orderId);
    }

    const event = this.toEvent({
      orderId,
      type: ORDER_CANCELLED,
      status: 'CANCELLED',
      customerId: current.customerId,
      totalAmount: current.totalAmount,
      currency: current.currency,
      reason: request.reason,
    });

    const receipt = await this.publish(event);

    this.knownOrders.set(orderId, {
      ...current,
      status: 'CANCELLED',
    });

    return receipt;
  }

  private parseCreateRequest(body: unknown): CreateOrderRequest {
    if (!this.isRecord(body)) {
      throw this.badRequest('The request body must be a JSON object.');
    }

    return {
      orderId: this.requiredText(body.orderId, 'orderId'),
      customerId: this.requiredText(body.customerId, 'customerId'),
      totalAmount: this.requiredAmount(body.totalAmount, 'totalAmount'),
      currency: this.requiredCurrency(body.currency),
    };
  }

  private parseUpdateRequest(body: unknown): UpdateOrderRequest {
    if (!this.isRecord(body)) {
      throw this.badRequest('The request body must be a JSON object.');
    }

    const request: UpdateOrderRequest = {
      status: this.requiredText(body.status, 'status'),
    };

    if (body.totalAmount !== undefined) {
      request.totalAmount = this.requiredAmount(body.totalAmount, 'totalAmount');
    }

    return request;
  }

  private parseCancelRequest(body: unknown): CancelOrderRequest {
    if (body === undefined || body === null) {
      return {};
    }

    if (!this.isRecord(body)) {
      throw this.badRequest('The request body must be a JSON object.');
    }

    if (body.reason === undefined || body.reason === null) {
      return {};
    }

    if (typeof body.reason !== 'string') {
      throw this.badRequest('reason must be a string.');
    }

    const reason = body.reason.trim();
    if (reason.length > 500) {
      throw this.badRequest('reason must not exceed 500 characters.');
    }

    return { reason };
  }

  private toEvent(draft: EventDraft): PublishableOrderEvent {
    const event = {
      eventId: crypto.randomUUID(),
      orderId: draft.orderId,
      type: draft.type,
      status: draft.status,
      customerId: draft.customerId,
      totalAmount: draft.totalAmount,
      currency: draft.currency,
      reason: draft.reason,
      occurredAt: new Date().toISOString(),
    };

    return event as PublishableOrderEvent;
  }

  private async publish(event: PublishableOrderEvent): Promise<PublishReceipt> {
    try {
      return await this.orderEventPublisher.publish(event);
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }

      if (error instanceof OrderEventValidationError) {
        throw this.badRequest(error.message);
      }

      if (error instanceof OrderEventPublicationError) {
        throw this.serviceUnavailable();
      }

      throw this.serviceUnavailable();
    }
  }

  private requiredText(value: unknown, field: string): string {
    if (typeof value !== 'string' || value.trim().length === 0) {
      throw this.badRequest(`${field} is required and must be a non-empty string.`);
    }

    return value.trim();
  }

  private requiredAmount(value: unknown, field: string): number {
    if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
      throw this.badRequest(`${field} must be a finite number greater than or equal to zero.`);
    }

    return value;
  }

  private requiredCurrency(value: unknown): string {
    if (typeof value !== 'string' || !/^[A-Za-z]{3}$/.test(value.trim())) {
      throw this.badRequest('currency must be a three-letter ISO code.');
    }

    return value.trim().toUpperCase();
  }

  private isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
  }

  private badRequest(message: string): HttpException {
    return this.apiError(HttpStatus.BAD_REQUEST, message);
  }

  private notFound(orderId: string): HttpException {
    return this.apiError(HttpStatus.NOT_FOUND, `Order ${orderId} was not found.`);
  }

  private serviceUnavailable(): HttpException {
    return this.apiError(
      HttpStatus.SERVICE_UNAVAILABLE,
      'The order event could not be published. Retry the command later.',
    );
  }

  private apiError(statusCode: number, message: string): HttpException {
    const error =
      statusCode === HttpStatus.BAD_REQUEST
        ? 'Bad Request'
        : statusCode === HttpStatus.NOT_FOUND
          ? 'Not Found'
          : 'Service Unavailable';

    const body: ApiError = {
      statusCode,
      message,
      error,
      timestamp: new Date().toISOString(),
    };

    return new HttpException(body, statusCode);
  }
}