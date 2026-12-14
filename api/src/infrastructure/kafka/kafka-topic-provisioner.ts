import { Inject, Injectable, Optional } from '@nestjs/common';
import { KafkaAdminClient } from '../../domain/port/kafka-admin-client';
import { KafkaTopicSettings } from '../../domain/model/kafka-topic-settings';
import { TopicProvisioningResult } from '../../domain/model/topic-provisioning-result';
import { kafkaConfig } from '../config/kafka.config';
import { KafkaJsAdminClient } from './kafkajs-admin-client';

// Token con el que el módulo provee la configuración del topic de órdenes.
// Se usa como token explícito porque KafkaTopicSettings es un tipo de TypeScript
// y no existe en tiempo de ejecución para el contenedor de DI.
export const KAFKA_TOPIC_SETTINGS_TOKEN = 'KAFKA_TOPIC_SETTINGS';

abstract class KafkaTopicProvisioningError extends Error {
  readonly ready = false;
  readonly topic: string;
  readonly originalCause?: unknown;

  constructor(topic: string, message: string, cause?: unknown) {
    super(message);
    Object.setPrototypeOf(this, new.target.prototype);
    this.name = new.target.name;
    this.topic = topic;
    this.originalCause = cause;
  }
}

export class KafkaTopicProvisioningConfigurationError extends KafkaTopicProvisioningError {
  readonly code = 'KAFKA_TOPIC_INVALID_CONFIGURATION';
}

export class KafkaTopicProvisioningUnavailableError extends KafkaTopicProvisioningError {
  readonly code = 'KAFKA_TOPIC_UNAVAILABLE';
  readonly retryable = true;
}

export class KafkaTopicProvisioningOperationError extends KafkaTopicProvisioningError {
  readonly code = 'KAFKA_TOPIC_PROVISIONING_FAILED';
}

@Injectable()
export class KafkaTopicProvisioner {
  constructor(
    @Inject(KafkaJsAdminClient)
    private readonly adminClient: KafkaAdminClient,
    @Optional()
    @Inject(KAFKA_TOPIC_SETTINGS_TOKEN)
    private readonly topicSettings?: KafkaTopicSettings,
  ) {}

  async ensure(): Promise<TopicProvisioningResult> {
    const settings = this.resolveSettings();
    this.assertValidSettings(settings);

    try {
      // El puerto asegura el estado deseado: consulta primero y solo crea el
      // topic cuando no existe; los topics incompatibles no se modifican.
      const result = await this.adminClient.ensureTopic(settings);
      this.assertUsableResult(settings, result);
      return result;
    } catch (error) {
      throw this.toProvisioningError(settings.name, error);
    }
  }

  private resolveSettings(): KafkaTopicSettings {
    const settings = this.topicSettings ?? kafkaConfig.topic;
    if (!settings || typeof settings !== 'object') {
      throw new KafkaTopicProvisioningConfigurationError(
        '',
        'No se definió la configuración del topic de órdenes.',
      );
    }
    return settings;
  }

  private assertValidSettings(settings: KafkaTopicSettings): void {
    const name = typeof settings.name === 'string' ? settings.name.trim() : '';
    const topic = typeof settings.name === 'string' ? settings.name : '';

    if (name.length === 0) {
      throw new KafkaTopicProvisioningConfigurationError(
        topic,
        'El nombre del topic de órdenes es obligatorio.',
      );
    }
    if (
      name.length > 249 ||
      name === '.' ||
      name === '..' ||
      !/^[a-zA-Z0-9._-]+$/.test(name)
    ) {
      throw new KafkaTopicProvisioningConfigurationError(
        topic,
        `El nombre del topic "${topic}" no es válido para Kafka.`,
      );
    }
    if (!Number.isInteger(settings.partitions) || settings.partitions < 1) {
      throw new KafkaTopicProvisioningConfigurationError(
        topic,
        'El topic de órdenes debe tener al menos una partición.',
      );
    }
    if (
      !Number.isInteger(settings.replicationFactor) ||
      settings.replicationFactor < 1
    ) {
      throw new KafkaTopicProvisioningConfigurationError(
        topic,
        'El factor de replicación del topic debe ser un entero positivo.',
      );
    }
    if (settings.configEntries !== undefined) {
      if (!Array.isArray(settings.configEntries)) {
        throw new KafkaTopicProvisioningConfigurationError(
          topic,
          'La configuración adicional del topic debe ser una lista.',
        );
      }
      const names = new Set<string>();
      for (const entry of settings.configEntries) {
        if (
          !entry ||
          typeof entry.name !== 'string' ||
          entry.name.trim().length === 0 ||
          typeof entry.value !== 'string'
        ) {
          throw new KafkaTopicProvisioningConfigurationError(
            topic,
            'Cada entrada de configuración del topic requiere nombre y valor.',
          );
        }
        if (names.has(entry.name)) {
          throw new KafkaTopicProvisioningConfigurationError(
            topic,
            `La entrada de configuración "${entry.name}" está duplicada.`,
          );
        }
        names.add(entry.name);
      }
    }
    if (
      settings.waitForLeaders !== undefined &&
      typeof settings.waitForLeaders !== 'boolean'
    ) {
      throw new KafkaTopicProvisioningConfigurationError(
        topic,
        'La espera de líderes del topic debe ser booleana.',
      );
    }
    if (
      settings.operationTimeoutMs !== undefined &&
      (!Number.isInteger(settings.operationTimeoutMs) ||
        settings.operationTimeoutMs < 1)
    ) {
      throw new KafkaTopicProvisioningConfigurationError(
        topic,
        'El tiempo de espera del aprovisionamiento debe ser positivo.',
      );
    }
  }

  private assertUsableResult(
    settings: KafkaTopicSettings,
    result: TopicProvisioningResult,
  ): void {
    if (!result || typeof result !== 'object') {
      throw new KafkaTopicProvisioningOperationError(
        settings.name,
        'El cliente administrativo no devolvió un resultado de aprovisionamiento.',
      );
    }
    if (result.topic !== settings.name) {
      throw new KafkaTopicProvisioningOperationError(
        settings.name,
        `El cliente administrativo respondió para el topic "${result.topic}" en lugar de "${settings.name}".`,
      );
    }
    if (result.compatible === false) {
      throw new KafkaTopicProvisioningConfigurationError(
        settings.name,
        result.message ||
          `El topic "${settings.name}" existe con una configuración incompatible.`,
      );
    }
    if (result.ready !== true) {
      throw new KafkaTopicProvisioningOperationError(
        settings.name,
        result.message ||
          `El topic "${settings.name}" no quedó disponible para publicar eventos.`,
      );
    }
  }

  private toProvisioningError(
    topic: string,
    error: unknown,
  ): KafkaTopicProvisioningError {
    if (error instanceof KafkaTopicProvisioningError) {
      return error;
    }

    const detail = this.errorMessage(error);
    if (this.isConfigurationFailure(error)) {
      return new KafkaTopicProvisioningConfigurationError(
        topic,
        `La configuración del topic "${topic}" fue rechazada: ${detail}`,
        error,
      );
    }
    if (this.isAvailabilityFailure(error, detail)) {
      return new KafkaTopicProvisioningUnavailableError(
        topic,
        `Kafka no está disponible para aprovisionar el topic "${topic}": ${detail}`,
        error,
      );
    }
    return new KafkaTopicProvisioningOperationError(
      topic,
      `No se pudo aprovisionar el topic "${topic}": ${detail}`,
      error,
    );
  }

  private isConfigurationFailure(error: unknown): boolean {
    const name = this.errorName(error);
    const code = this.errorCode(error);
    return (
      name === 'KafkaTopicSettingsValidationError' ||
      name === 'KafkaTopicConfigurationError' ||
      name === 'KafkaTopicProvisioningConfigurationError' ||
      code === 'KAFKA_TOPIC_INVALID_CONFIGURATION'
    );
  }

  private isAvailabilityFailure(error: unknown, detail: string): boolean {
    const name = this.errorName(error);
    const code = this.errorCode(error).toUpperCase();
    const message = detail.toLowerCase();
    const availabilityCodes = [
      'ECONNREFUSED',
      'ECONNRESET',
      'ENOTFOUND',
      'ETIMEDOUT',
      'EAI_AGAIN',
      'EPIPE',
      'REQUEST_TIMED_OUT',
      'BROKER_NOT_AVAILABLE',
    ];

    return (
      name === 'KafkaAdminConnectionError' ||
      availabilityCodes.includes(code) ||
      message.includes('econnrefused') ||
      message.includes('connection') ||
      message.includes('connect ') ||
      message.includes('timed out') ||
      message.includes('timeout') ||
      message.includes('unavailable') ||
      message.includes('no broker') ||
      message.includes('network')
    );
  }

  private errorName(error: unknown): string {
    if (error instanceof Error) {
      return error.name;
    }
    if (typeof error === 'object' && error !== null && 'name' in error) {
      const name = (error as { name?: unknown }).name;
      return typeof name === 'string' ? name : '';
    }
    return '';
  }

  private errorCode(error: unknown): string {
    if (typeof error === 'object' && error !== null && 'code' in error) {
      const code = (error as { code?: unknown }).code;
      return typeof code === 'string' || typeof code === 'number'
        ? String(code)
        : '';
    }
    return '';
  }

  private errorMessage(error: unknown): string {
    if (error instanceof Error) {
      return error.message;
    }
    if (typeof error === 'string') {
      return error;
    }
    return 'error desconocido del cliente administrativo';
  }
}