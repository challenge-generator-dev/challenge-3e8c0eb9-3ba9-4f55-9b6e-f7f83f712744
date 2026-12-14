import 'reflect-metadata';

import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';

import { AppModule } from './app.module';

const DEFAULT_PORT = 3000;
const DEFAULT_HOST = '0.0.0.0';

function resolvePort(rawValue: string | undefined): number {
  if (rawValue === undefined || rawValue.trim().length === 0) {
    return DEFAULT_PORT;
  }

  const port = Number(rawValue);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    return DEFAULT_PORT;
  }

  return port;
}

function resolveHost(rawValue: string | undefined): string {
  const host = rawValue?.trim();
  return host && host.length > 0 ? host : DEFAULT_HOST;
}

async function bootstrap(): Promise<void> {
  const logger = new Logger('OrdersBootstrap');
  const app = await NestFactory.create(AppModule);

  app.enableCors({
    origin: true,
    methods: ['GET', 'POST', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Accept', 'Last-Event-ID'],
  });
  app.enableShutdownHooks();

  const port = resolvePort(process.env.PORT);
  const host = resolveHost(process.env.HOST);

  await app.listen(port, host);

  logger.log(`API de órdenes escuchando en el puerto ${port}`);
  logger.log('Publicación REST disponible en /orders y stream SSE en /orders/events');
}

void bootstrap().catch((error: unknown) => {
  const logger = new Logger('OrdersBootstrap');
  const detail = error instanceof Error ? error.stack ?? error.message : String(error);

  logger.error('No fue posible iniciar la API de órdenes', detail);
  process.exitCode = 1;
});