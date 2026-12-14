export interface KafkaTopicConfigEntry {
  readonly name: string;
  readonly value: string;
}

export interface KafkaTopicSettings {
  readonly name: string;
  readonly partitions: number;
  readonly replicationFactor: number;
  readonly configEntries?: readonly KafkaTopicConfigEntry[];
  readonly waitForLeaders?: boolean;
  readonly operationTimeoutMs?: number;
}

export class KafkaTopicSettingsValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'KafkaTopicSettingsValidationError';
  }
}

export function validateKafkaTopicSettings(
  settings: KafkaTopicSettings,
): void {
  if (
    !settings ||
    typeof settings.name !== 'string' ||
    settings.name.trim().length === 0
  ) {
    throw new KafkaTopicSettingsValidationError(
      'El nombre del topic es obligatorio.',
    );
  }

  const name = settings.name.trim();
  if (
    name === '.' ||
    name === '..' ||
    name.length > 249 ||
    !/^[a-zA-Z0-9._-]+$/.test(name)
  ) {
    throw new KafkaTopicSettingsValidationError(
      `El nombre del topic "${settings.name}" no es válido para Kafka.`,
    );
  }

  if (!Number.isInteger(settings.partitions) || settings.partitions < 1) {
    throw new KafkaTopicSettingsValidationError(
      `El topic "${name}" debe tener al menos una partición.`,
    );
  }

  if (
    !Number.isInteger(settings.replicationFactor) ||
    settings.replicationFactor < 1
  ) {
    throw new KafkaTopicSettingsValidationError(
      `El topic "${name}" debe tener un factor de réplica positivo.`,
    );
  }

  const operationTimeoutMs = settings.operationTimeoutMs ?? 10000;
  if (
    !Number.isInteger(operationTimeoutMs) ||
    operationTimeoutMs < 1
  ) {
    throw new KafkaTopicSettingsValidationError(
      `El tiempo de operación del topic "${name}" debe ser positivo.`,
    );
  }

  const names = new Set<string>();
  for (const entry of settings.configEntries ?? []) {
    if (
      !entry ||
      typeof entry.name !== 'string' ||
      entry.name.trim().length === 0 ||
      typeof entry.value !== 'string'
    ) {
      throw new KafkaTopicSettingsValidationError(
        `El topic "${name}" contiene una entrada de configuración inválida.`,
      );
    }
    if (names.has(entry.name)) {
      throw new KafkaTopicSettingsValidationError(
        `El topic "${name}" repite la configuración "${entry.name}".`,
      );
    }
    names.add(entry.name);
  }
}

export function resolveKafkaTopicSettings(
  settings: KafkaTopicSettings,
): Required<KafkaTopicSettings> {
  validateKafkaTopicSettings(settings);
  return {
    name: settings.name.trim(),
    partitions: settings.partitions,
    replicationFactor: settings.replicationFactor,
    configEntries: (settings.configEntries ?? []).map((entry) => ({
      name: entry.name.trim(),
      value: entry.value,
    })),
    waitForLeaders: settings.waitForLeaders ?? true,
    operationTimeoutMs: settings.operationTimeoutMs ?? 10000,
  };
}