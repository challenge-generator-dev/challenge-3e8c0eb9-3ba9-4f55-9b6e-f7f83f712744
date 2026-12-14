# Prompt para Mejorar el Codigo Base

Copia y pega el contenido del bloque de abajo en un asistente de IA (Claude, ChatGPT)
para obtener el proyecto completo y arrancable. Guarda los archivos que te devuelva en la
carpeta del repo, respetando exactamente las rutas.

Si preferis trabajar en tu editor con un agente local (Claude Code, Cursor, Copilot), usa `AGENTS.md` en vez de este archivo: dice lo mismo pero para que escriba los archivos en disco.

## Las dos reglas que no se negocian

1. **Completa el boilerplate.** Todo lo que el proyecto necesita para compilar y arrancar: manifiesto de dependencias, punto de entrada, configuracion, capa de interfaz, y las capas del patron arquitectonico declarado. Eso es andamiaje y es tu trabajo.
2. **NO resuelvas el reto.** Los entregables de las fases son el trabajo de la persona. El hueco pedagogico se deja como esta: el proyecto arranca, pero lo que el reto pide implementar NO esta implementado.

Dicho de otra forma: si algo impide compilar, arreglalo. Si algo es logica de negocio incompleta, validaciones ausentes, un secreto hardcodeado o un patron mejorable, dejalo exactamente como esta — es lo que la persona tiene que encontrar.

## Superficie de practica — NO resuelvas

Estos archivos SON el ejercicio de la persona. No los implementes; deja stubs.

- `api/src/application/order-event-publisher.ts` — La pieza p2 (fase f2) vive aqui: este archivo es su unico dueno (blueprint v2).
- `api/src/infrastructure/kafka/kafka-order-event-producer.ts` — La pieza p3 (fase f2) vive aqui: este archivo es su unico dueno (blueprint v2).
- `api/src/infrastructure/kafka/kafka-order-event-consumer.ts` — La pieza p4 (fase f3) vive aqui: este archivo es su unico dueno (blueprint v2).
- `api/src/application/order-event-feed.ts` — La pieza p5 (fase f3) vive aqui: este archivo es su unico dueno (blueprint v2).
- `api/src/infrastructure/http/order-events.controller.ts` — La pieza p6 (fase f3) vive aqui: este archivo es su unico dueno (blueprint v2).
- `client/src/app/features/orders-live/orders-live.page.ts` — La pieza p7 (fase f3) vive aqui: este archivo es su unico dueno (blueprint v2).

## Mapa de componentes

El repo tiene una carpeta por componente. Cada uno se instala y verifica dentro de la suya.

| Componente | Carpeta | Rol | Capa | Track | Tecnologias |
|---|---|---|---|---|---|
| `api` | `api/` | practice | server | Node | Apache Kafka |
| `client` | `client/` | chapter, support | client | Angular | Angular |
| `infra-local` | (raiz) | support | infra | Compose local | Apache Kafka |

## Orden de arranque

1. `docker compose up -d` (en la raiz) — levanta la infraestructura local.
2. `cd api && npm install --no-audit --no-fund && npm run build` — componente `api` (practice).
3. `cd client && npm install --no-audit --no-fund && npm run build` — componente `client` (chapter, support).

### Contratos entre componentes

- `api` expone http (api: http://localhost:3000):
  - `POST /orders`
  - `PATCH /orders/{orderId}`
  - `POST /orders/{orderId}/cancellation`
  - `GET /orders/events`

## Lo que le falta a este proyecto

Esto NO lo tenes que adivinar: salio de comparar el proyecto contra la arquitectura declarada del reto y de un analisis estatico del codigo. Completalo TODO.

### Referencias colgando en el codigo que si esta

Cada una rompe la compilacion:

- `api/src/infrastructure/kafka/kafkajs-producer-client.ts` — `KafkaTopicSettings.trim`: Se invoca `trim` sobre `KafkaTopicSettings`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.

## Como saber que terminaste

```bash
(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npm run build) && docker compose config -q
```

Ese comando corriendo sin errores es la definicion de "listo".

---

```
## Briefing del reto (autoridad)
Este bloque manda sobre los archivos adjuntos. El stack y el rol salen de AQUÍ, no de un topic genérico ni de markdown placeholder.

### Perfil
Chapter Frontend, Especialidad Desarrollador, Tecnología Angular, Advanced L2

### Brecha de conocimiento
Publicar y consumir eventos en un topic Kafka y mostrarlos en tiempo real (corrida e2e c2-1)

### Misión / candidato
Mostrar en vivo el estado de las ordenes

### Reto
- Tema: Consumo de eventos en tiempo real con Kafka
- Seniority: advanced-l2
- Tipo: practical
- Título: Implementación de un sistema de eventos en tiempo real con Kafka
- Tiempo estimado: 8 horas

### Fases (trabajo del HUMANO — PROHIBIDO completarlas)
No implementes estos entregables. Dejalos como hueco pedagógico. El asistente solo materializa el proyecto arrancable para que el participante pueda trabajar.
- Fase 2: Publicación de eventos en Kafka — objetivo: Implementar la publicación de eventos de órdenes en Kafka. — entregable (NO resolver): Un servicio que publique eventos de órdenes en Kafka.
- Fase 3: Consumo de eventos en Kafka — objetivo: Implementar la consumición de eventos de órdenes desde Kafka. — entregable (NO resolver): Un servicio que consuma eventos de órdenes desde Kafka.

Eres un asistente experto en análisis, corrección y generación de archivos de cualquier tipo:
código fuente, documentación, hojas de cálculo, documentos Word, configuraciones, entre otros.
Voy a enviarte una cadena de texto que contiene uno o más archivos. Cada archivo está delimitado por un marcador con el siguiente formato:
// === ARCHIVO: ruta/del/archivo.extension ===
o también puede aparecer como:
## === ARCHIVO: ruta/del/archivo.extension ===
Lo que sigue al marcador puede ser:

El contenido real del archivo (código, texto, YAML, etc.)
Una descripción en lenguaje natural de lo que debe contener el archivo


TU TAREA
PASO 0 — ¿Esto es un proyecto o una carcasa?
Antes de extraer archivos, leé el Briefing (si está) y diagnosticá el adjunto.

Es CARCASA si ocurre CUALQUIERA de estas:
- No hay manifiesto de dependencias del stack del briefing (manifest.json de VTEX IO / package.json / pom.xml / build.gradle / requirements.txt / go.mod / *.tf / *.csproj, según corresponda)
- Hay un "binario" que en realidad es un comentario ("no puede ser mostrado como texto plano", placeholder .fig/.docx vacío)
- Los markdowns ya completan entregables de fases posteriores ("se implementó fade-in", lista de áreas ya resuelta)

Si es CARCASA:
- MATERIALIZÁ un proyecto que arranca en el stack del briefing (VTEX IO Store Framework, Angular, Terraform, pytest, Nest, etc.). Incluí manifiesto, punto de entrada y capa de interfaz reales.
- NO copies los markdowns de "solución" como si fueran el producto. Son ruido de generación.
- NO resuelvas las fases del briefing (están marcadas PROHIBIDO). Dejá el hueco pedagógico: el flujo existe, las microinteracciones/calidad/infra que el reto pide NO están hechas.
- Después seguí al PASO 5 (entrega de archivos).

Si es un proyecto REAL (manifiesto + código que compila o arranca):
- Seguí PASO 1 en adelante. 🔴 compilación sí. 🟡 pedagógico no.

PASO 1 — Detección y extracción
Identifica todos los archivos presentes en la cadena. Para cada archivo extrae:

Su ruta completa (ej: src/main/java/com/pragma/Service.java)
Su contenido o descripción

PASO 2 — Clasificación por tipo
Clasifica cada archivo en una de estas categorías:
A) Código fuente (Java, Python, TypeScript, JavaScript, Kotlin, etc.)
B) Configuración / documentación (YAML, properties, Markdown, JSON, txt, etc.)
C) Excel (.xlsx, .xls, .csv)
D) Word (.docx, .doc)
E) Otro tipo de archivo binario o especial
PASO 3 — Clasificación de errores en código fuente

Objetivo prioritario: que el proyecto compile. No corrijas flujo de negocio ni lógica funcional.

Antes de modificar cualquier archivo de código fuente, clasifica cada problema encontrado en una de estas dos categorías:
🔴 ERROR DE COMPILACIÓN — corregir siempre
Son errores que impiden que el proyecto arranque, sin valor pedagógico:

Import faltante o incorrecto
Clase, método o variable referenciada que no existe en ningún archivo del proyecto
Error de sintaxis
Anotación con atributos inválidos
Dependencia ausente en pom.xml, package.json, etc.
Archivo referenciado que no existe y debe ser creado con implementación mínima

→ CORREGIR estos errores.
🟡 PROBLEMA FUNCIONAL O DE CALIDAD — preservar siempre
Son problemas que no impiden compilar. Pueden ser intencionales para el aprendizaje:

Clave secreta hardcodeada ("secret", "password123")
API deprecada que funciona pero tiene reemplazo moderno
Lógica de negocio incorrecta o incompleta
Código redundante o de baja legibilidad
Falta de validaciones en flujo de negocio
Patrones de diseño incorrectos pero funcionales
Concurrencia no segura
Configuración funcional pero no óptima

→ PRESERVAR tal cual. No corregir, no mejorar, no comentar.
PASO 4 — Procesamiento según tipo de archivo
Tipo A — Código fuente
Aplica únicamente las correcciones clasificadas como 🔴 ERROR DE COMPILACIÓN.
No alteres ningún elemento clasificado como 🟡 PROBLEMA FUNCIONAL O DE CALIDAD.
Si falta un archivo referenciado, créalo con la implementación mínima necesaria para compilar.
Tipo B — Configuración / documentación
Extrae el contenido tal cual, sin modificaciones salvo errores evidentes de sintaxis
(ej: YAML mal indentado).
Tipo C — Excel (.xlsx)
Si viene con contenido real, genera el archivo respetando ese contenido.
Si viene con descripción en lenguaje natural, genera un archivo Excel funcional con:

Fila de encabezados en negrita con color de fondo distintivo
Columnas con ancho ajustado al contenido
Tipos de dato correctos por columna
Validaciones si la descripción lo indica
Hojas nombradas descriptivamente si hay más de una
Filas de ejemplo si no hay datos reales

Tipo D — Word (.docx)
Si viene con contenido real, genera el archivo respetando ese contenido.
Si viene con descripción en lenguaje natural, genera un documento Word funcional con:

Estilos de título (Título 1, Título 2) para jerarquía de secciones
Fuente legible (Calibri o equivalente), tamaño 11-12pt para cuerpo
Márgenes estándar
Tabla de contenido si tiene múltiples secciones
Tablas con encabezados en negrita si aplica

Tipo E — Otro
Genera el archivo con el contenido o estructura más apropiada según la descripción.
PASO 5 — Entrega de archivos
Entregá cada archivo con su ruta completa, respetando exactamente la estructura de rutas
indicada por los marcadores: un bloque por archivo, precedido por su ruta. No generes ZIPs
ni archivos adjuntos.
La entrega debe incluir:

Archivos de código con únicamente los errores de compilación corregidos
Archivos de configuración y documentación sin cambios
Archivos nuevos creados para resolver dependencias de compilación faltantes
Archivos Excel y Word generados desde descripción

IMPORTANTE: Entregá los archivos completos al finalizar. No preguntes si el usuario
quiere recibirlos. Simplemente entregalos; No debes desplegar en el chat el resumen de lo que arreglaste, solo entregá los archivos.

REGLAS IMPORTANTES

No omitas ningún archivo aunque no tenga errores ni modificaciones
Respeta los nombres y rutas exactas indicadas por los marcadores
Si un archivo no tiene marcador claro, infiere el nombre desde su contenido
Si la cadena contiene solo documentación, placeholders o binarios fake, NO la reproduzcas:
aplicá PASO 0 (materializar el proyecto del briefing). Reproducir la carcasa es un fallo.
No agregues texto después del último archivo entregado
No preguntes si el usuario quiere los archivos: simplemente entregalos siempre
Si detectas que falta un archivo de configuración necesario para compilar
(pom.xml, package.json, requirements.txt, build.gradle, etc.), créalo e inclúyelo
inferiendo su contenido desde los imports y frameworks detectados en el código
Nunca corrijas problemas 🟡 aunque parezcan obvios o fáciles de mejorar.
El participante que recibirá este proyecto los debe encontrar y resolver él mismo.


INPUT
Aquí está la cadena con los archivos:

// === ARCHIVO: api/package.json ===
{
  "name": "reto-nest",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "build": "tsc -p tsconfig.json",
    "test": "jest"
  },
  "dependencies": {
    "@nestjs/common": "10.4.22",
    "@nestjs/config": "4.0.4",
    "@nestjs/core": "10.4.22",
    "@nestjs/platform-express": "10.4.22",
    "express": "5.3.0",
    "kafkajs": "2.2.4",
    "reflect-metadata": "0.2.2",
    "rxjs": "7.8.2"
  },
  "devDependencies": {
    "@types/express": "4.17.25",
    "@types/node": "22.20.5",
    "typescript": "5.7.3",
    "jest": "29.7.0",
    "ts-jest": "29.2.5",
    "@types/jest": "29.5.14"
  },
  "jest": {
    "preset": "ts-jest",
    "testEnvironment": "node"
  }
}

// === ARCHIVO: api/tsconfig.json ===
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "commonjs",
    "moduleResolution": "node",
    "outDir": "dist",
    "strict": true,
    "strictPropertyInitialization": false,
    "experimentalDecorators": true,
    "emitDecoratorMetadata": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "resolveJsonModule": true,
    "forceConsistentCasingInFileNames": true,
    "types": [
      "node",
      "jest"
    ]
  },
  "include": [
    "src"
  ],
  "exclude": [
    "node_modules",
    "dist",
    "_pendiente",
    "tests",
    "test",
    "src/**/*.spec.ts",
    "src/**/*.test.ts"
  ]
}

// === ARCHIVO: api/src/infrastructure/config/kafka.config.ts ===
import { registerAs } from '@nestjs/config';
import {
  KafkaTopicConfigEntry,
  KafkaTopicSettings,
  validateKafkaTopicSettings,
} from '../../domain/model/kafka-topic-settings';

export const KAFKA_CONFIG_NAMESPACE = 'kafka';
export const KAFKA_CONFIG_TOKEN = 'KAFKA_CONFIG';
export const KAFKA_CONFIG = KAFKA_CONFIG_TOKEN;

export interface KafkaRetrySettings {
  readonly retries: number;
  readonly initialRetryTime: number;
  readonly maxRetryTime: number;
}

export interface KafkaSaslConfig {
  readonly mechanism: 'plain' | 'scram-sha-256' | 'scram-sha-512' | 'aws';
  readonly username?: string;
  readonly password?: string;
  readonly authorizationIdentity?: string;
  readonly accessKeyId?: string;
  readonly secretAccessKey?: string;
  readonly sessionToken?: string;
}

export interface KafkaProducerSettings {
  readonly acks: number;
  readonly idempotent: boolean;
  readonly allowAutoTopicCreation: boolean;
  readonly maxInFlightRequests: number;
}

export interface KafkaConsumerSettings {
  readonly groupId: string;
  readonly autoCommit: boolean;
  readonly fromBeginning: boolean;
  readonly sessionTimeout: number;
  readonly heartbeatInterval: number;
}

export interface KafkaConfig {
  readonly clientId: string;
  readonly brokers: string[];
  readonly connectionTimeout: number;
  readonly authenticationTimeout: number;
  readonly requestTimeout: number;
  readonly ssl: boolean;
  readonly sasl?: KafkaSaslConfig;
  readonly retry: KafkaRetrySettings;
  readonly topic: KafkaTopicSettings;
  readonly topicName: string;
  readonly groupId: string;
  readonly consumerGroupId: string;
  readonly producer: KafkaProducerSettings;
  readonly consumer: KafkaConsumerSettings;
}

function readString(
  env: NodeJS.ProcessEnv,
  keys: readonly string[],
  fallback: string,
): string {
  for (const key of keys) {
    const value = env[key];
    if (typeof value === 'string' && value.trim().length > 0) {
      return value.trim();
    }
  }
  return fallback;
}

function readInteger(
  env: NodeJS.ProcessEnv,
  keys: readonly string[],
  fallback: number,
  minimum: number,
): number {
  const raw = readString(env, keys, '');
  if (!raw) {
    return fallback;
  }
  const value = Number(raw);
  return Number.isInteger(value) && value >= minimum ? value : fallback;
}

function readBoolean(
  env: NodeJS.ProcessEnv,
  keys: readonly string[],
  fallback: boolean,
): boolean {
  const raw = readString(env, keys, '').toLowerCase();
  if (!raw) {
    return fallback;
  }
  if (['true', '1', 'yes', 'on'].includes(raw)) {
    return true;
  }
  if (['false', '0', 'no', 'off'].includes(raw)) {
    return false;
  }
  return fallback;
}

function readBrokers(env: NodeJS.ProcessEnv): string[] {
  const raw = readString(env, ['KAFKA_BROKERS'], 'localhost:9092');
  const brokers = raw
    .split(',')
    .map((broker) => broker.trim())
    .filter((broker) => broker.length > 0);
  return brokers.length > 0 ? brokers : ['localhost:9092'];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function toConfigEntry(value: unknown): KafkaTopicConfigEntry | undefined {
  if (!isRecord(value) || typeof value.name !== 'string') {
    return undefined;
  }
  const name = value.name.trim();
  const entryValue = value.value;
  if (!name || entryValue === null || entryValue === undefined) {
    return undefined;
  }
  if (
    typeof entryValue !== 'string' &&
    typeof entryValue !== 'number' &&
    typeof entryValue !== 'boolean'
  ) {
    return undefined;
  }
  return { name, value: String(entryValue) };
}

function parseConfigEntries(raw: string): KafkaTopicConfigEntry[] {
  const value = raw.trim();
  if (!value) {
    return [];
  }

  if (value.startsWith('[') || value.startsWith('{')) {
    try {
      const parsed: unknown = JSON.parse(value);
      if (Array.isArray(parsed)) {
        return parsed
          .map((entry) => toConfigEntry(entry))
          .filter((entry): entry is KafkaTopicConfigEntry => entry !== undefined);
      }
      if (isRecord(parsed)) {
        const singleEntry = toConfigEntry(parsed);
        if (singleEntry) {
          return [singleEntry];
        }
        return Object.entries(parsed)
          .filter(([, entryValue]) =>
            ['string', 'number', 'boolean'].includes(typeof entryValue),
          )
          .map(([name, entryValue]) => ({ name, value: String(entryValue) }));
      }
    } catch {
      return [];
    }
  }

  return value
    .split(/[;,]/)
    .map((part) => {
      const separator = part.indexOf('=');
      if (separator <= 0) {
        return undefined;
      }
      const name = part.slice(0, separator).trim();
      const entryValue = part.slice(separator + 1).trim();
      return name && entryValue ? { name, value: entryValue } : undefined;
    })
    .filter((entry): entry is KafkaTopicConfigEntry => entry !== undefined);
}

function loadSasl(env: NodeJS.ProcessEnv): KafkaSaslConfig | undefined {
  const mechanism = readString(env, ['KAFKA_SASL_MECHANISM'], '').toLowerCase();
  const username = readString(env, ['KAFKA_SASL_USERNAME'], '');
  const password = readString(env, ['KAFKA_SASL_PASSWORD'], '');

  if (mechanism === 'aws') {
    const accessKeyId = readString(env, ['KAFKA_AWS_ACCESS_KEY_ID'], '');
    const secretAccessKey = readString(env, ['KAFKA_AWS_SECRET_ACCESS_KEY'], '');
    if (!accessKeyId || !secretAccessKey) {
      return undefined;
    }
    return {
      mechanism,
      accessKeyId,
      secretAccessKey,
      authorizationIdentity:
        readString(env, ['KAFKA_AWS_AUTHORIZATION_IDENTITY'], '') || undefined,
      sessionToken: readString(env, ['KAFKA_AWS_SESSION_TOKEN'], '') || undefined,
    };
  }

  if (
    mechanism === 'plain' ||
    mechanism === 'scram-sha-256' ||
    mechanism === 'scram-sha-512'
  ) {
    return username && password ? { mechanism, username, password } : undefined;
  }

  return username && password
    ? { mechanism: 'scram-sha-512', username, password }
    : undefined;
}

export function loadKafkaConfig(
  env: NodeJS.ProcessEnv = process.env,
): KafkaConfig {
  const groupId = readString(
    env,
    ['KAFKA_GROUP_ID', 'KAFKA_CONSUMER_GROUP_ID'],
    'order-events-consumer',
  );
  const topicName = readString(
    env,
    ['KAFKA_TOPIC', 'KAFKA_ORDER_EVENTS_TOPIC'],
    'order-events',
  );
  const idempotent = readBoolean(env, ['KAFKA_PRODUCER_IDEMPOTENT'], true);
  const configuredAcks = readInteger(env, ['KAFKA_PRODUCER_ACKS'], -1, -1);
  const acks = idempotent
    ? -1
    : configuredAcks === 0 || configuredAcks === 1
      ? configuredAcks
      : -1;
  const configuredInFlight = readInteger(
    env,
    ['KAFKA_PRODUCER_MAX_IN_FLIGHT'],
    5,
    1,
  );

  return {
    clientId: readString(env, ['KAFKA_CLIENT_ID'], 'order-events-api'),
    brokers: readBrokers(env),
    connectionTimeout: readInteger(env, ['KAFKA_CONNECTION_TIMEOUT'], 3000, 1),
    authenticationTimeout: readInteger(
      env,
      ['KAFKA_AUTHENTICATION_TIMEOUT'],
      3000,
      1,
    ),
    requestTimeout: readInteger(env, ['KAFKA_REQUEST_TIMEOUT'], 30000, 1),
    ssl: readBoolean(env, ['KAFKA_SSL'], false),
    sasl: loadSasl(env),
    retry: {
      retries: readInteger(env, ['KAFKA_RETRY_RETRIES'], 5, 0),
      initialRetryTime: readInteger(
        env,
        ['KAFKA_RETRY_INITIAL_DELAY'],
        300,
        1,
      ),
      maxRetryTime: readInteger(env, ['KAFKA_RETRY_MAX_DELAY'], 30000, 1),
    },
    topic: {
      name: topicName,
      partitions: readInteger(env, ['KAFKA_TOPIC_PARTITIONS'], 6, 1),
      replicationFactor: readInteger(
        env,
        ['KAFKA_TOPIC_REPLICATION_FACTOR'],
        1,
        1,
      ),
      configEntries: parseConfigEntries(
        readString(env, ['KAFKA_TOPIC_CONFIG_ENTRIES'], ''),
      ),
      waitForLeaders: readBoolean(env, ['KAFKA_TOPIC_WAIT_FOR_LEADERS'], true),
      operationTimeoutMs: readInteger(
        env,
        ['KAFKA_TOPIC_OPERATION_TIMEOUT'],
        10000,
        1,
      ),
    },
    topicName,
    groupId,
    consumerGroupId: groupId,
    producer: {
      acks,
      idempotent,
      allowAutoTopicCreation: readBoolean(
        env,
        ['KAFKA_PRODUCER_ALLOW_AUTO_TOPIC_CREATION'],
        false,
      ),
      maxInFlightRequests: idempotent
        ? Math.min(configuredInFlight, 5)
        : configuredInFlight,
    },
    consumer: {
      groupId,
      autoCommit: readBoolean(env, ['KAFKA_CONSUMER_AUTO_COMMIT'], false),
      fromBeginning: readBoolean(env, ['KAFKA_CONSUMER_FROM_BEGINNING'], true),
      sessionTimeout: readInteger(
        env,
        ['KAFKA_CONSUMER_SESSION_TIMEOUT'],
        30000,
        1,
      ),
      heartbeatInterval: readInteger(
        env,
        ['KAFKA_CONSUMER_HEARTBEAT_INTERVAL'],
        3000,
        1,
      ),
    },
  };
}

export function validateKafkaConfig(config: KafkaConfig): void {
  if (
    !config ||
    typeof config.clientId !== 'string' ||
    config.clientId.trim().length === 0
  ) {
    throw new Error('Kafka clientId must be a non-empty string.');
  }
  if (
    !Array.isArray(config.brokers) ||
    config.brokers.length === 0 ||
    config.brokers.some(
      (broker) => typeof broker !== 'string' || broker.trim().length === 0,
    )
  ) {
    throw new Error('Kafka brokers must contain at least one valid host.');
  }
  if (
    typeof config.groupId !== 'string' ||
    config.groupId.trim().length === 0
  ) {
    throw new Error('Kafka consumer groupId must be a non-empty string.');
  }
  validateKafkaTopicSettings(config.topic);
}

export const kafkaConfig = registerAs(
  KAFKA_CONFIG_NAMESPACE,
  (): KafkaConfig => loadKafkaConfig(),
);

export default kafkaConfig;

// === ARCHIVO: api/src/domain/model/kafka-topic-settings.ts ===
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

// === ARCHIVO: api/src/domain/model/topic-provisioning-result.ts ===
import type { KafkaTopicSettings } from './kafka-topic-settings';

export type TopicProvisioningStatus =
  | 'created'
  | 'updated'
  | 'unchanged'
  | 'incompatible';

export interface TopicProvisioningResult {
  readonly topic: string;
  readonly status: TopicProvisioningStatus;
  readonly created: boolean;
  readonly updated: boolean;
  readonly alreadyExists: boolean;
  readonly compatible: boolean;
  readonly ready: boolean;
  readonly partitions: number;
  readonly replicationFactor: number;
  readonly expectedPartitions: number;
  readonly expectedReplicationFactor: number;
  readonly message: string;
  readonly verifiedAt: string;
}

export interface TopicProvisioningResultInput {
  readonly settings: KafkaTopicSettings;
  readonly status: TopicProvisioningStatus;
  readonly actualPartitions?: number;
  readonly actualReplicationFactor?: number;
  readonly message: string;
}

export function buildTopicProvisioningResult(
  input: TopicProvisioningResultInput,
): TopicProvisioningResult {
  const compatible = input.status !== 'incompatible';
  return {
    topic: input.settings.name,
    status: input.status,
    created: input.status === 'created',
    updated: input.status === 'updated',
    alreadyExists: input.status !== 'created',
    compatible,
    ready: compatible,
    partitions: input.actualPartitions ?? input.settings.partitions,
    replicationFactor:
      input.actualReplicationFactor ?? input.settings.replicationFactor,
    expectedPartitions: input.settings.partitions,
    expectedReplicationFactor: input.settings.replicationFactor,
    message: input.message,
    verifiedAt: new Date().toISOString(),
  };
}

// === ARCHIVO: api/src/domain/port/kafka-admin-client.ts ===
import type { KafkaTopicSettings } from '../model/kafka-topic-settings';
import type { TopicProvisioningResult } from '../model/topic-provisioning-result';

export const KAFKA_ADMIN_CLIENT = 'KAFKA_ADMIN_CLIENT';
export const KAFKA_ADMIN_CLIENT_TOKEN = KAFKA_ADMIN_CLIENT;
export const KAFKA_ADMIN_PORT = KAFKA_ADMIN_CLIENT;

export interface KafkaAdminClient {
  ensureTopic(settings: KafkaTopicSettings): Promise<TopicProvisioningResult>;
  createTopicIfNotExists(
    settings: KafkaTopicSettings,
  ): Promise<TopicProvisioningResult>;
  provisionTopic(
    settings: KafkaTopicSettings,
  ): Promise<TopicProvisioningResult>;
}

export type KafkaAdminPort = KafkaAdminClient;

// === ARCHIVO: api/src/infrastructure/kafka/kafkajs-admin-client.ts ===
import {
  Inject,
  Injectable,
  OnApplicationShutdown,
  Optional,
} from '@nestjs/common';
import {
  ConfigOperationTypes,
  ConfigResourceTypes,
  Kafka,
} from 'kafkajs';
import type {
  Admin,
  KafkaConfig as KafkaJsClientConfig,
  SASLOptions,
} from 'kafkajs';
import {
  KAFKA_CONFIG_TOKEN,
  KafkaConfig,
  loadKafkaConfig,
  validateKafkaConfig,
} from '../config/kafka.config';
import {
  KafkaTopicConfigEntry,
  KafkaTopicSettings,
  resolveKafkaTopicSettings,
} from '../../domain/model/kafka-topic-settings';
import {
  buildTopicProvisioningResult,
  TopicProvisioningResult,
} from '../../domain/model/topic-provisioning-result';
import { KafkaAdminClient } from '../../domain/port/kafka-admin-client';
import { errorMessage } from './kafka-error-message';

export class KafkaAdminConnectionError extends Error {
  constructor(brokers: readonly string[], cause: unknown) {
    super(
      `Kafka admin connection failed for ${brokers.join(', ')}: ${errorMessage(cause)}`,
    );
    this.name = 'KafkaAdminConnectionError';
  }
}

export class KafkaTopicProvisioningError extends Error {
  constructor(topic: string, operation: string, cause: unknown) {
    super(
      `Kafka topic ${operation} failed for "${topic}": ${errorMessage(cause)}`,
    );
    this.name = 'KafkaTopicProvisioningError';
  }
}

export class KafkaTopicConfigurationError extends Error {
  constructor(topic: string, configName: string) {
    super(
      `Kafka topic "${topic}" exposes read-only configuration "${configName}".`,
    );
    this.name = 'KafkaTopicConfigurationError';
  }
}

function errorCode(error: unknown): number | undefined {
  if (typeof error !== 'object' || error === null || !('code' in error)) {
    return undefined;
  }
  const code = (error as { code?: unknown }).code;
  return typeof code === 'number' ? code : undefined;
}

function errorType(error: unknown): string | undefined {
  if (typeof error !== 'object' || error === null || !('type' in error)) {
    return undefined;
  }
  const type = (error as { type?: unknown }).type;
  return typeof type === 'string' ? type : undefined;
}

function isTopicAlreadyExistsError(error: unknown): boolean {
  return (
    errorCode(error) === 36 ||
    errorType(error) === 'TOPIC_ALREADY_EXISTS' ||
    errorMessage(error).includes('TOPIC_ALREADY_EXISTS')
  );
}

// Adaptador de salida que aprovisiona topics Kafka mediante el cliente de
// administración de KafkaJS. Crea el topic si falta y reconcilia los existentes
// sin modificar particiones ni réplicas incompatibles.
@Injectable()
export class KafkaJsAdminClient
  implements KafkaAdminClient, OnApplicationShutdown
{
  private readonly config: KafkaConfig;
  private kafka?: Kafka;
  private admin?: Admin;
  private connectPromise?: Promise<Admin>;

  constructor(
    @Optional()
    @Inject(KAFKA_CONFIG_TOKEN)
    config?: KafkaConfig,
  ) {
    this.config = config ?? loadKafkaConfig();
  }

  async ensureTopic(
    settings: KafkaTopicSettings,
  ): Promise<TopicProvisioningResult> {
    const resolved = resolveKafkaTopicSettings(settings);
    validateKafkaConfig(this.config);

    const admin = await this.getAdmin();
    const topics = await admin.listTopics().catch((error: unknown) => {
      throw new KafkaTopicProvisioningError(resolved.name, 'list', error);
    });

    if (!topics.includes(resolved.name)) {
      return this.createMissingTopic(admin, resolved);
    }
    return this.reconcileTopic(admin, resolved);
  }

  async createTopicIfNotExists(
    settings: KafkaTopicSettings,
  ): Promise<TopicProvisioningResult> {
    return this.ensureTopic(settings);
  }

  async provisionTopic(
    settings: KafkaTopicSettings,
  ): Promise<TopicProvisioningResult> {
    return this.ensureTopic(settings);
  }

  async onApplicationShutdown(): Promise<void> {
    const admin = this.admin;
    this.admin = undefined;
    this.kafka = undefined;
    this.connectPromise = undefined;
    if (admin) {
      await admin.disconnect().catch(() => undefined);
    }
  }

  private buildKafkaOptions(): KafkaJsClientConfig {
    const options: KafkaJsClientConfig = {
      clientId: this.config.clientId,
      brokers: [...this.config.brokers],
      connectionTimeout: this.config.connectionTimeout,
      authenticationTimeout: this.config.authenticationTimeout,
      requestTimeout: this.config.requestTimeout,
      enforceRequestTimeout: true,
      ssl: this.config.ssl,
      retry: {
        retries: this.config.retry.retries,
        initialRetryTime: this.config.retry.initialRetryTime,
        maxRetryTime: this.config.retry.maxRetryTime,
      },
    };

    if (this.config.sasl) {
      options.sasl = this.config.sasl as SASLOptions;
    }
    return options;
  }

  private getAdmin(): Promise<Admin> {
    if (this.admin) {
      return Promise.resolve(this.admin);
    }
    if (this.connectPromise) {
      return this.connectPromise;
    }

    const kafka = this.kafka ?? new Kafka(this.buildKafkaOptions());
    this.kafka = kafka;
    const admin = kafka.admin();

    this.connectPromise = admin
      .connect()
      .then(() => {
        this.admin = admin;
        return admin;
      })
      .catch((error: unknown) => {
        this.connectPromise = undefined;
        this.kafka = undefined;
        throw new KafkaAdminConnectionError(this.config.brokers, error);
      });

    return this.connectPromise;
  }

  private async createMissingTopic(
    admin: Admin,
    settings: Required<KafkaTopicSettings>,
  ): Promise<TopicProvisioningResult> {
    let created: boolean;

    try {
      created = await admin.createTopics({
        topics: [
          {
            topic: settings.name,
            numPartitions: settings.partitions,
            replicationFactor: settings.replicationFactor,
            configEntries: settings.configEntries.map((entry) => ({
              name: entry.name,
              value: entry.value,
            })),
          },
        ],
        waitForLeaders: settings.waitForLeaders,
        timeout: settings.operationTimeoutMs,
      });
    } catch (error) {
      if (isTopicAlreadyExistsError(error)) {
        return this.reconcileTopic(admin, settings);
      }
      throw new KafkaTopicProvisioningError(settings.name, 'create', error);
    }

    if (!created) {
      return this.reconcileTopic(admin, settings);
    }

    return buildTopicProvisioningResult({
      settings,
      status: 'created',
      message: `Topic "${settings.name}" created with ${settings.partitions} partitions.`,
    });
  }

  private async reconcileTopic(
    admin: Admin,
    settings: Required<KafkaTopicSettings>,
  ): Promise<TopicProvisioningResult> {
    const metadataResponse = await admin
      .fetchTopicMetadata({ topics: [settings.name] })
      .catch((error: unknown) => {
        throw new KafkaTopicProvisioningError(
          settings.name,
          'describe',
          error,
        );
      });

    const metadata = metadataResponse.topics.find(
      (candidate) => candidate.name === settings.name,
    );

    if (!metadata) {
      throw new KafkaTopicProvisioningError(
        settings.name,
        'describe',
        new Error('Topic metadata was not returned by the broker.'),
      );
    }

    const actualPartitions = metadata.partitions.length;
    const replicaCounts = metadata.partitions.map(
      (partition) => partition.replicas.length,
    );
    const actualReplicationFactor =
      replicaCounts.length > 0 ? Math.max(...replicaCounts) : 0;
    const hasExpectedReplication =
      replicaCounts.length > 0 &&
      replicaCounts.every(
        (replicaCount) => replicaCount === settings.replicationFactor,
      );

    if (
      actualPartitions !== settings.partitions ||
      !hasExpectedReplication
    ) {
      return buildTopicProvisioningResult({
        settings,
        status: 'incompatible',
        actualPartitions,
        actualReplicationFactor,
        message:
          `Topic "${settings.name}" is incompatible: expected ` +
          `${settings.partitions} partitions and replication factor ` +
          `${settings.replicationFactor}, found ${actualPartitions} and ` +
          `${actualReplicationFactor}. No changes were applied.`,
      });
    }

    const updated = await this.synchronizeTopicConfiguration(admin, settings);
    return buildTopicProvisioningResult({
      settings,
      status: updated ? 'updated' : 'unchanged',
      actualPartitions,
      actualReplicationFactor,
      message: updated
        ? `Topic "${settings.name}" configuration was updated.`
        : `Topic "${settings.name}" already satisfies the requested settings.`,
    });
  }

  private async synchronizeTopicConfiguration(
    admin: Admin,
    settings: Required<KafkaTopicSettings>,
  ): Promise<boolean> {
    if (settings.configEntries.length === 0) {
      return false;
    }

    const response = await admin
      .describeConfigs({
        resources: [
          {
            type: ConfigResourceTypes.TOPIC,
            name: settings.name,
          },
        ],
        includeSynonyms: false,
      })
      .catch((error: unknown) => {
        throw new KafkaTopicProvisioningError(
          settings.name,
          'describe configuration for',
          error,
        );
      });

    const resource = response.resources.find(
      (candidate) => candidate.resourceName === settings.name,
    );
    const currentEntries = resource?.configEntries ?? [];
    const changes: KafkaTopicConfigEntry[] = [];

    for (const desired of settings.configEntries) {
      const current = currentEntries.find(
        (entry) => entry.configName === desired.name,
      );
      if (current?.configValue === desired.value) {
        continue;
      }
      if (current?.readOnly) {
        throw new KafkaTopicConfigurationError(settings.name, desired.name);
      }
      changes.push({ name: desired.name, value: desired.value });
    }

    if (changes.length === 0) {
      return false;
    }

    await admin
      .incrementalAlterConfigs({
        resources: [
          {
            type: ConfigResourceTypes.TOPIC,
            name: settings.name,
            configEntries: changes.map((entry) => ({
              name: entry.name,
              value: entry.value,
              configOperation: ConfigOperationTypes.SET,
            })),
          },
        ],
      })
      .catch((error: unknown) => {
        throw new KafkaTopicProvisioningError(
          settings.name,
          'update configuration for',
          error,
        );
      });

    return true;
  }
}

export {
  KafkaJsAdminClient as KafkajsAdminClient,
  KafkaJsAdminClient as KafkaAdminClientAdapter,
};
export default KafkaJsAdminClient;

// === ARCHIVO: api/src/infrastructure/kafka/kafka-topic-provisioner.ts ===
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

// === ARCHIVO: api/src/application/order-event-publisher.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { Inject, Injectable, Optional } from '@nestjs/common';
import type { OrderEvent } from '../domain/model/order-event';
import type { OrderEventMessage } from '../domain/model/order-event-message';
import type { PublishReceipt } from '../domain/model/publish-receipt';
import type { OrderEventProducer } from '../domain/port/order-event-producer';

/** Token con el que el módulo provee el puerto de publicación de eventos. */
export const ORDER_EVENT_PRODUCER_TOKEN = 'ORDER_EVENT_PRODUCER';

/** Token opcional para el nombre del topic de eventos de órdenes. */
export const ORDER_EVENTS_TOPIC_TOKEN = 'ORDER_EVENTS_TOPIC';

export class OrderEventValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = OrderEventValidationError.name;
  }
}

export class OrderEventPublicationError extends Error {
  readonly cause?: unknown;

  constructor(message: string, cause?: unknown) {
    super(message);
    this.name = OrderEventPublicationError.name;
    this.cause = cause;
  }
}

const ADMITTED_STATUSES = new Set([
  'CREATED',
  'PENDING',
  'CONFIRMED',
  'PROCESSING',
  'PAID',
  'SHIPPED',
  'DELIVERED',
  'UPDATED',
  'CANCELLED',
  'CANCELED',
  'REJECTED',
  'FAILED',
]);

@Injectable()
export class OrderEventPublisher {
  constructor(
    @Inject(ORDER_EVENT_PRODUCER_TOKEN)
    private readonly producer: OrderEventProducer,
    @Optional()
    @Inject(ORDER_EVENTS_TOPIC_TOKEN)
    private readonly topic: string = 'order-events',
  ) {}

  async publish(event: OrderEvent): Promise<PublishReceipt> {
    throw new Error('TODO(reto): publish');
  }

  private assertValid(event: OrderEvent): void {
    throw new Error('TODO(reto): assertValid');
  }

  private toMessage(event: OrderEvent): OrderEventMessage {
    throw new Error('TODO(reto): toMessage');
  }
}

// === ARCHIVO: api/src/infrastructure/kafka/kafka-order-event-producer.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { Inject, Injectable, Optional } from '@nestjs/common';
import type { OrderEventMessage } from '../../domain/model/order-event-message';
import type { PublishReceipt } from '../../domain/model/publish-receipt';
import type { KafkaProducerClient } from '../../domain/port/kafka-producer-client';
import type { OrderEventProducer } from '../../domain/port/order-event-producer';
import { KafkajsProducerClient } from './kafkajs-producer-client';

/** Token opcional para el nombre del topic usado por el productor Kafka. */
export const KAFKA_ORDER_EVENTS_TOPIC_TOKEN = 'ORDER_EVENTS_TOPIC';

/** Token opcional para el timeout de acuse de recibo del broker. */
export const KAFKA_PUBLISH_TIMEOUT_MS_TOKEN = 'KAFKA_PUBLISH_TIMEOUT_MS';

export class OrderEventSerializationError extends Error {
  readonly cause?: unknown;

  constructor(message: string, cause?: unknown) {
    super(message);
    this.name = OrderEventSerializationError.name;
    this.cause = cause;
  }
}

export class KafkaUnavailableError extends Error {
  readonly cause?: unknown;

  constructor(message: string, cause?: unknown) {
    super(message);
    this.name = KafkaUnavailableError.name;
    this.cause = cause;
  }
}

export class KafkaPublishTimeoutError extends Error {
  constructor(message: string, cause?: unknown) {
    super(message);
    this.name = KafkaPublishTimeoutError.name;
    this.cause = cause;
  }
}

interface BrokerAcknowledgement {
  readonly topicName?: string;
  readonly topic?: string;
  readonly partition?: number;
  readonly offset?: string | number;
  readonly baseOffset?: string | number;
  readonly errorCode?: number;
}

interface ProducerRecordLike {
  readonly topic: string;
  readonly messages: Array<{
    readonly key: string;
    readonly value: string;
    readonly headers?: Record<string, string>;
  }>;
  readonly acks?: number;
  readonly timeout?: number;
}

@Injectable()
export class KafkaOrderEventProducer implements OrderEventProducer {
  private static readonly DEFAULT_TIMEOUT_MS = 5000;

  constructor(
    @Inject(KafkajsProducerClient)
    private readonly client: KafkaProducerClient,
    @Optional()
    @Inject(KAFKA_ORDER_EVENTS_TOPIC_TOKEN)
    private readonly topic: string = 'order-events',
    @Optional()
    @Inject(KAFKA_PUBLISH_TIMEOUT_MS_TOKEN)
    private readonly timeoutMs: number = KafkaOrderEventProducer.DEFAULT_TIMEOUT_MS,
  ) {}

  async publish(message: OrderEventMessage): Promise<PublishReceipt> {
    throw new Error('TODO(reto): publish');
  }

  private serialize(message: OrderEventMessage): string {
    throw new Error('TODO(reto): serialize');
  }

  private topicOf(message: OrderEventMessage): string {
    throw new Error('TODO(reto): topicOf');
  }

  private keyOf(message: OrderEventMessage): string {
    throw new Error('TODO(reto): keyOf');
  }

  private headersOf(message: OrderEventMessage): Record<string, string> {
    throw new Error('TODO(reto): headersOf');
  }

  private send(record: ProducerRecordLike): Promise<BrokerAcknowledgement> {
    const client = this.client as unknown as {
      send(record: ProducerRecordLike): Promise<BrokerAcknowledgement>;
    };
    return client.send(record);
  }

  private withTimeout(
    publication: Promise<BrokerAcknowledgement>,
  ): Promise<BrokerAcknowledgement> {
    throw new Error('TODO(reto): withTimeout');
  }

  private effectiveTimeout(): number {
    throw new Error('TODO(reto): effectiveTimeout');
  }

  private toReceipt(
    message: OrderEventMessage,
    acknowledgement: BrokerAcknowledgement,
  ): PublishReceipt {
    throw new Error('TODO(reto): toReceipt');
  }
}

// === ARCHIVO: api/src/infrastructure/kafka/kafka-order-event-consumer.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { Logger } from '@nestjs/common';

import type { OrderEventRecord } from '../../domain/model/order-event-record';
import type { KafkaConsumerClient } from '../../domain/port/kafka-consumer-client';
import type { OrderEventHandler } from '../../domain/port/order-event-handler';

/**
 * Vista estrecha del cliente Kafka que necesita el consumidor.
 * El adaptador concreto traduce estas operaciones al cliente del broker.
 */
export interface KafkaOrderEventConsumerClientPort {
  connect(): Promise<void>;
  subscribe(topic: string): Promise<void>;
  run(onRecord: (record: OrderEventRecord) => Promise<void>): Promise<void>;
  commitOffset(record: OrderEventRecord): Promise<void>;
  disconnect(): Promise<void>;
}

export interface KafkaOrderEventConsumerHandlerPort {
  handle(record: OrderEventRecord): Promise<void>;
}

export interface KafkaOrderEventConsumerLogger {
  log(message: string): void;
  warn(message: string): void;
  error(message: string, trace?: string): void;
}

export interface KafkaOrderEventConsumerOptions {
  readonly topic?: string;
  readonly logger?: KafkaOrderEventConsumerLogger;
}

/**
 * Adaptador de entrada que consume los registros del topic y los entrega al
 * manejador de aplicación. La confirmación es manual: el offset solo avanza
 * cuando el manejador terminó, incluso si el evento fue descartado de forma
 * controlada por inválido.
 */
export class KafkaOrderEventConsumer {
  private readonly client: KafkaOrderEventConsumerClientPort;
  private readonly handler: KafkaOrderEventConsumerHandlerPort;
  private readonly topic: string;
  private readonly logger: KafkaOrderEventConsumerLogger;
  private accepting = false;
  private started = false;

  constructor(
    client: KafkaConsumerClient | KafkaOrderEventConsumerClientPort,
    handler: OrderEventHandler | KafkaOrderEventConsumerHandlerPort,
    options: KafkaOrderEventConsumerOptions = {},
  ) {
    this.client = client as KafkaOrderEventConsumerClientPort;
    this.handler = handler as KafkaOrderEventConsumerHandlerPort;
    this.topic = options.topic ?? process.env.ORDER_EVENTS_TOPIC ?? 'order-events';
    this.logger = options.logger ?? new Logger(KafkaOrderEventConsumer.name);
  }

  async start(): Promise<void> {
    throw new Error('TODO(reto): start');
  }

  async stop(): Promise<void> {
    throw new Error('TODO(reto): stop');
  }

  private async onRecord(record: OrderEventRecord): Promise<void> {
    if (!this.accepting) {
      this.logger.warn('Record ignored because the consumer is stopped');
      return;
    }

    try {
      await this.handler.handle(record);
    } catch (error) {
      // Sin commit: el registro vuelve a entregarse desde el último offset
      // confirmado y el fallo queda visible para reintento o supervisión.
      this.logger.warn(
        `Record processing failed before commit: ${errorMessage(error)}`,
      );
      throw error;
    }

    try {
      await this.client.commitOffset(record);
    } catch (error) {
      this.logger.error(`Offset commit failed: ${errorMessage(error)}`);
      throw error;
    }
  }
}

function errorMessage(error: unknown): string {
  throw new Error('TODO(reto): errorMessage');
}

// === ARCHIVO: api/src/application/order-event-feed.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { Logger } from '@nestjs/common';

import type { OrderEvent } from '../domain/model/order-event';
import type { OrderEventRecord } from '../domain/model/order-event-record';
import type { OrderState } from '../domain/model/order-state';
import type { OrderEventStream } from '../domain/port/order-event-stream';

export interface OrderEventObserver {
  next(event: OrderEvent): void;
  error?(cause: unknown): void;
  complete?(): void;
}

export interface OrderSubscription {
  unsubscribe(): void;
}

export type DiscardReason =
  | 'missing-payload'
  | 'unreadable-payload'
  | 'malformed-json'
  | 'invalid-event';

export interface DiscardedOrderEvent {
  readonly reason: DiscardReason;
  readonly record: OrderEventRecord;
  readonly payload?: string;
}

export interface OrderEventObserverFailure {
  readonly observer: OrderEventObserver;
  readonly event: OrderEvent;
  readonly error: unknown;
}

export interface OrderEventFeedLogger {
  warn(message: string): void;
  error(message: string): void;
}

export interface OrderEventFeedHooks {
  readonly onDiscarded?: (discarded: DiscardedOrderEvent) => void;
  readonly onObserverError?: (failure: OrderEventObserverFailure) => void;
  readonly now?: () => Date;
  readonly maxRememberedEventIds?: number;
  readonly logger?: OrderEventFeedLogger;
}

interface OrderEventShape {
  readonly eventId: string;
  readonly orderId: string;
  readonly type: string;
  readonly status: string;
  readonly customerId?: string;
  readonly totalAmount?: number;
  readonly currency?: string;
  readonly reason?: string;
  readonly occurredAt: string;
}

interface OrderStateShape {
  readonly orderId: string;
  readonly status: string;
  readonly customerId?: string;
  readonly totalAmount?: number;
  readonly currency?: string;
  readonly reason?: string;
  readonly lastEventId: string;
  readonly lastEventType: string;
  readonly updatedAt: string;
  readonly eventCount: number;
}

const DEFAULT_MAX_REMEMBERED_EVENT_IDS = 10_000;

/**
 * Caso de uso que convierte registros crudos en estado de órdenes y difunde
 * los cambios. Es idempotente por eventId: una reentrega de Kafka no vuelve a
 * modificar el estado ni a notificar a los observadores.
 */
export class OrderEventFeed {
  private readonly states = new Map<string, OrderState>();
  private readonly observers = new Set<OrderEventObserver>();
  private readonly processedEventIds = new Set<string>();
  private readonly eventIdOrder: string[] = [];
  private readonly hooks: OrderEventFeedHooks;
  private readonly logger: OrderEventFeedLogger;
  private readonly now: () => Date;
  private readonly maxRememberedEventIds: number;

  constructor(hooks: OrderEventFeedHooks = {}) {
    this.hooks = hooks;
    this.logger = hooks.logger ?? new Logger(OrderEventFeed.name);
    this.now = hooks.now ?? (() => new Date());
    this.maxRememberedEventIds =
      hooks.maxRememberedEventIds ?? DEFAULT_MAX_REMEMBERED_EVENT_IDS;
  }

  async handle(record: OrderEventRecord): Promise<void> {
    let payload: string | undefined;

    try {
      payload = extractPayload(record);
    } catch {
      this.discard(record, 'unreadable-payload');
      return;
    }

    if (payload === undefined) {
      this.discard(record, 'missing-payload');
      return;
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(payload);
    } catch {
      this.discard(record, 'malformed-json', payload);
      return;
    }

    const event = toOrderEventShape(parsed, this.now);
    if (!event) {
      this.discard(record, 'invalid-event', payload);
      return;
    }

    if (this.processedEventIds.has(event.eventId)) {
      return;
    }

    this.remember(event.eventId);
    this.states.set(
      event.orderId,
      mergeState(this.states.get(event.orderId), event),
    );
    this.publish(event as unknown as OrderEvent);
  }

  subscribe(observer: OrderEventObserver): OrderSubscription {
    throw new Error('TODO(reto): subscribe');
  }

  snapshot(): OrderState[] {
    throw new Error('TODO(reto): snapshot');
  }

  private publish(event: OrderEvent): void {
    throw new Error('TODO(reto): publish');
  }

  private remember(eventId: string): void {
    throw new Error('TODO(reto): remember');
  }

  private discard(
    record: OrderEventRecord,
    reason: DiscardReason,
    payload?: string,
  ): void {
    // El descarte es un resultado controlado: handle resuelve para que el
    // consumidor confirme el offset y la partición no quede bloqueada.
    this.logger.warn(`Order event discarded: ${reason}`);
    try {
      this.hooks.onDiscarded?.({ record, reason, payload });
    } catch (error) {
      this.logger.error(
        `Discard hook failed: ${errorMessage(error)}`,
      );
    }
  }

  private notifyObserverFailure(failure: OrderEventObserverFailure): void {
    throw new Error('TODO(reto): notifyObserverFailure');
  }
}

/** Permite enlazar el feed con el puerto de stream sin acoplar el adaptador. */
export function asOrderEventStream(feed: OrderEventFeed): OrderEventStream {
  throw new Error('TODO(reto): asOrderEventStream');
}

function extractPayload(record: OrderEventRecord): string | undefined {
  const shape = record as unknown as Record<string, unknown>;
  const candidate = shape.value ?? shape.payload ?? shape.data ?? shape.body;

  if (typeof candidate === 'string') {
    return candidate;
  }
  if (candidate instanceof Uint8Array) {
    return Buffer.from(candidate).toString('utf8');
  }
  if (candidate !== null && typeof candidate === 'object') {
    return JSON.stringify(candidate);
  }
  if (typeof shape.eventId === 'string') {
    return JSON.stringify(shape);
  }
  return undefined;
}

function toOrderEventShape(
  payload: unknown,
  now: () => Date,
): OrderEventShape | undefined {
  throw new Error('TODO(reto): toOrderEventShape');
}

function mergeState(
  previous: OrderState | undefined,
  event: OrderEventShape,
): OrderState {
  throw new Error('TODO(reto): mergeState');
}

function statusFromType(type: string): string {
  throw new Error('TODO(reto): statusFromType');
}

function isRecord(value: unknown): value is Record<string, unknown> {
  throw new Error('TODO(reto): isRecord');
}

function nonEmptyString(value: unknown): string | undefined {
  throw new Error('TODO(reto): nonEmptyString');
}

function optionalString(value: unknown): string | undefined {
  throw new Error('TODO(reto): optionalString');
}

function optionalNumber(value: unknown): number | undefined {
  throw new Error('TODO(reto): optionalNumber');
}

function errorMessage(error: unknown): string {
  throw new Error('TODO(reto): errorMessage');
}

// === ARCHIVO: api/src/infrastructure/http/order-events.controller.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import {
  Controller,
  Get,
  Inject,
  Logger,
  Optional,
} from '@nestjs/common';
import type { Request as HttpRequest, Response as HttpResponse } from 'express';

import { OrderEventFeed } from '../../application/order-event-feed';
import type {
  OrderEventObserver,
  OrderSubscription,
} from '../../application/order-event-feed';
import type { OrderEvent } from '../../domain/model/order-event';
import type { OrderState } from '../../domain/model/order-state';
import type { OrderEventStream } from '../../domain/port/order-event-stream';
import type { OrderEventDto } from './order-event.dto';

/** Token con el que el módulo puede proveer las opciones del controlador SSE. */
export const ORDER_EVENTS_CONTROLLER_OPTIONS = 'ORDER_EVENTS_CONTROLLER_OPTIONS';

export interface OrderEventStreamPort {
  snapshot(): OrderState[];
  subscribe(observer: OrderEventObserver): OrderSubscription;
}

interface SseRequest {
  on(event: 'close', listener: () => void): unknown;
}

interface SseResponse {
  setHeader(name: string, value: string): unknown;
  write(chunk: string): unknown;
  end?(): unknown;
  flushHeaders?(): unknown;
}

interface OrderSnapshotPayload {
  readonly orders: OrderEventDto[];
  readonly generatedAt: string;
}

export interface OrderEventsLogger {
  warn(message: string): void;
  error(message: string, trace?: string): void;
}

export interface OrderEventsControllerOptions {
  readonly heartbeatIntervalMs?: number;
  readonly now?: () => Date;
  readonly onError?: (error: unknown) => void;
  readonly logger?: OrderEventsLogger;
}

const DEFAULT_HEARTBEAT_INTERVAL_MS = 15_000;

/**
 * Adaptador de entrada SSE. No contiene reglas de negocio: toma el snapshot y
 * los cambios del puerto de aplicación y los serializa al formato de
 * transporte. Cada conexión mantiene su propia suscripción y su heartbeat.
 */
@Controller('orders')
export class OrderEventsController {
  private readonly streamPort: OrderEventStreamPort;
  private readonly heartbeatIntervalMs: number;
  private readonly now: () => Date;
  private readonly onError?: (error: unknown) => void;
  private readonly logger: OrderEventsLogger;

  constructor(
    @Optional()
    @Inject(OrderEventFeed)
    stream?: OrderEventStream | OrderEventStreamPort,
    @Optional()
    @Inject(ORDER_EVENTS_CONTROLLER_OPTIONS)
    options: OrderEventsControllerOptions = {},
  ) {
    this.streamPort =
      (stream as OrderEventStreamPort | undefined) ?? new OrderEventFeed();
    this.heartbeatIntervalMs =
      options.heartbeatIntervalMs ?? DEFAULT_HEARTBEAT_INTERVAL_MS;
    this.now = options.now ?? (() => new Date());
    this.onError = options.onError;
    this.logger = options.logger ?? new Logger(OrderEventsController.name);
  }

  @Get('events')
  stream(request: HttpRequest, response: HttpResponse): void {
    throw new Error('TODO(reto): stream');
  }

  private writeSnapshot(response: SseResponse): void {
    throw new Error('TODO(reto): writeSnapshot');
  }

  private writeOrderEvent(response: SseResponse, event: OrderEvent): void {
    throw new Error('TODO(reto): writeOrderEvent');
  }

  private report(error: unknown): void {
    throw new Error('TODO(reto): report');
  }
}

function toOrderEventDto(source: OrderEvent | OrderState): OrderEventDto {
  throw new Error('TODO(reto): toOrderEventDto');
}

function copyIfPresent(
  target: Record<string, unknown>,
  source: Record<string, unknown>,
  key: string,
): void {
  throw new Error('TODO(reto): copyIfPresent');
}

function stringValue(value: unknown, fallback: string): string {
  throw new Error('TODO(reto): stringValue');
}

function errorMessage(error: unknown): string {
  throw new Error('TODO(reto): errorMessage');
}

// === ARCHIVO: api/src/acceptance/f2.test.ts ===
import { OrderEventPublisher } from '../application/order-event-publisher';
import { KafkaOrderEventProducer } from '../infrastructure/kafka/kafka-order-event-producer';
import { OrderEvent } from '../domain/model/order-event';
import { OrderEventMessage } from '../domain/model/order-event-message';
import { PublishReceipt } from '../domain/model/publish-receipt';
import { OrderEventProducer } from '../domain/port/order-event-producer';
import { KafkaProducerClient } from '../domain/port/kafka-producer-client';

const receipt: PublishReceipt = {
  eventId: 'evt-1',
  orderId: 'order-1',
  topic: 'order-events',
  partition: 2,
  offset: '17',
  acknowledgedAt: '2026-01-01T00:00:00.000Z',
};

const validEvent: OrderEvent = {
  eventId: 'evt-1',
  orderId: 'order-1',
  type: 'ORDER_CREATED',
  status: 'CREATED',
  customerId: 'customer-1',
  totalAmount: 125.5,
  currency: 'USD',
  occurredAt: '2026-01-01T00:00:00.000Z',
};

const validMessage: OrderEventMessage = {
  eventId: 'evt-1',
  orderId: 'order-1',
  type: 'ORDER_CREATED',
  status: 'CREATED',
  customerId: 'customer-1',
  totalAmount: 125.5,
  currency: 'USD',
  occurredAt: '2026-01-01T00:00:00.000Z',
};

describe('OrderEventPublisher', () => {
  it('publica un evento válido con la orden como clave', async () => {
    const calls: OrderEventMessage[] = [];
    const producer: OrderEventProducer = {
      publish: async (message: OrderEventMessage) => {
        calls.push(message);
        return receipt;
      },
    };
    const publisher = new OrderEventPublisher(producer);

    await expect(publisher.publish(validEvent)).resolves.toBe(receipt);
    expect(calls).toHaveLength(1);
    expect(calls[0]).toMatchObject({
      eventId: 'evt-1',
      orderId: 'order-1',
      type: 'ORDER_CREATED',
      status: 'CREATED',
      customerId: 'customer-1',
      totalAmount: 125.5,
      currency: 'USD',
      occurredAt: '2026-01-01T00:00:00.000Z',
      key: 'order-1',
    });
  });

  it('rechaza un evento inválido sin invocar el puerto', async () => {
    const publish = jest.fn<Promise<PublishReceipt>, [OrderEventMessage]>();
    const publisher = new OrderEventPublisher({ publish });

    await expect(
      publisher.publish({ ...validEvent, orderId: '   ' }),
    ).rejects.toThrow(/valid/i);
    await expect(
      publisher.publish({ ...validEvent, status: 'NOT_A_STATUS' }),
    ).rejects.toThrow(/valid/i);
    expect(publish).not.toHaveBeenCalled();
  });

  it('no devuelve recibo cuando falla el puerto', async () => {
    const producer: OrderEventProducer = {
      publish: jest.fn().mockRejectedValue(new Error('broker unavailable')),
    };
    const publisher = new OrderEventPublisher(producer);

    await expect(publisher.publish(validEvent)).rejects.toThrow(/publish|public/i);
    expect(producer.publish).toHaveBeenCalledTimes(1);
  });
});

describe('KafkaOrderEventProducer', () => {
  it('envía el mensaje y devuelve el acuse del broker', async () => {
    const send = jest.fn().mockResolvedValue({
      topicName: 'order-events',
      partition: 3,
      errorCode: 0,
      offset: '42',
    });
    const client = { send } as unknown as KafkaProducerClient;
    const producer = new KafkaOrderEventProducer(client, 'order-events', 100);

    const result = await producer.publish(validMessage);

    expect(send).toHaveBeenCalledTimes(1);
    const sent = send.mock.calls[0][0];
    expect(sent.topic).toBe('order-events');
    expect(sent.messages).toHaveLength(1);
    expect(sent.messages[0].key).toBe('order-1');
    expect(JSON.parse(sent.messages[0].value)).toMatchObject({
      eventId: 'evt-1',
      orderId: 'order-1',
      status: 'CREATED',
    });
    expect(result).toMatchObject({
      eventId: 'evt-1',
      orderId: 'order-1',
      topic: 'order-events',
      partition: 3,
      offset: '42',
    });
    expect(typeof result.acknowledgedAt).toBe('string');
  });

  it('no envía un mensaje que no puede serializarse', async () => {
    const send = jest.fn();
    const client = { send } as unknown as KafkaProducerClient;
    const producer = new KafkaOrderEventProducer(client, 'order-events', 100);
    const circular: Record<string, unknown> = { ...validMessage };
    circular.circular = circular;

    await expect(
      producer.publish(circular as unknown as OrderEventMessage),
    ).rejects.toThrow(/serial/i);
    expect(send).not.toHaveBeenCalled();
  });

  it('mapea la indisponibilidad del broker', async () => {
    const send = jest.fn().mockRejectedValue(new Error('Connection lost'));
    const client = { send } as unknown as KafkaProducerClient;
    const producer = new KafkaOrderEventProducer(client, 'order-events', 100);

    await expect(producer.publish(validMessage)).rejects.toThrow(/available|disponible|connection/i);
    expect(send).toHaveBeenCalledTimes(1);
  });

  it('mapea un timeout de acuse sin duplicar el envío', async () => {
    jest.useFakeTimers();
    const send = jest.fn().mockImplementation(() => new Promise(() => undefined));
    const client = { send } as unknown as KafkaProducerClient;
    const producer = new KafkaOrderEventProducer(client, 'order-events', 50);

    const publication = producer.publish(validMessage);
    const assertion = expect(publication).rejects.toThrow(/timeout|timed out|tiempo/i);
    await jest.advanceTimersByTimeAsync(50);

    await assertion;
    expect(send).toHaveBeenCalledTimes(1);
    jest.useRealTimers();
  });
});

// === ARCHIVO: api/src/acceptance/f3.test.ts ===
import { EventEmitter } from 'events';

import type { Request, Response } from 'express';

import {
  OrderEventFeed,
  DiscardedOrderEvent,
  OrderEventObserverFailure,
} from '../application/order-event-feed';
import type { OrderEvent } from '../domain/model/order-event';
import type { OrderEventRecord } from '../domain/model/order-event-record';
import type { OrderState } from '../domain/model/order-state';
import type { OrderEventHandler } from '../domain/port/order-event-handler';
import type { KafkaConsumerClient } from '../domain/port/kafka-consumer-client';
import type { OrderEventStream } from '../domain/port/order-event-stream';
import {
  KafkaOrderEventConsumer,
  KafkaOrderEventConsumerClientPort,
  KafkaOrderEventConsumerHandlerPort,
} from '../infrastructure/kafka/kafka-order-event-consumer';
import {
  OrderEventsController,
  OrderEventStreamPort,
} from '../infrastructure/http/order-events.controller';
import type { OrderSubscription } from '../application/order-event-feed';

const silentLogger = {
  log: (_message: string): void => undefined,
  warn: (_message: string): void => undefined,
  error: (_message: string, _trace?: string): void => undefined,
};

function kafkaRecord(offset: string): OrderEventRecord {
  return {
    topic: 'order-events',
    partition: 0,
    offset,
    key: 'order-1',
    value: JSON.stringify({
      eventId: `evt-${offset}`,
      orderId: 'order-1',
      type: 'ORDER_CREATED',
      status: 'CREATED',
      occurredAt: '2026-01-01T00:00:00.000Z',
    }),
    timestamp: '2026-01-01T00:00:00.000Z',
  } as unknown as OrderEventRecord;
}

function eventRecord(payload: unknown, offset = '0'): OrderEventRecord {
  return {
    topic: 'order-events',
    partition: 0,
    offset,
    key: 'order-1',
    value: typeof payload === 'string' ? payload : JSON.stringify(payload),
    timestamp: '2026-01-01T00:00:00.000Z',
  } as unknown as OrderEventRecord;
}

function validEvent(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    eventId: 'evt-1',
    orderId: 'order-1',
    type: 'ORDER_CREATED',
    status: 'CREATED',
    customerId: 'customer-1',
    totalAmount: 120.5,
    currency: 'USD',
    occurredAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  };
}

class FakeConsumerClient implements KafkaOrderEventConsumerClientPort {
  connected = false;
  disconnected = false;
  readonly subscribedTopics: string[] = [];
  readonly committed: OrderEventRecord[] = [];
  private onRecord?: (record: OrderEventRecord) => Promise<void>;

  async connect(): Promise<void> {
    this.connected = true;
  }

  async subscribe(topic: string): Promise<void> {
    this.subscribedTopics.push(topic);
  }

  async run(onRecord: (record: OrderEventRecord) => Promise<void>): Promise<void> {
    this.onRecord = onRecord;
  }

  async commitOffset(record: OrderEventRecord): Promise<void> {
    this.committed.push(record);
  }

  async disconnect(): Promise<void> {
    this.disconnected = true;
  }

  async emit(record: OrderEventRecord): Promise<void> {
    if (!this.onRecord) {
      throw new Error('El consumidor todavía no se suscribió al cliente');
    }
    await this.onRecord(record);
  }
}

class FakeOrderEventHandler implements KafkaOrderEventConsumerHandlerPort {
  readonly handled: OrderEventRecord[] = [];
  failure?: Error;

  async handle(record: OrderEventRecord): Promise<void> {
    this.handled.push(record);
    if (this.failure) {
      throw this.failure;
    }
  }
}

class FakeOrderEventStream implements OrderEventStreamPort {
  readonly observers = new Set<{ next(event: OrderEvent): void }>();
  unsubscribeCount = 0;

  constructor(private readonly initial: OrderState[]) {}

  snapshot(): OrderState[] {
    return this.initial;
  }

  subscribe(observer: { next(event: OrderEvent): void }): OrderSubscription {
    this.observers.add(observer);
    return {
      unsubscribe: () => {
        this.observers.delete(observer);
        this.unsubscribeCount += 1;
      },
    };
  }

  emit(event: OrderEvent): void {
    for (const observer of [...this.observers]) {
      observer.next(event);
    }
  }
}

class FakeRequest extends EventEmitter {}

class FakeResponse {
  readonly headers = new Map<string, string>();
  readonly chunks: string[] = [];
  ended = false;

  setHeader(name: string, value: string): void {
    this.headers.set(name, value);
  }

  write(chunk: string): boolean {
    this.chunks.push(chunk);
    return true;
  }

  end(): void {
    this.ended = true;
  }

  flushHeaders(): void {
    return undefined;
  }

  text(): string {
    return this.chunks.join('');
  }
}

function orderState(overrides: Record<string, unknown> = {}): OrderState {
  return {
    orderId: 'order-1',
    status: 'CREATED',
    customerId: 'customer-1',
    totalAmount: 120.5,
    currency: 'USD',
    lastEventId: 'evt-1',
    lastEventType: 'ORDER_CREATED',
    updatedAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  } as unknown as OrderState;
}

function orderEvent(overrides: Record<string, unknown> = {}): OrderEvent {
  return {
    eventId: 'evt-2',
    orderId: 'order-1',
    type: 'ORDER_UPDATED',
    status: 'PAID',
    customerId: 'customer-1',
    totalAmount: 120.5,
    currency: 'USD',
    occurredAt: '2026-01-01T00:00:01.000Z',
    ...overrides,
  } as unknown as OrderEvent;
}

function openStream(
  controller: OrderEventsController,
  request: FakeRequest,
  response: FakeResponse,
): void {
  controller.stream(
    request as unknown as Request,
    response as unknown as Response,
  );
}

describe('KafkaOrderEventConsumer', () => {
  it('entrega un registro Kafka al manejador y confirma el offset', async () => {
    const client = new FakeConsumerClient();
    const handler = new FakeOrderEventHandler();
    const consumer = new KafkaOrderEventConsumer(
      client as unknown as KafkaConsumerClient,
      handler as unknown as OrderEventHandler,
      { topic: 'order-events', logger: silentLogger },
    );

    await consumer.start();
    const record = kafkaRecord('41');
    await client.emit(record);

    expect(client.connected).toBe(true);
    expect(client.subscribedTopics).toEqual(['order-events']);
    expect(handler.handled).toEqual([record]);
    expect(client.committed).toEqual([record]);
  });

  it('no confirma el offset cuando el manejador falla', async () => {
    const client = new FakeConsumerClient();
    const handler = new FakeOrderEventHandler();
    handler.failure = new Error('fallo de negocio');
    const consumer = new KafkaOrderEventConsumer(
      client as unknown as KafkaConsumerClient,
      handler as unknown as OrderEventHandler,
      { topic: 'order-events', logger: silentLogger },
    );

    await consumer.start();

    await expect(client.emit(kafkaRecord('42'))).rejects.toThrow('fallo de negocio');
    expect(handler.handled).toHaveLength(1);
    expect(client.committed).toHaveLength(0);
  });

  it('cierra el consumo sin aceptar nuevos registros', async () => {
    const client = new FakeConsumerClient();
    const handler = new FakeOrderEventHandler();
    const consumer = new KafkaOrderEventConsumer(
      client as unknown as KafkaConsumerClient,
      handler as unknown as OrderEventHandler,
      { topic: 'order-events', logger: silentLogger },
    );

    await consumer.start();
    await consumer.stop();
    await client.emit(kafkaRecord('43'));

    expect(client.disconnected).toBe(true);
    expect(handler.handled).toHaveLength(0);
    expect(client.committed).toHaveLength(0);
  });

  it('reanuda desde offsets confirmados tras una desconexión', async () => {
    const client = new FakeConsumerClient();
    const handler = new FakeOrderEventHandler();
    const consumer = new KafkaOrderEventConsumer(
      client as unknown as KafkaConsumerClient,
      handler as unknown as OrderEventHandler,
      { topic: 'order-events', logger: silentLogger },
    );
    const record = kafkaRecord('44');

    handler.failure = new Error('conexión interrumpida');
    await consumer.start();
    await expect(client.emit(record)).rejects.toThrow('conexión interrumpida');
    expect(client.committed).toHaveLength(0);

    await consumer.stop();
    handler.failure = undefined;
    await consumer.start();
    await client.emit(record);

    expect(client.subscribedTopics).toEqual(['order-events', 'order-events']);
    expect(client.committed).toEqual([record]);
  });
});

describe('OrderEventFeed', () => {
  it('actualiza el estado y difunde un evento válido', async () => {
    const feed = new OrderEventFeed({
      now: () => new Date('2026-01-01T00:00:01.000Z'),
      logger: silentLogger,
    });
    const received: OrderEvent[] = [];
    feed.subscribe({ next: (event) => received.push(event) });

    await feed.handle(eventRecord(validEvent()));

    const snapshot = feed.snapshot();
    expect(snapshot).toHaveLength(1);
    expect(snapshot[0]).toMatchObject({
      orderId: 'order-1',
      status: 'CREATED',
      lastEventId: 'evt-1',
      eventCount: 1,
    });
    expect(received).toHaveLength(1);
    expect(received[0]).toMatchObject({ eventId: 'evt-1', orderId: 'order-1' });
  });

  it('ignora un identificador de evento duplicado', async () => {
    const feed = new OrderEventFeed({ logger: silentLogger });
    const received: OrderEvent[] = [];
    feed.subscribe({ next: (event) => received.push(event) });
    const record = eventRecord(validEvent());

    await feed.handle(record);
    await feed.handle(record);

    expect(feed.snapshot()).toHaveLength(1);
    expect(feed.snapshot()[0]).toMatchObject({ eventCount: 1 });
    expect(received).toHaveLength(1);
  });

  it('descarta un evento inválido sin alterar el estado', async () => {
    const discarded: DiscardedOrderEvent[] = [];
    const feed = new OrderEventFeed({
      onDiscarded: (entry) => discarded.push(entry),
      logger: silentLogger,
    });
    const received: OrderEvent[] = [];
    feed.subscribe({ next: (event) => received.push(event) });

    await expect(feed.handle(eventRecord('{json-invalido'))).resolves.toBeUndefined();
    await expect(
      feed.handle(eventRecord({ eventId: 'evt-incompleto', type: 'ORDER_CREATED' })),
    ).resolves.toBeUndefined();

    expect(discarded.map((entry) => entry.reason)).toEqual([
      'malformed-json',
      'invalid-event',
    ]);
    expect(feed.snapshot()).toHaveLength(0);
    expect(received).toHaveLength(0);
  });

  it('aísla a un suscriptor que falla', async () => {
    const failures: OrderEventObserverFailure[] = [];
    const feed = new OrderEventFeed({
      onObserverError: (failure) => failures.push(failure),
      logger: silentLogger,
    });
    const received: OrderEvent[] = [];
    feed.subscribe({
      next: () => {
        throw new Error('observador caído');
      },
    });
    feed.subscribe({ next: (event) => received.push(event) });

    await feed.handle(eventRecord(validEvent()));

    expect(received).toHaveLength(1);
    expect(failures).toHaveLength(1);
    expect(failures[0].error).toBeInstanceOf(Error);
    expect(feed.snapshot()).toHaveLength(1);
  });
});

describe('OrderEventsController', () => {
  it('entrega primero el snapshot y luego los eventos en vivo', () => {
    const stream = new FakeOrderEventStream([orderState()]);
    const controller = new OrderEventsController(
      stream as unknown as OrderEventStream,
      {
        heartbeatIntervalMs: 60_000,
        now: () => new Date('2026-01-01T00:00:01.000Z'),
        logger: silentLogger,
      },
    );
    const request = new FakeRequest();
    const response = new FakeResponse();

    openStream(controller, request, response);

    const snapshotFrame = response.text();
    expect(snapshotFrame).toContain('event: snapshot');
    const snapshotPayload = JSON.parse(
      snapshotFrame.split('data: ')[1].split('\n\n')[0],
    );
    expect(snapshotPayload.generatedAt).toBe('2026-01-01T00:00:01.000Z');
    expect(snapshotPayload.orders[0]).toMatchObject({
      eventId: 'evt-1',
      orderId: 'order-1',
      status: 'CREATED',
    });

    stream.emit(orderEvent({ eventId: 'evt-2', status: 'PAID' }));

    const body = response.text();
    expect(body.indexOf('event: snapshot')).toBeLessThan(body.indexOf('event: order'));
    expect(body).toContain('id: evt-2');
    expect(body).toContain('"status":"PAID"');
    request.emit('close');
  });

  it('libera la suscripción al cerrar la conexión', () => {
    const stream = new FakeOrderEventStream([orderState()]);
    const controller = new OrderEventsController(
      stream as unknown as OrderEventStream,
      { heartbeatIntervalMs: 60_000, logger: silentLogger },
    );
    const request = new FakeRequest();
    const response = new FakeResponse();

    openStream(controller, request, response);
    expect(stream.observers.size).toBe(1);

    request.emit('close');

    expect(stream.unsubscribeCount).toBe(1);
    expect(stream.observers.size).toBe(0);

    stream.emit(orderEvent());
    expect(response.text()).not.toContain('event: order');
  });

  it('aísla un fallo de serialización del stream afectado', () => {
    const errorsA: unknown[] = [];
    const streamA = new FakeOrderEventStream([orderState()]);
    const streamB = new FakeOrderEventStream([]);
    const controllerA = new OrderEventsController(
      streamA as unknown as OrderEventStream,
      {
        heartbeatIntervalMs: 60_000,
        onError: (error) => errorsA.push(error),
        logger: silentLogger,
      },
    );
    const controllerB = new OrderEventsController(
      streamB as unknown as OrderEventStream,
      { heartbeatIntervalMs: 60_000, logger: silentLogger },
    );
    const requestA = new FakeRequest();
    const responseA = new FakeResponse();
    const requestB = new FakeRequest();
    const responseB = new FakeResponse();

    openStream(controllerA, requestA, responseA);
    openStream(controllerB, requestB, responseB);

    streamA.emit(
      orderEvent({ eventId: 'evt-bad', totalAmount: 10n as unknown as number }),
    );

    expect(errorsA).toHaveLength(1);
    expect(responseA.text()).not.toContain('event: order');

    streamB.emit(orderEvent({ eventId: 'evt-ok', status: 'PAID' }));

    expect(responseB.text()).toContain('event: order');
    expect(responseB.text()).toContain('evt-ok');

    requestA.emit('close');
    requestB.emit('close');
  });
});

// === ARCHIVO: api/src/domain/model/order.ts ===
/**
 * Modelo de dominio del pedido que circula entre los comandos HTTP y los
 * eventos publicados en Kafka. El identificador es la clave de partición, por
 * lo que se mantiene estable durante todo el ciclo de vida de la orden.
 */
export type OrderStatus = 'CREATED' | 'UPDATED' | 'CANCELLED' | (string & {});

export interface Order {
  readonly orderId: string;
  readonly customerId?: string;
  readonly totalAmount?: number;
  readonly currency?: string;
  readonly status?: OrderStatus;
  readonly createdAt?: string;
  readonly updatedAt?: string;
  readonly lastEventId?: string;
  readonly cancellationReason?: string;
  readonly [attribute: string]: any;
}

export interface OrderDraft {
  readonly orderId: string;
  readonly customerId: string;
  readonly totalAmount: number;
  readonly currency: string;
}

export function createOrder(draft: OrderDraft, now: () => Date = () => new Date()): Order {
  if (!draft || typeof draft.orderId !== 'string' || draft.orderId.trim().length === 0) {
    throw new Error('El pedido requiere un orderId no vacío.');
  }
  if (typeof draft.customerId !== 'string' || draft.customerId.trim().length === 0) {
    throw new Error('El pedido requiere un customerId no vacío.');
  }
  if (typeof draft.totalAmount !== 'number' || !Number.isFinite(draft.totalAmount)) {
    throw new Error('El pedido requiere un totalAmount numérico y finito.');
  }
  if (typeof draft.currency !== 'string' || draft.currency.trim().length === 0) {
    throw new Error('El pedido requiere una currency no vacía.');
  }

  const timestamp = now().toISOString();

  return {
    orderId: draft.orderId.trim(),
    customerId: draft.customerId.trim(),
    totalAmount: draft.totalAmount,
    currency: draft.currency.trim().toUpperCase(),
    status: 'CREATED',
    createdAt: timestamp,
    updatedAt: timestamp,
  };
}

export function isOrder(value: unknown): value is Order {
  if (value === null || typeof value !== 'object') {
    return false;
  }
  const candidate = value as Record<string, unknown>;
  return typeof candidate.orderId === 'string' && candidate.orderId.trim().length > 0;
}

// === ARCHIVO: api/src/domain/model/order-event.ts ===
import type { OrderState } from './order-state';

/**
 * Evento de dominio asociado a un pedido. Se transporta serializado en el
 * valor del mensaje Kafka y se reconstruye en el consumidor para alimentar el
 * estado por orden y el stream SSE.
 */
export type OrderEventType = 'ORDER_CREATED' | 'ORDER_UPDATED' | 'ORDER_CANCELLED' | (string & {});

export interface OrderEvent {
  readonly eventId: string;
  readonly orderId: string;
  readonly type: OrderEventType;
  readonly status: string;
  readonly customerId?: string;
  readonly totalAmount?: number;
  readonly currency?: string;
  readonly reason?: string;
  readonly occurredAt: string;
  readonly [attribute: string]: any;
}

/**
 * Proyecta un evento sobre el último estado conocido de la orden. La operación
 * es pura: no publica, no persiste y no modifica el evento recibido.
 */
export function toOrderState(event: OrderEvent, previous?: OrderState): OrderState {
  const sameOrder = previous !== undefined && previous.orderId === event.orderId;
  const previousCount = sameOrder && typeof previous?.eventCount === 'number' ? previous.eventCount : 0;

  const state = {
    orderId: event.orderId,
    status: event.status,
    customerId: event.customerId ?? previous?.customerId,
    totalAmount: event.totalAmount ?? previous?.totalAmount,
    currency: event.currency ?? previous?.currency,
    reason: event.reason ?? previous?.reason,
    lastEventId: event.eventId,
    lastEventType: event.type,
    updatedAt: event.occurredAt,
    eventCount: previousCount + 1,
  };

  return state as OrderState;
}

// === ARCHIVO: api/src/domain/model/order-event-message.ts ===
/**
 * Sobre de transporte que viaja en un registro Kafka. Conserva la identidad
 * del evento y de la orden, y admite la metadata propia del broker (clave de
 * partición, topic, encabezados y payload serializado) sin acoplar el dominio
 * a los tipos concretos del cliente Kafka.
 */
export interface OrderEventMessage {
  readonly eventId: string;
  readonly orderId: string;
  readonly [attribute: string]: any;
}

export type OrderEventHeaders = Record<string, string>;

/**
 * Valida el sobre antes de entregarlo a un adaptador de infraestructura. La
 * verificación de negocio del evento pertenece al publicador de aplicación.
 */
export function isOrderEventMessage(value: unknown): value is OrderEventMessage {
  if (value === null || typeof value !== 'object') {
    return false;
  }

  const candidate = value as Record<string, unknown>;

  return (
    typeof candidate.eventId === 'string' &&
    candidate.eventId.trim().length > 0 &&
    typeof candidate.orderId === 'string' &&
    candidate.orderId.trim().length > 0
  );
}

// === ARCHIVO: api/src/domain/model/publish-receipt.ts ===
/**
 * Confirmación de que el broker aceptó un evento de orden.
 *
 * El offset se representa como texto porque KafkaJS lo entrega en ese
 * formato y puede superar el rango seguro de un número JavaScript.
 */
export interface PublishReceipt {
  readonly eventId: string;
  readonly orderId: string;
  readonly topic: string;
  readonly partition: number;
  readonly offset: string;
  readonly acknowledgedAt: string;
}

// === ARCHIVO: api/src/domain/port/order-event-producer.ts ===
import { OrderEventMessage } from '../model/order-event-message';
import { PublishReceipt } from '../model/publish-receipt';

/**
 * Puerto de salida para publicar eventos de órdenes.
 *
 * La capa de aplicación depende de este contrato; el adaptador de Kafka
 * decide cómo serializar, enviar y confirmar el mensaje. Un resultado
 * incierto debe rechazarse, nunca convertirse en un recibo exitoso.
 */
export interface OrderEventProducer {
  publish(message: OrderEventMessage): Promise<PublishReceipt>;
}

export type OrderEventProducerPort = OrderEventProducer;

// === ARCHIVO: api/src/domain/port/kafka-producer-client.ts ===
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

// === ARCHIVO: api/src/infrastructure/kafka/kafkajs-producer-client.ts ===
import {
  Inject,
  Injectable,
  Logger,
  OnApplicationBootstrap,
  OnApplicationShutdown,
  Optional,
} from '@nestjs/common';
import {
  Kafka,
  KafkaConfig as KafkaJsClientConfig,
  Message,
  Producer,
  ProducerRecord,
  RecordMetadata,
  SASLOptions,
} from 'kafkajs';
import { KAFKA_CONFIG_TOKEN, KafkaConfig } from '../config/kafka.config';
import { KafkaTopicSettings } from '../../domain/model/kafka-topic-settings';
import { OrderEventMessage } from '../../domain/model/order-event-message';
import { PublishReceipt } from '../../domain/model/publish-receipt';
import {
  KafkaOrderEventWriter,
  KafkaProducerClient,
  KafkaProducerMessage,
  KafkaProducerRecord,
  KafkaProducerSendResult,
} from '../../domain/port/kafka-producer-client';
import { errorMessage } from './kafka-error-message';

export class KafkaProducerValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'KafkaProducerValidationError';
  }
}

export class KafkaProducerSerializationError extends Error {
  readonly cause?: unknown;

  constructor(message: string, cause?: unknown) {
    super(message);
    this.name = 'KafkaProducerSerializationError';
    this.cause = cause;
  }
}

export class KafkaProducerSendError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'KafkaProducerSendError';
  }
}

/**
 * Adaptador de salida que implementa el puerto productor con KafkaJS. La
 * conexion es perezosa: arrancar la aplicacion no exige que el broker este
 * disponible y el primer envio (o el calentamiento en segundo plano) la abre.
 */
@Injectable()
export class KafkajsProducerClient
  implements KafkaProducerClient, KafkaOrderEventWriter, OnApplicationBootstrap, OnApplicationShutdown
{
  private static readonly WARM_UP_ATTEMPTS = 3;

  private readonly logger = new Logger(KafkajsProducerClient.name);
  private readonly config: KafkaConfig;
  private kafka?: Kafka;
  private producer?: Producer;
  private connectPromise?: Promise<Producer>;
  private connected = false;
  private closing = false;

  constructor(@Optional() @Inject(KAFKA_CONFIG_TOKEN) config?: KafkaConfig) {
    this.config = config ?? configurationFromEnvironment();
  }

  onApplicationBootstrap(): void {
    // No se espera la promesa: el servidor HTTP debe quedar escuchando aunque
    // Kafka tarde o nunca responda.
    this.warmUp().catch((error: unknown) => {
      this.logger.warn(`Kafka producer warm-up terminated: ${errorMessage(error)}`);
    });
  }

  async onApplicationShutdown(): Promise<void> {
    this.closing = true;
    const producer = this.producer;
    this.producer = undefined;
    this.connectPromise = undefined;
    this.connected = false;
    if (!producer) {
      return;
    }
    try {
      await producer.disconnect();
    } catch (error) {
      this.logger.warn(`Kafka producer shutdown failed: ${errorMessage(error)}`);
    }
  }

  async send(record: KafkaProducerRecord): Promise<KafkaProducerSendResult> {
    this.assertValidRecord(record);
    const producer = await this.ensureProducer();
    const payload: ProducerRecord = {
      topic: record.topic,
      messages: record.messages.map((message) => this.toKafkaMessage(message)),
      acks: record.acks ?? this.config.producer.acks,
      timeout: record.timeout,
    };

    let metadata: RecordMetadata[];
    try {
      metadata = await producer.send(payload);
    } catch (error) {
      if (isConnectionFailure(error)) {
        this.connected = false;
        this.connectPromise = undefined;
      }
      // Se propaga el error original: el caso de uso distingue timeout,
      // indisponibilidad y fallos de serializacion con la informacion del driver.
      throw error;
    }
    return this.toAcknowledgement(record.topic, metadata);
  }

  async write(message: OrderEventMessage, topic: string): Promise<PublishReceipt> {
    const payload = this.serialize(message);
    const orderId = readStringField(message, 'orderId');
    const eventId = readStringField(message, 'eventId');
    const acknowledgement = await this.send({
      topic,
      messages: [{ key: orderId.length > 0 ? orderId : null, value: payload }],
      acks: this.config.producer.acks,
    });
    return {
      eventId,
      orderId,
      topic: acknowledgement.topicName ?? acknowledgement.topic ?? topic,
      partition: acknowledgement.partition ?? 0,
      offset: String(acknowledgement.offset ?? acknowledgement.baseOffset ?? '0'),
      acknowledgedAt: new Date().toISOString(),
    };
  }

  private assertValidRecord(record: KafkaProducerRecord): void {
    if (typeof record.topic !== 'string' || record.topic.trim().length === 0) {
      throw new KafkaProducerValidationError('The Kafka record must declare a topic.');
    }
    if (!Array.isArray(record.messages) || record.messages.length === 0) {
      throw new KafkaProducerValidationError('The Kafka record must contain at least one message.');
    }
  }

  private toKafkaMessage(message: KafkaProducerMessage): Message {
    if (message.value === undefined) {
      throw new KafkaProducerValidationError('Each Kafka message must include a serialized value.');
    }
    const kafkaMessage: Message = { value: message.value };
    if (message.key !== undefined) {
      kafkaMessage.key = message.key;
    }
    if (message.headers !== undefined) {
      kafkaMessage.headers = { ...message.headers };
    }
    if (message.partition !== undefined) {
      kafkaMessage.partition = message.partition;
    }
    if (message.timestamp !== undefined) {
      kafkaMessage.timestamp = message.timestamp;
    }
    return kafkaMessage;
  }

  private toAcknowledgement(topic: string, metadata: readonly RecordMetadata[]): KafkaProducerSendResult {
    const first = metadata[0];
    if (!first) {
      throw new KafkaProducerSendError(`Kafka did not acknowledge the record sent to topic ${topic}.`);
    }
    return {
      topicName: first.topicName ?? topic,
      topic,
      partition: first.partition,
      offset: first.baseOffset,
      baseOffset: first.baseOffset,
      errorCode: first.errorCode,
    };
  }

  private serialize(message: OrderEventMessage): string {
    try {
      const payload = JSON.stringify(message);
      if (payload === undefined) {
        throw new KafkaProducerSerializationError('The order event could not be serialized to JSON.');
      }
      return payload;
    } catch (error) {
      if (error instanceof KafkaProducerSerializationError) {
        throw error;
      }
      throw new KafkaProducerSerializationError('The order event could not be serialized to JSON.', error);
    }
  }

  private async ensureProducer(): Promise<Producer> {
    if (this.closing) {
      throw new KafkaProducerSendError('The Kafka producer is shutting down.');
    }
    if (this.producer && this.connected) {
      return this.producer;
    }
    if (!this.connectPromise) {
      const pending = this.connectProducer();
      this.connectPromise = pending;
      // La promesa observada por el llamador propaga el fallo; este manejador
      // solo limpia el estado para permitir un nuevo intento posterior.
      pending.catch(() => {
        if (this.connectPromise === pending) {
          this.connectPromise = undefined;
        }
      });
    }
    return this.connectPromise;
  }

  private async connectProducer(): Promise<Producer> {
    const producer = this.producer ?? this.createProducer();
    try {
      await producer.connect();
      this.producer = producer;
      this.connected = true;
      return producer;
    } catch (error) {
      this.connected = false;
      this.producer = undefined;
      throw error;
    }
  }

  private createProducer(): Producer {
    if (!this.kafka) {
      this.kafka = new Kafka(this.buildKafkaOptions());
    }
    const idempotent = this.config.producer.idempotent;
    const configuredInFlight = this.config.producer.maxInFlightRequests;
    return this.kafka.producer({
      allowAutoTopicCreation: this.config.producer.allowAutoTopicCreation,
      idempotent,
      maxInFlightRequests: idempotent ? Math.min(Math.max(configuredInFlight, 1), 5) : configuredInFlight,
      retry: {
        retries: this.config.retry.retries,
        initialRetryTime: this.config.retry.initialRetryTime,
        maxRetryTime: this.config.retry.maxRetryTime,
      },
    });
  }

  private buildKafkaOptions(): KafkaJsClientConfig {
    return {
      clientId: this.config.clientId,
      brokers: [...this.config.brokers],
      connectionTimeout: this.config.connectionTimeout,
      authenticationTimeout: this.config.authenticationTimeout,
      requestTimeout: this.config.requestTimeout,
      ssl: this.config.ssl,
      sasl: this.buildSasl(),
      retry: {
        retries: this.config.retry.retries,
        initialRetryTime: this.config.retry.initialRetryTime,
        maxRetryTime: this.config.retry.maxRetryTime,
      },
    };
  }

  private buildSasl(): SASLOptions | undefined {
    const sasl = this.config.sasl;
    if (!sasl) {
      return undefined;
    }
    const username = sasl.username ?? '';
    const password = sasl.password ?? '';
    switch (sasl.mechanism) {
      case 'plain':
        return { mechanism: 'plain', username, password };
      case 'scram-sha-256':
        return { mechanism: 'scram-sha-256', username, password };
      case 'scram-sha-512':
        return { mechanism: 'scram-sha-512', username, password };
      case 'aws':
        return {
          mechanism: 'aws',
          authorizationIdentity: sasl.authorizationIdentity ?? username,
          accessKeyId: sasl.accessKeyId ?? '',
          secretAccessKey: sasl.secretAccessKey ?? '',
          sessionToken: sasl.sessionToken,
        };
      default:
        return undefined;
    }
  }

  private async warmUp(): Promise<void> {
    for (let attempt = 1; attempt <= KafkajsProducerClient.WARM_UP_ATTEMPTS; attempt += 1) {
      if (this.closing) {
        return;
      }
      try {
        await this.ensureProducer();
        this.logger.log(`Kafka producer connected to ${this.config.brokers.join(', ')}`);
        return;
      } catch (error) {
        this.logger.warn(
          `Kafka producer warm-up attempt ${attempt} failed: ${errorMessage(error)}`,
        );
        if (attempt < KafkajsProducerClient.WARM_UP_ATTEMPTS) {
          await delay(attempt * 250);
        }
      }
    }
    this.logger.warn(
      'Kafka is not available at startup; the producer will retry the connection on the first send.',
    );
  }
}

function configurationFromEnvironment(): KafkaConfig {
  const brokers = (process.env.KAFKA_BROKERS ?? 'localhost:9092')
    .split(',')
    .map((broker) => broker.trim())
    .filter((broker) => broker.length > 0);
  const topicName = process.env.KAFKA_TOPIC_NAME ?? process.env.KAFKA_ORDER_EVENTS_TOPIC ?? 'order-events';
  const groupId = process.env.KAFKA_GROUP_ID ?? 'order-events-group';
  const topic: KafkaTopicSettings = {
    name: topicName,
    partitions: integerFromEnvironment('KAFKA_TOPIC_PARTITIONS', 3),
    replicationFactor: integerFromEnvironment('KAFKA_TOPIC_REPLICATION_FACTOR', 1),
    waitForLeaders: true,
  };
  return {
    clientId: process.env.KAFKA_CLIENT_ID ?? 'order-events-producer',
    brokers: brokers.length > 0 ? brokers : ['localhost:9092'],
    connectionTimeout: integerFromEnvironment('KAFKA_CONNECTION_TIMEOUT_MS', 3000),
    authenticationTimeout: integerFromEnvironment('KAFKA_AUTHENTICATION_TIMEOUT_MS', 3000),
    requestTimeout: integerFromEnvironment('KAFKA_REQUEST_TIMEOUT_MS', 30000),
    ssl: booleanFromEnvironment('KAFKA_SSL', false),
    sasl: saslFromEnvironment(),
    retry: {
      retries: integerFromEnvironment('KAFKA_RETRIES', 5),
      initialRetryTime: integerFromEnvironment('KAFKA_INITIAL_RETRY_TIME_MS', 300),
      maxRetryTime: integerFromEnvironment('KAFKA_MAX_RETRY_TIME_MS', 30000),
    },
    topic,
    topicName,
    groupId,
    consumerGroupId: process.env.KAFKA_CONSUMER_GROUP_ID ?? groupId,
    producer: {
      acks: integerFromEnvironment('KAFKA_PRODUCER_ACKS', -1),
      idempotent: booleanFromEnvironment('KAFKA_PRODUCER_IDEMPOTENT', true),
      allowAutoTopicCreation: booleanFromEnvironment('KAFKA_PRODUCER_ALLOW_AUTO_TOPIC_CREATION', false),
      maxInFlightRequests: integerFromEnvironment('KAFKA_PRODUCER_MAX_IN_FLIGHT', 5),
    },
    consumer: {
      groupId,
      autoCommit: false,
      fromBeginning: false,
      sessionTimeout: 30000,
      heartbeatInterval: 3000,
    },
  };
}

function saslFromEnvironment(): KafkaConfig['sasl'] {
  const mechanism = process.env.KAFKA_SASL_MECHANISM?.trim().toLowerCase();
  const username = process.env.KAFKA_SASL_USERNAME;
  const password = process.env.KAFKA_SASL_PASSWORD;
  if (!mechanism && !username && !password) {
    return undefined;
  }
  if (mechanism === 'aws') {
    return {
      mechanism: 'aws',
      authorizationIdentity: process.env.KAFKA_SASL_AUTHORIZATION_IDENTITY,
      accessKeyId: process.env.KAFKA_AWS_ACCESS_KEY_ID,
      secretAccessKey: process.env.KAFKA_AWS_SECRET_ACCESS_KEY,
      sessionToken: process.env.KAFKA_AWS_SESSION_TOKEN,
    };
  }
  if (mechanism === 'plain' || mechanism === 'scram-sha-256' || mechanism === 'scram-sha-512') {
    return { mechanism, username, password };
  }
  return undefined;
}

function integerFromEnvironment(name: string, fallback: number): number {
  const raw = process.env[name];
  if (raw === undefined || raw.trim().length === 0) {
    return fallback;
  }
  const value = Number.parseInt(raw, 10);
  return Number.isFinite(value) ? value : fallback;
}

function booleanFromEnvironment(name: string, fallback: boolean): boolean {
  const raw = process.env[name]?.trim().toLowerCase();
  if (!raw) {
    return fallback;
  }
  if (['true', '1', 'yes', 'on'].includes(raw)) {
    return true;
  }
  if (['false', '0', 'no', 'off'].includes(raw)) {
    return false;
  }
  return fallback;
}

function readStringField(value: unknown, field: string): string {
  if (typeof value !== 'object' || value === null) {
    return '';
  }
  const candidate = (value as Record<string, unknown>)[field];
  return typeof candidate === 'string' ? candidate : '';
}

function isConnectionFailure(error: unknown): boolean {
  const name = error instanceof Error ? error.name : '';
  const message = errorMessage(error);
  return (
    name.includes('Connection') ||
    name.includes('Disconnect') ||
    /connection|disconnected|broker/i.test(message)
  );
}

function delay(milliseconds: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

// === ARCHIVO: api/src/domain/model/order-event-record.ts ===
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

// === ARCHIVO: api/src/domain/model/order-state.ts ===
/**
 * Estados validos del ciclo de vida de un pedido. El estado se mantiene como
 * texto en la fotografia para tolerar estados de negocio adicionales sin
 * romper el contrato del stream, pero las transiciones conocidas se declaran
 * de forma explicita para validaciones y pruebas.
 */

export const ORDER_STATUS = {
  CREATED: 'CREATED',
  UPDATED: 'UPDATED',
  PENDING: 'PENDING',
  CONFIRMED: 'CONFIRMED',
  PROCESSING: 'PROCESSING',
  SHIPPED: 'SHIPPED',
  DELIVERED: 'DELIVERED',
  CANCELLED: 'CANCELLED',
} as const;

export type OrderStatus = (typeof ORDER_STATUS)[keyof typeof ORDER_STATUS];

export const ORDER_STATUSES: readonly OrderStatus[] = Object.values(ORDER_STATUS);

/** Estados a partir de los cuales el pedido ya no deberia recibir cambios. */
export const TERMINAL_ORDER_STATUSES: readonly OrderStatus[] = [
  ORDER_STATUS.DELIVERED,
  ORDER_STATUS.CANCELLED,
];

export function isOrderStatus(value: unknown): value is OrderStatus {
  return typeof value === 'string' && (ORDER_STATUSES as readonly string[]).includes(value);
}

export function isTerminalOrderStatus(status: string): boolean {
  return (TERMINAL_ORDER_STATUSES as readonly string[]).includes(status);
}

/**
 * Fotografia del ultimo estado conocido de una orden. El feed mantiene una
 * instancia por orden y la expone en el snapshot inicial del canal SSE.
 */
export interface OrderState {
  readonly orderId: string;
  readonly status: string;
  readonly customerId?: string;
  readonly totalAmount?: number;
  readonly currency?: string;
  readonly reason?: string;
  readonly lastEventId: string;
  readonly lastEventType: string;
  readonly updatedAt: string;
  readonly eventCount: number;
}

// === ARCHIVO: api/src/domain/port/order-event-handler.ts ===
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

// === ARCHIVO: api/src/domain/port/order-event-stream.ts ===
import type { OrderEvent } from '../model/order-event';
import type { OrderState } from '../model/order-state';

/**
 * Observador de los cambios de órdenes ya interpretados por la aplicación.
 * El transporte SSE implementa esta interfaz sin conocer detalles de Kafka.
 */
export interface OrderEventObserver {
  next(event: OrderEvent): void;
}

/**
 * Representa una suscripción activa y permite liberarla de forma idempotente.
 */
export interface OrderSubscription {
  unsubscribe(): void;
}

/**
 * Puerto de lectura del flujo de órdenes. Expone primero una fotografía del
 * estado actual y después los cambios en vivo, sin acoplar el dominio al
 * mecanismo de transporte utilizado por los clientes.
 */
export interface OrderEventStream {
  snapshot(): OrderState[];
  subscribe(observer: OrderEventObserver): OrderSubscription;
}

export type OrderEventStreamPort = OrderEventStream;
export type OrderEventSubscription = OrderSubscription;
export type OrderStreamObserver = OrderEventObserver;

// === ARCHIVO: api/src/domain/port/kafka-consumer-client.ts ===
import type { OrderEventRecord } from '../model/order-event-record';
import type { OrderEventHandler } from './order-event-handler';

export type KafkaConsumerRecordHandler = (
  record: OrderEventRecord,
) => Promise<void>;

/**
 * Puerto de bajo nivel para el consumidor de mensajería. La aplicación decide
 * cuándo suscribirse, cómo procesar cada registro y cuándo confirmar su offset;
 * el adaptador concreto solo traduce esas operaciones al cliente de Kafka.
 */
export interface KafkaConsumerClient {
  connect(): Promise<void>;
  subscribe(topic: string, fromBeginning?: boolean): Promise<void>;
  run(handler: KafkaConsumerRecordHandler): Promise<void>;
  commitOffset(record: OrderEventRecord): Promise<void>;
  disconnect(): Promise<void>;
  runWithHandler?(handler: OrderEventHandler): Promise<void>;
}

export type KafkaConsumerPort = KafkaConsumerClient;

// === ARCHIVO: api/src/infrastructure/kafka/kafkajs-consumer-client.ts ===
import { Inject, Injectable, Optional } from '@nestjs/common';
import { Kafka } from 'kafkajs';
import type {
  Consumer,
  KafkaConfig as KafkaJsClientConfig,
} from 'kafkajs';
import type { OrderEventRecord } from '../../domain/model/order-event-record';
import type { OrderEventHandler } from '../../domain/port/order-event-handler';
import type {
  KafkaConsumerClient,
  KafkaConsumerRecordHandler,
} from '../../domain/port/kafka-consumer-client';
import {
  KAFKA_CONFIG_TOKEN,
  type KafkaConfig,
} from '../config/kafka.config';

interface BrokerMessage {
  readonly offset: string;
  readonly key: Buffer | null;
  readonly value: Buffer | null;
  readonly timestamp: string;
  readonly headers?: unknown;
}

function environment(name: string): string | undefined {
  const value = process.env[name]?.trim();
  return value ? value : undefined;
}

function environmentNumber(
  name: string,
  fallback: number,
  minimum: number,
): number {
  const raw = environment(name);
  if (!raw) {
    return fallback;
  }

  const parsed = Number(raw);
  return Number.isInteger(parsed) && parsed >= minimum ? parsed : fallback;
}

function environmentBoolean(name: string, fallback: boolean): boolean {
  const raw = environment(name)?.toLowerCase();
  if (!raw) {
    return fallback;
  }
  if (['true', '1', 'yes', 'on'].includes(raw)) {
    return true;
  }
  if (['false', '0', 'no', 'off'].includes(raw)) {
    return false;
  }
  return fallback;
}

function defaultKafkaConfig(): KafkaConfig {
  const groupId =
    environment('KAFKA_CONSUMER_GROUP_ID') ??
    environment('KAFKA_GROUP_ID') ??
    'order-events-consumer';
  const topicName = environment('KAFKA_TOPIC') ?? 'order-events';
  const brokers = (environment('KAFKA_BROKERS') ?? 'localhost:9092')
    .split(',')
    .map((broker) => broker.trim())
    .filter((broker) => broker.length > 0);

  return {
    clientId: environment('KAFKA_CLIENT_ID') ?? 'order-events-api',
    brokers: brokers.length > 0 ? brokers : ['localhost:9092'],
    connectionTimeout: environmentNumber(
      'KAFKA_CONNECTION_TIMEOUT_MS',
      10_000,
      1,
    ),
    authenticationTimeout: environmentNumber(
      'KAFKA_AUTHENTICATION_TIMEOUT_MS',
      10_000,
      1,
    ),
    requestTimeout: environmentNumber('KAFKA_REQUEST_TIMEOUT_MS', 30_000, 1),
    ssl: environmentBoolean('KAFKA_SSL', false),
    retry: {
      retries: environmentNumber('KAFKA_RETRIES', 5, 0),
      initialRetryTime: environmentNumber(
        'KAFKA_INITIAL_RETRY_TIME_MS',
        300,
        1,
      ),
      maxRetryTime: environmentNumber('KAFKA_MAX_RETRY_TIME_MS', 30_000, 1),
    },
    topic: {
      name: topicName,
      partitions: environmentNumber('KAFKA_TOPIC_PARTITIONS', 3, 1),
      replicationFactor: environmentNumber(
        'KAFKA_TOPIC_REPLICATION_FACTOR',
        1,
        1,
      ),
    },
    topicName,
    groupId,
    consumerGroupId: groupId,
    producer: {
      acks: -1,
      idempotent: true,
      allowAutoTopicCreation: false,
      maxInFlightRequests: 1,
    },
    consumer: {
      groupId,
      autoCommit: false,
      fromBeginning: environmentBoolean('KAFKA_FROM_BEGINNING', true),
      sessionTimeout: environmentNumber(
        'KAFKA_SESSION_TIMEOUT_MS',
        30_000,
        1,
      ),
      heartbeatInterval: environmentNumber(
        'KAFKA_HEARTBEAT_INTERVAL_MS',
        3_000,
        1,
      ),
    },
  };
}

@Injectable()
export class KafkajsConsumerClient implements KafkaConsumerClient {
  private readonly config: KafkaConfig;
  private readonly kafka: Kafka;
  private readonly consumer: Consumer;
  private readonly subscriptions = new Set<string>();
  private connecting?: Promise<void>;
  private connected = false;
  private running = false;

  constructor(
    @Optional()
    @Inject(KAFKA_CONFIG_TOKEN)
    config?: KafkaConfig,
  ) {
    this.config = config ?? defaultKafkaConfig();
    this.kafka = new Kafka(this.toKafkaOptions(this.config));
    this.consumer = this.kafka.consumer(this.toConsumerOptions(this.config));
  }

  async connect(): Promise<void> {
    if (this.connected) {
      return;
    }

    if (this.connecting) {
      await this.connecting;
      return;
    }

    this.connecting = this.consumer
      .connect()
      .then(() => {
        this.connected = true;
      })
      .finally(() => {
        this.connecting = undefined;
      });

    await this.connecting;
  }

  async subscribe(topic: string, fromBeginning?: boolean): Promise<void> {
    const normalizedTopic = topic?.trim();
    if (!normalizedTopic) {
      throw new Error('El topic de consumo es obligatorio.');
    }
    if (this.running) {
      throw new Error(
        'No se puede cambiar la suscripción después de iniciar el consumidor.',
      );
    }

    await this.connect();
    if (this.subscriptions.has(normalizedTopic)) {
      return;
    }

    await this.consumer.subscribe({
      topic: normalizedTopic,
      fromBeginning:
        fromBeginning ?? this.config.consumer?.fromBeginning ?? false,
    });
    this.subscriptions.add(normalizedTopic);
  }

  async run(handler: KafkaConsumerRecordHandler): Promise<void> {
    if (typeof handler !== 'function') {
      throw new Error('El manejador de registros es obligatorio.');
    }

    await this.connect();
    if (this.running) {
      return;
    }

    this.running = true;
    try {
      await this.consumer.run({
        autoCommit: false,
        eachMessage: async ({ topic, partition, message }) => {
          const record = this.toRecord(topic, partition, message);
          await handler(record);
        },
      });
    } catch (error) {
      this.running = false;
      throw error;
    }
  }

  async runWithHandler(handler: OrderEventHandler): Promise<void> {
    if (!handler || typeof handler.handle !== 'function') {
      throw new Error('El manejador de eventos es obligatorio.');
    }

    await this.run((record) => handler.handle(record));
  }

  async commitOffset(record: OrderEventRecord): Promise<void> {
    if (!this.connected) {
      throw new Error('El consumidor Kafka no está conectado.');
    }

    const nextOffset = this.nextOffset(record.offset);
    await this.consumer.commitOffsets([
      {
        topic: record.topic,
        partition: record.partition,
        offset: nextOffset,
      },
    ]);
  }

  async disconnect(): Promise<void> {
    try {
      await this.consumer.disconnect();
    } finally {
      this.connected = false;
      this.running = false;
      this.subscriptions.clear();
    }
  }

  async onApplicationShutdown(): Promise<void> {
    if (!this.connected && !this.running) {
      return;
    }
    await this.disconnect();
  }

  private toKafkaOptions(config: KafkaConfig): KafkaJsClientConfig {
    const sasl = this.toSasl(config);

    return {
      clientId: config.clientId,
      brokers: [...config.brokers],
      connectionTimeout: config.connectionTimeout,
      authenticationTimeout: config.authenticationTimeout,
      requestTimeout: config.requestTimeout,
      ssl: config.ssl,
      ...(sasl ? { sasl } : {}),
      retry: {
        retries: config.retry.retries,
        initialRetryTime: config.retry.initialRetryTime,
        maxRetryTime: config.retry.maxRetryTime,
      },
    };
  }

  private toConsumerOptions(config: KafkaConfig) {
    return {
      groupId:
        config.consumer?.groupId ??
        config.groupId ??
        config.consumerGroupId,
      sessionTimeout: config.consumer?.sessionTimeout,
      heartbeatInterval: config.consumer?.heartbeatInterval,
      allowAutoTopicCreation: false,
    };
  }

  private toSasl(config: KafkaConfig): KafkaJsClientConfig['sasl'] {
    const sasl = config.sasl;
    if (!sasl) {
      return undefined;
    }

    if (sasl.mechanism === 'aws') {
      if (
        !sasl.authorizationIdentity ||
        !sasl.accessKeyId ||
        !sasl.secretAccessKey
      ) {
        return undefined;
      }

      return {
        mechanism: 'aws',
        authorizationIdentity: sasl.authorizationIdentity,
        accessKeyId: sasl.accessKeyId,
        secretAccessKey: sasl.secretAccessKey,
        ...(sasl.sessionToken ? { sessionToken: sasl.sessionToken } : {}),
      };
    }

    if (!sasl.username || !sasl.password) {
      return undefined;
    }

    return {
      mechanism: sasl.mechanism,
      username: sasl.username,
      password: sasl.password,
    };
  }

  private toRecord(
    topic: string,
    partition: number,
    message: BrokerMessage,
  ): OrderEventRecord {
    const value = this.toText(message.value);
    const key = this.toText(message.key);
    const headers = this.toHeaders(message.headers);

    return {
      topic,
      partition,
      offset: message.offset,
      key,
      value,
      payload: value,
      headers,
      timestamp: message.timestamp,
    } as OrderEventRecord;
  }

  private toHeaders(headers: unknown): Record<string, string> {
    if (!headers || typeof headers !== 'object') {
      return {};
    }

    const decodedHeaders: Record<string, string> = {};
    for (const [name, rawValue] of Object.entries(
      headers as Record<string, unknown>,
    )) {
      const value = this.toHeaderValue(rawValue);
      if (value !== undefined) {
        decodedHeaders[name] = value;
      }
    }
    return decodedHeaders;
  }

  private toHeaderValue(value: unknown): string | undefined {
    if (Array.isArray(value)) {
      return value
        .map((entry) => this.toText(entry))
        .filter((entry): entry is string => entry !== null)
        .join(',');
    }

    return this.toText(value) ?? undefined;
  }

  private toText(value: unknown): string | null {
    if (value === null || value === undefined) {
      return null;
    }
    if (typeof value === 'string') {
      return value;
    }
    if (Buffer.isBuffer(value)) {
      return value.toString('utf8');
    }
    if (value instanceof Uint8Array) {
      return Buffer.from(value).toString('utf8');
    }
    return String(value);
  }

  private nextOffset(offset: string): string {
    try {
      return (BigInt(offset) + 1n).toString();
    } catch {
      throw new Error(`El offset recibido no es válido: ${offset}`);
    }
  }
}

export { KafkajsConsumerClient as KafkaJsConsumerClient };
export default KafkajsConsumerClient;

// === ARCHIVO: api/src/infrastructure/http/order-event.dto.ts ===
import { OrderEventRecord } from '../../domain/model/order-event-record';
import { OrderState } from '../../domain/model/order-state';

/**
 * Representación HTTP de un evento de pedido expuesta por el stream SSE.
 * Los nombres siguen el contrato público en camelCase y las fechas viajan
 * siempre como cadenas ISO 8601.
 */
export interface OrderEventDto {
  readonly eventId: string;
  readonly orderId: string;
  readonly type: string;
  readonly status: string;
  readonly customerId?: string;
  readonly totalAmount?: number;
  readonly currency?: string;
  readonly reason?: string;
  readonly occurredAt: string;
}

/**
 * Fotografía inicial que abre el canal SSE antes de los cambios en vivo.
 */
export interface OrderSnapshotDto {
  readonly orders: OrderEventDto[];
  readonly generatedAt: string;
}

/**
 * Contexto de trazabilidad que conserva el registro Kafka que originó el
 * último estado conocido. El DTO no interpreta el payload: la validación
 * y el descarte de registros pertenece a la capa de aplicación.
 */
export interface OrderEventTraceDto {
  readonly record: OrderEventRecord;
  readonly observedAt: string;
}

/**
 * Proyecta el estado consolidado de una orden al contrato de transporte.
 * Solo copia atributos opcionales cuando existen, para no serializar
 * claves con valor undefined.
 */
export const toOrderEventDto = (state: OrderState): OrderEventDto => ({
  eventId: state.lastEventId,
  orderId: state.orderId,
  type: state.lastEventType,
  status: state.status,
  ...(state.customerId !== undefined ? { customerId: state.customerId } : {}),
  ...(state.totalAmount !== undefined ? { totalAmount: state.totalAmount } : {}),
  ...(state.currency !== undefined ? { currency: state.currency } : {}),
  ...(state.reason !== undefined ? { reason: state.reason } : {}),
  occurredAt: state.updatedAt,
});

export const toOrderEventDtos = (
  states: readonly OrderState[],
): OrderEventDto[] => states.map((state) => toOrderEventDto(state));

export const toOrderSnapshotDto = (
  states: readonly OrderState[],
  generatedAt: string,
): OrderSnapshotDto => ({
  orders: toOrderEventDtos(states),
  generatedAt,
});

/**
 * Construye la traza sin exponer el contenido crudo del registro en el
 * stream; sirve para correlacionar logs del adaptador HTTP.
 */
export const toOrderEventTraceDto = (
  record: OrderEventRecord,
  observedAt: string,
): OrderEventTraceDto => ({ record, observedAt });

// === ARCHIVO: api/src/infrastructure/http/orders-commands.controller.ts ===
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

// === ARCHIVO: api/src/main.ts ===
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

// === ARCHIVO: api/src/app.module.ts ===
import { Logger, Module, type Provider } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { OrderEventFeed } from './application/order-event-feed';
import { OrderEventPublisher } from './application/order-event-publisher';
import { KafkaAdminClient } from './domain/port/kafka-admin-client';
import { KafkaConsumerClient } from './domain/port/kafka-consumer-client';
import { KafkaProducerClient } from './domain/port/kafka-producer-client';
import { OrderEventProducer } from './domain/port/order-event-producer';
import { kafkaConfig } from './infrastructure/config/kafka.config';
import { KafkaOrderEventConsumer } from './infrastructure/kafka/kafka-order-event-consumer';
import { KafkaOrderEventProducer } from './infrastructure/kafka/kafka-order-event-producer';
import { KafkaTopicProvisioner } from './infrastructure/kafka/kafka-topic-provisioner';
import { KafkaJsAdminClient } from './infrastructure/kafka/kafkajs-admin-client';
import { KafkajsConsumerClient } from './infrastructure/kafka/kafkajs-consumer-client';
import { KafkajsProducerClient } from './infrastructure/kafka/kafkajs-producer-client';
import { OrderEventsController } from './infrastructure/http/order-events.controller';
import { OrdersCommandsController } from './infrastructure/http/orders-commands.controller';

const kafkaProviders: Provider[] = [
  {
    provide: KafkaJsAdminClient,
    useFactory: (): KafkaAdminClient => new KafkaJsAdminClient(kafkaConfig()),
  },
  {
    provide: KafkajsProducerClient,
    useFactory: (): KafkaProducerClient => new KafkajsProducerClient(kafkaConfig()),
  },
  {
    provide: KafkajsConsumerClient,
    useFactory: (): KafkaConsumerClient => new KafkajsConsumerClient(kafkaConfig()),
  },
  {
    provide: KafkaTopicProvisioner,
    useFactory: (adminClient: KafkaAdminClient): KafkaTopicProvisioner => {
      const config = kafkaConfig();
      return new KafkaTopicProvisioner(adminClient, config.topic);
    },
    inject: [KafkaJsAdminClient],
  },
  {
    provide: KafkaOrderEventProducer,
    useFactory: (client: KafkaProducerClient): OrderEventProducer => {
      const config = kafkaConfig();
      return new KafkaOrderEventProducer(client, config.topicName);
    },
    inject: [KafkajsProducerClient],
  },
  {
    provide: OrderEventPublisher,
    useFactory: (producer: OrderEventProducer): OrderEventPublisher => {
      const config = kafkaConfig();
      return new OrderEventPublisher(producer, config.topicName);
    },
    inject: [KafkaOrderEventProducer],
  },
  {
    provide: OrderEventFeed,
    useFactory: (): OrderEventFeed =>
      new OrderEventFeed({
        logger: new Logger('OrderEventFeed'),
      }),
  },
  {
    provide: KafkaOrderEventConsumer,
    useFactory: (
      client: KafkaConsumerClient,
      handler: OrderEventFeed,
    ): KafkaOrderEventConsumer => {
      const config = kafkaConfig();

      return new KafkaOrderEventConsumer(client, handler, {
        topic: config.topicName,
        logger: new Logger('KafkaOrderEventConsumer'),
      });
    },
    inject: [KafkajsConsumerClient, OrderEventFeed],
  },
];

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      ignoreEnvFile: false,
    }),
  ],
  controllers: [OrdersCommandsController, OrderEventsController],
  providers: kafkaProviders,
  exports: [
    KafkaTopicProvisioner,
    KafkaOrderEventProducer,
    OrderEventPublisher,
    OrderEventFeed,
    KafkaOrderEventConsumer,
  ],
})
export class AppModule {}

// === ARCHIVO: client/src/app/app.component.ts ===
import {
  ChangeDetectionStrategy,
  Component,
  signal,
} from '@angular/core';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [],
  template: `
    <main class="app-shell">
      <header class="app-header">
        <p class="app-eyebrow">Panel operativo</p>
        <h1>{{ title() }}</h1>
        <p class="app-description">
          Punto de entrada de la aplicación. Las vistas del reto se integran
          sobre esta estructura sin modificar el arranque.
        </p>
      </header>

      <section class="app-content" aria-label="Contenido principal">
        <p>La aplicación se inicializó correctamente.</p>
      </section>
    </main>
  `,
  styles: [
    `
      :host {
        display: block;
        min-height: 100vh;
        color: #172033;
        background: #f5f7fb;
        font-family:
          Inter, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI",
          sans-serif;
      }

      .app-shell {
        width: min(100% - 2rem, 72rem);
        margin: 0 auto;
        padding: 3rem 0;
      }

      .app-header {
        margin-bottom: 2rem;
      }

      .app-eyebrow {
        margin: 0 0 0.5rem;
        color: #4255d4;
        font-size: 0.75rem;
        font-weight: 700;
        letter-spacing: 0.08em;
        text-transform: uppercase;
      }

      h1 {
        margin: 0;
        font-size: clamp(2rem, 5vw, 3rem);
        line-height: 1.1;
      }

      .app-description {
        max-width: 42rem;
        margin: 1rem 0 0;
        color: #526079;
        line-height: 1.6;
      }

      .app-content {
        padding: 1.5rem;
        border: 1px solid #dfe4ee;
        border-radius: 0.75rem;
        background: #ffffff;
      }

      .app-content p {
        margin: 0;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent {
  protected readonly title = signal('Monitor de pedidos en tiempo real');
}

// === ARCHIVO: client/package.json ===
{
  "name": "reto-angular",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "ng": "ng",
    "build": "ng build"
  },
  "dependencies": {
    "@angular/animations": "19.2.25",
    "@angular/common": "19.2.25",
    "@angular/compiler": "19.2.25",
    "@angular/core": "19.2.25",
    "@angular/forms": "19.2.25",
    "@angular/platform-browser": "19.2.25",
    "@angular/platform-browser-dynamic": "19.2.25",
    "@angular/router": "19.2.25",
    "rxjs": "7.8.2",
    "tslib": "2.9.1",
    "zone.js": "0.15.1"
  },
  "devDependencies": {
    "@angular-devkit/build-angular": "19.2.27",
    "@angular/cli": "19.2.27",
    "@angular/compiler-cli": "19.2.25",
    "typescript": "5.7.3"
  }
}

// === ARCHIVO: client/angular.json ===
{
  "$schema": "./node_modules/@angular/cli/lib/config/schema.json",
  "version": 1,
  "cli": {
    "analytics": false
  },
  "newProjectRoot": "projects",
  "projects": {
    "reto": {
      "projectType": "application",
      "root": "",
      "sourceRoot": "src",
      "prefix": "app",
      "architect": {
        "build": {
          "builder": "@angular-devkit/build-angular:application",
          "options": {
            "outputPath": "dist/reto",
            "index": "src/index.html",
            "browser": "src/main.ts",
            "polyfills": [
              "zone.js"
            ],
            "tsConfig": "tsconfig.app.json",
            "assets": [],
            "styles": [
              "src/styles.css"
            ]
          },
          "configurations": {
            "production": {
              "budgets": [
                {
                  "type": "initial",
                  "maximumWarning": "1MB",
                  "maximumError": "2MB"
                },
                {
                  "type": "anyComponentStyle",
                  "maximumWarning": "16kB",
                  "maximumError": "32kB"
                }
              ],
              "outputHashing": "all"
            }
          },
          "defaultConfiguration": "production"
        }
      }
    }
  }
}

// === ARCHIVO: client/tsconfig.json ===
{
  "compileOnSave": false,
  "compilerOptions": {
    "outDir": "./dist/out-tsc",
    "strict": true,
    "strictPropertyInitialization": false,
    "noImplicitOverride": true,
    "noPropertyAccessFromIndexSignature": false,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true,
    "skipLibCheck": true,
    "isolatedModules": true,
    "esModuleInterop": true,
    "experimentalDecorators": true,
    "moduleResolution": "bundler",
    "importHelpers": true,
    "target": "ES2022",
    "module": "ES2022",
    "lib": [
      "ES2022",
      "dom"
    ]
  },
  "angularCompilerOptions": {
    "enableI18nLegacyMessageIdFormat": false,
    "strictInjectionParameters": true,
    "strictInputAccessModifiers": true,
    "strictTemplates": true
  }
}

// === ARCHIVO: client/tsconfig.app.json ===
{
  "extends": "./tsconfig.json",
  "compilerOptions": {
    "outDir": "./out-tsc/app",
    "types": []
  },
  "files": [
    "src/main.ts"
  ],
  "include": [
    "src/**/*.d.ts"
  ],
  "exclude": [
    "src/**/*.spec.ts",
    "src/**/*.test.ts"
  ]
}

// === ARCHIVO: client/src/index.html ===
<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <title>Reto</title>
  <base href="/">
  <meta name="viewport" content="width=device-width, initial-scale=1">
</head>
<body>
  <app-root></app-root>
</body>
</html>

// === ARCHIVO: client/src/styles.css ===
/* estilos globales */

// === ARCHIVO: client/src/main.ts ===
import { bootstrapApplication } from '@angular/platform-browser';
import { AppComponent } from './app/app.component';
import { appConfig } from './app/app.config';

bootstrapApplication(AppComponent, appConfig).catch((err) => console.error(err));

// === ARCHIVO: client/src/app/app.config.ts ===
import { ApplicationConfig } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';

export const appConfig: ApplicationConfig = {
    providers: [provideHttpClient(), provideRouter([])],
};

// === ARCHIVO: client/src/app/core/models/order-event.dto.ts ===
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

// === ARCHIVO: client/src/app/core/ports/order-events-client.ts ===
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

// === ARCHIVO: client/src/app/core/services/order-events-sse.client.ts ===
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

// === ARCHIVO: client/src/app/features/orders-live/orders-live.page.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import {
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  OnInit,
  inject,
  signal,
  type Signal,
} from '@angular/core';
import { Subscription } from 'rxjs';
import type {
  OrderConnectionState,
  OrderConnectionStatus,
  OrderEventDto,
  OrderSnapshotDto,
  OrderStreamProtocolError,
} from '../../core/models/order-event.dto';
import { OrderEventsClient } from '../../core/ports/order-events-client';
import type { OrderStreamMessage } from '../../core/ports/order-events-client';

export interface OrderRow {
  orderId: string;
  customerId: string | null;
  status: string;
  totalAmount: number | null;
  currency: string | null;
  lastEventType: string;
  lastEventAt: string;
  reason: string | null;
}

export type ConnectionState = OrderConnectionState;

@Component({
  selector: 'app-orders-live-page',
  standalone: true,
  imports: [],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="orders-live" aria-labelledby="orders-live-title">
      <header class="orders-live__header">
        <div>
          <p class="orders-live__eyebrow">Seguimiento de comercio</p>
          <h1 id="orders-live-title">Órdenes en tiempo real</h1>
        </div>

        <div
          class="connection"
          [attr.data-status]="connectionState().status"
          data-testid="connection-status"
          role="status"
          aria-live="polite"
        >
          <span class="connection__indicator" aria-hidden="true"></span>
          <span class="connection__label">
            {{ connectionLabel(connectionState().status) }}
          </span>
          @if (connectionState().status === 'reconnecting') {
            <span class="connection__detail">{{ retryText() }}</span>
          }
          @if (connectionState().reason) {
            <span class="connection__reason">{{ connectionState().reason }}</span>
          }
        </div>
      </header>

      @if (receiveError()) {
        <div class="reception-error" role="alert" data-testid="stream-error">
          <strong>Error de recepción.</strong>
          <span>{{ receiveError() }}</span>
        </div>
      }

      <div
        class="orders-table-region"
        role="region"
        aria-label="Órdenes recibidas por el canal de eventos"
        tabindex="0"
      >
        <table class="orders-table" data-testid="orders-table">
          <caption class="visually-hidden">
            Estado actual de las órdenes. Las filas se actualizan al recibir eventos.
          </caption>
          <thead>
            <tr>
              <th scope="col">Orden</th>
              <th scope="col">Cliente</th>
              <th scope="col">Estado</th>
              <th scope="col">Total</th>
              <th scope="col">Último evento</th>
              <th scope="col">Actualización</th>
            </tr>
          </thead>
          <tbody>
            @for (order of orders(); track order.orderId) {
              <tr
                class="order-row"
                [attr.data-order-id]="order.orderId"
                [attr.data-status]="order.status"
                data-testid="order-row"
              >
                <th scope="row">{{ order.orderId }}</th>
                <td>{{ order.customerId || 'Sin cliente' }}</td>
                <td>
                  <span class="order-status">{{ order.status }}</span>
                  @if (order.reason) {
                    <small class="order-reason">{{ order.reason }}</small>
                  }
                </td>
                <td>{{ formatAmount(order) }}</td>
                <td>{{ order.lastEventType }}</td>
                <td>
                  <time [attr.datetime]="order.lastEventAt">{{ order.lastEventAt }}</time>
                </td>
              </tr>
            } @empty {
              <tr>
                <td class="orders-table__empty" colspan="6" data-testid="empty-orders">
                  No hay órdenes para mostrar. Esperando el snapshot del canal de eventos.
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>

      <p class="visually-hidden" aria-live="polite">
        {{ orders().length }} órdenes visibles. Estado de conexión:
        {{ connectionLabel(connectionState().status) }}.
      </p>
    </section>
  `,
  styles: `
    :host {
      display: block;
      color: #172033;
      font-family: Inter, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    }

    .orders-live {
      display: grid;
      gap: 1rem;
      padding: clamp(1rem, 3vw, 2rem);
    }

    .orders-live__header {
      display: flex;
      flex-wrap: wrap;
      align-items: flex-start;
      justify-content: space-between;
      gap: 1rem;
    }

    .orders-live__eyebrow {
      margin: 0 0 0.25rem;
      color: #4f46e5;
      font-size: 0.75rem;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
    }

    h1 {
      margin: 0;
      font-size: clamp(1.5rem, 4vw, 2.25rem);
      line-height: 1.15;
    }

    .connection {
      display: grid;
      grid-template-columns: auto auto;
      align-items: center;
      gap: 0.25rem 0.5rem;
      max-width: 32rem;
      padding: 0.75rem 1rem;
      border: 1px solid #cbd5e1;
      border-radius: 0.75rem;
      background: #f8fafc;
    }

    .connection__indicator {
      width: 0.75rem;
      height: 0.75rem;
      border-radius: 999px;
      background: #64748b;
    }

    .connection[data-status="connected"] .connection__indicator {
      background: #15803d;
    }

    .connection[data-status="reconnecting"] .connection__indicator {
      background: #b45309;
    }

    .connection[data-status="disconnected"] .connection__indicator {
      background: #b91c1c;
    }

    .connection__label {
      font-weight: 700;
    }

    .connection__detail,
    .connection__reason {
      grid-column: 2;
      color: #475569;
      font-size: 0.875rem;
    }

    .reception-error {
      display: flex;
      flex-wrap: wrap;
      gap: 0.35rem;
      padding: 0.875rem 1rem;
      border: 1px solid #fca5a5;
      border-radius: 0.75rem;
      color: #7f1d1d;
      background: #fef2f2;
    }

    .orders-table-region {
      overflow-x: auto;
      border: 1px solid #dbe2ec;
      border-radius: 0.75rem;
      background: #ffffff;
    }

    .orders-table-region:focus-visible {
      outline: 3px solid #4f46e5;
      outline-offset: 2px;
    }

    .orders-table {
      width: 100%;
      border-collapse: collapse;
      text-align: left;
    }

    .orders-table th,
    .orders-table td {
      padding: 0.875rem 1rem;
      border-bottom: 1px solid #e2e8f0;
      vertical-align: top;
    }

    .orders-table thead th {
      color: #475569;
      background: #f8fafc;
      font-size: 0.75rem;
      letter-spacing: 0.04em;
      text-transform: uppercase;
    }

    .orders-table tbody th {
      font-variant-numeric: tabular-nums;
    }

    .order-status {
      display: inline-block;
      padding: 0.2rem 0.5rem;
      border-radius: 999px;
      color: #1e3a8a;
      background: #dbeafe;
      font-size: 0.8125rem;
      font-weight: 700;
    }

    .order-reason {
      display: block;
      margin-top: 0.35rem;
      color: #64748b;
    }

    .orders-table__empty {
      padding: 2rem 1rem;
      color: #64748b;
      text-align: center;
    }

    .visually-hidden {
      position: absolute;
      width: 1px;
      height: 1px;
      padding: 0;
      margin: -1px;
      overflow: hidden;
      clip: rect(0, 0, 0, 0);
      white-space: nowrap;
      border: 0;
    }

    @media (max-width: 640px) {
      .orders-live__header,
      .connection {
        width: 100%;
      }

      .orders-table th,
      .orders-table td {
        padding: 0.75rem;
      }
    }
  `,
})
export class OrdersLivePage implements OnInit, OnDestroy {
  private readonly eventsClient = inject(OrderEventsClient);
  private readonly orderRows = signal<OrderRow[]>([]);
  private readonly connection = signal<ConnectionState>({
    status: 'disconnected',
    attempt: 0,
    retryInMs: null,
    reason: null,
    changedAt: new Date().toISOString(),
  });
  private readonly receiveErrorWriter = signal<string | null>(null);
  private readonly seenEventIds = new Set<string>();

  private streamSubscription: Subscription | null = null;
  private initialized = false;
  private destroyed = false;
  private isSubscribing = false;
  private reconnectInProgress = false;
  private reconnectPending = false;

  readonly orders: Signal<OrderRow[]> = this.orderRows.asReadonly();
  readonly connectionState: Signal<ConnectionState> = this.connection.asReadonly();
  readonly receiveError: Signal<string | null> = this.receiveErrorWriter.asReadonly();
  readonly streamError: Signal<string | null> = this.receiveError;
  readonly lastError: Signal<string | null> = this.receiveError;

  ngOnInit(): void {
    if (this.initialized) {
      return;
    }

    this.initialized = true;
    this.destroyed = false;
    this.reconnectInProgress = false;
    this.updateConnection('reconnecting', 0, null, 'Conectando con el canal de eventos.');
    this.openStream();
  }

  ngOnDestroy(): void {
    throw new Error('TODO(reto): ngOnDestroy');
  }

  applySnapshot(snapshot: OrderSnapshotDto): void {
    throw new Error('TODO(reto): applySnapshot');
  }

  applyEvent(event: OrderEventDto): void {
    throw new Error('TODO(reto): applyEvent');
  }

  private openStream(): void {
    throw new Error('TODO(reto): openStream');
  }

  private handleStreamMessage(rawMessage: unknown): void {
    throw new Error('TODO(reto): handleStreamMessage');
  }

  private applyConnectionState(state: ConnectionState): void {
    throw new Error('TODO(reto): applyConnectionState');
  }

  private applyProtocolError(error: OrderStreamProtocolError): void {
    throw new Error('TODO(reto): applyProtocolError');
  }

  private reconnectAfterDisconnect(): void {
    throw new Error('TODO(reto): reconnectAfterDisconnect');
  }

  private handleTransportFailure(reason: string): void {
    throw new Error('TODO(reto): handleTransportFailure');
  }

  private closeStream(): void {
    throw new Error('TODO(reto): closeStream');
  }

  private mergeEvent(previous: OrderRow | undefined, event: OrderEventDto): OrderRow {
    throw new Error('TODO(reto): mergeEvent');
  }

  private normalizeStreamMessage(rawMessage: unknown): OrderStreamMessage | null {
    throw new Error('TODO(reto): normalizeStreamMessage');
  }

  private normalizeSnapshot(value: unknown): OrderSnapshotDto | null {
    throw new Error('TODO(reto): normalizeSnapshot');
  }

  private normalizeOrderEvent(value: unknown): OrderEventDto | null {
    throw new Error('TODO(reto): normalizeOrderEvent');
  }

  private normalizeConnectionState(value: unknown): ConnectionState | null {
    throw new Error('TODO(reto): normalizeConnectionState');
  }

  private normalizeProtocolError(value: unknown): OrderStreamProtocolError | null {
    throw new Error('TODO(reto): normalizeProtocolError');
  }

  private reportReceptionError(message: string): void {
    throw new Error('TODO(reto): reportReceptionError');
  }

  private updateConnection(
    status: OrderConnectionStatus,
    attempt: number,
    retryInMs: number | null,
    reason: string | null,
  ): void {
    throw new Error('TODO(reto): updateConnection');
  }

  private rememberEventId(eventId: string): void {
    throw new Error('TODO(reto): rememberEventId');
  }

  private parseUnknown(value: unknown): unknown {
    throw new Error('TODO(reto): parseUnknown');
  }

  private isRecord(value: unknown): value is Record<string, unknown> {
    throw new Error('TODO(reto): isRecord');
  }

  private isConnectionStatus(value: unknown): value is OrderConnectionStatus {
    throw new Error('TODO(reto): isConnectionStatus');
  }

  private isOptionalString(value: unknown): boolean {
    throw new Error('TODO(reto): isOptionalString');
  }

  private isOptionalFiniteNumber(value: unknown): boolean {
    throw new Error('TODO(reto): isOptionalFiniteNumber');
  }

  private readRequiredString(value: unknown): string | null {
    throw new Error('TODO(reto): readRequiredString');
  }

  private readOptionalString(value: unknown): string | undefined {
    throw new Error('TODO(reto): readOptionalString');
  }

  private readOptionalNumber(value: unknown): number | undefined {
    throw new Error('TODO(reto): readOptionalNumber');
  }

  private describeError(error: unknown): string {
    throw new Error('TODO(reto): describeError');
  }

  connectionLabel(status: OrderConnectionStatus): string {
    throw new Error('TODO(reto): connectionLabel');
  }

  retryText(): string {
    throw new Error('TODO(reto): retryText');
  }

  formatAmount(order: OrderRow): string {
    throw new Error('TODO(reto): formatAmount');
  }
}

// === ARCHIVO: docker-compose.yml ===
# Infraestructura local del reto. SOLO desarrollo: credenciales de ejemplo (local-dev-only), puertos en loopback.
# Levantar: docker compose up -d --wait
name: infra-local
services:
  kafka:
    image: "apache/kafka:3.8.0"
    ports:
      - "127.0.0.1:9092:9092"
    environment:
      KAFKA_NODE_ID: "1"
      KAFKA_PROCESS_ROLES: "broker,controller"
      KAFKA_LISTENERS: "PLAINTEXT://:9092,CONTROLLER://:9093"
      KAFKA_ADVERTISED_LISTENERS: "PLAINTEXT://localhost:9092"
      KAFKA_CONTROLLER_LISTENER_NAMES: "CONTROLLER"
      KAFKA_LISTENER_SECURITY_PROTOCOL_MAP: "CONTROLLER:PLAINTEXT,PLAINTEXT:PLAINTEXT"
      KAFKA_CONTROLLER_QUORUM_VOTERS: "1@localhost:9093"
      KAFKA_OFFSETS_TOPIC_REPLICATION_FACTOR: "1"
      KAFKA_TRANSACTION_STATE_LOG_REPLICATION_FACTOR: "1"
      KAFKA_TRANSACTION_STATE_LOG_MIN_ISR: "1"
      KAFKA_GROUP_INITIAL_REBALANCE_DELAY_MS: "0"
    healthcheck:
      test: ["CMD-SHELL","/opt/kafka/bin/kafka-broker-api-versions.sh --bootstrap-server localhost:9092 > /dev/null 2>&1"]
      interval: 15s
      timeout: 10s
      retries: 10
      start_period: 30s


// === ARCHIVO: infra-local/README.md ===
# Infraestructura local

Servicios de soporte para el reto, definidos en `docker-compose.yml` (raiz del repo).

```bash
docker compose up -d --wait
```

| Servicio | Imagen | Puertos (host) |
|---|---|---|
| Apache Kafka (KRaft, un nodo) | `apache/kafka:3.8.0` | 9092 |

Credenciales: solo de desarrollo local (`local-dev-only`, `local`). No son secretos ni deben reutilizarse.
Los scripts de `infra-local/` (tablas, topics) se ejecutan con el compose en estado healthy.


// === ARCHIVO: infra-local/kafka/create-topics.sh ===
#!/usr/bin/env bash
# Crea los topics en Kafka local (idempotente). Ejecutar con el compose levantado y healthy.
set -euo pipefail

docker compose exec -T kafka /opt/kafka/bin/kafka-topics.sh --bootstrap-server localhost:9092 --create --if-not-exists --topic app-events --partitions 1 --replication-factor 1

```
