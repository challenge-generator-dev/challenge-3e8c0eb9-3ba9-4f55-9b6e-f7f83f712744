# Implementación de un sistema de eventos en tiempo real con Kafka

El sistema debe publicar y consumir eventos en un topic Kafka y mostrarlos en tiempo real en la interfaz de usuario. El dominio es el seguimiento de órdenes en una plataforma de comercio electrónico. Los eventos incluyen creación, actualización y cancelación de órdenes. El sistema debe manejar volúmenes pico de 1000 órdenes por segundo y mantener una latencia de respuesta inferior a 100ms.

## Informacion General

| Campo | Valor |
|-------|-------|
| **Tema** | Consumo de eventos en tiempo real con Kafka |
| **Nivel** | advanced-l2 |
| **Tipo** | practical |
| **Tiempo estimado** | 8 horas |

## Fases del Reto

### Fase 0: Configuración del Proyecto

**Objetivo:** Tener el proyecto base del reto funcionando en tu máquina: clonar el repositorio, instalar las herramientas y ejecutar el comando de verificación antes de empezar a practicar.

**Tiempo estimado:** 15-30 minutos

**Instrucciones:**

- Instala las herramientas para ejecutar el proyecto: Node.js 18+ y npm.
- Clona el repositorio del reto (el enlace viene en la entrega del reto y en la sección "Repositorio del Proyecto" del PDF) y ábrelo en tu IDE.
- Instala las dependencias y ejecuta `(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npm run build) && docker compose config -q` en la raíz del repositorio.
- Si el comando falla, revisa el mensaje: puede deberse a bloques de práctica (`TODO(reto)`) todavía vacíos; el resto del repositorio no debería romperlo.
- Ubica los archivos de práctica: son los que contienen `TODO(reto)` (búscalos en el repositorio). Lee el README.md y el AGENTS.md antes de empezar.

**Entregable:** Ejecuta `(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npm run build) && docker compose config -q`; debe terminar sin errores. Si falla, revisa el mensaje antes de tocar código.

<details>
<summary>Pistas de conocimiento</summary>

- Los archivos con `TODO(reto)` son el ejercicio: el resto del repositorio ya está resuelto y no hace falta tocarlo.
- Si el comando de verificación falla, revisa la versión de las herramientas instaladas antes de modificar código.
- AGENTS.md describe el reto, el comando de verificación y las reglas del repositorio.

</details>

### Fase 2: Publicación de eventos en Kafka

**Objetivo:** Implementar la publicación de eventos de órdenes en Kafka.

**Tiempo estimado:** 3 horas

**Instrucciones:**

- Crea un servicio que publique eventos de creación, actualización y cancelación de órdenes en el topic de Kafka.
- Asegura que los eventos se publiquen correctamente y que se maneje cualquier error de publicación.

**Entregable:** Un servicio que publique eventos de órdenes en Kafka.

<details>
<summary>Pistas de conocimiento</summary>

- Considera el formato de los eventos y cómo asegurar que se publiquen correctamente.
- Explora las opciones para manejar errores de publicación y asegurar la consistencia de los datos.

</details>

### Fase 3: Consumo de eventos en Kafka

**Objetivo:** Implementar la consumición de eventos de órdenes desde Kafka.

**Tiempo estimado:** 3 horas

**Instrucciones:**

- Crea un servicio que consuma eventos de órdenes desde el topic de Kafka y los procese.
- Asegura que los eventos se consuman correctamente y que se maneje cualquier error de consumición.

**Entregable:** Un servicio que consuma eventos de órdenes desde Kafka.

<details>
<summary>Pistas de conocimiento</summary>

- Considera el procesamiento de los eventos y cómo asegurar que se consuman correctamente.
- Explora las opciones para manejar errores de consumición y asegurar la consistencia de los datos.

</details>

## Dimensiones Evaluadas

- **queEs**: ¿Qué es Kafka y para qué se utiliza en este contexto?
- **paraQueSirve**: ¿Para qué sirve la publicación y consumición de eventos en Kafka en este sistema?
- **comoSeUsa**: ¿Cómo se usa Kafka para publicar y consumir eventos de órdenes?
- **erroresComunes**: ¿Cuáles son los errores comunes al publicar y consumir eventos en Kafka y cómo se manejan?
- **queDecisionesImplica**: ¿Qué decisiones implica la configuración y uso de Kafka en este sistema?

## Criterios de Evaluacion

- Configuración correcta del cluster de Kafka.
- Publicación correcta de eventos de órdenes en Kafka.
- Consumicción correcta de eventos de órdenes desde Kafka.
- Manejo de errores en la publicación y consumición de eventos.

## Mapa de fases

La **Fase 0** es clonar el repositorio, instalar dependencias y correr las pruebas de aceptacion: todas fallan porque la logica de cada pieza esta pendiente.

| Fase | Pieza (skill) | Archivo:simbolo | Criterios | Prueba | Comando |
|------|---------------|-----------------|-----------|--------|---------|
| f2 — Publicación de eventos en Kafka | Validación y publicación de eventos de dominio mediante puertos | `api/src/application/order-event-publisher.ts:OrderEventPublisher` | Un evento de orden válido se publica en el topic configurado, usando el identificador de la orden como clave y devolviendo el acuse del broker.; Los eventos inválidos no llegan al cliente Kafka y los fallos o timeouts de publicación no producen confirmaciones falsas.; El núcleo se prueba con un puerto falso y el adaptador con un cliente Kafka falso, sin necesitar un broker. | `api/src/acceptance/f2.test.ts` | `cd api && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f2.test.ts` |
| f2 — Publicación de eventos en Kafka | Integración con Kafka, serialización y mapeo de errores del broker | `api/src/infrastructure/kafka/kafka-order-event-producer.ts:KafkaOrderEventProducer` | Un evento de orden válido se publica en el topic configurado, usando el identificador de la orden como clave y devolviendo el acuse del broker.; Los eventos inválidos no llegan al cliente Kafka y los fallos o timeouts de publicación no producen confirmaciones falsas.; El núcleo se prueba con un puerto falso y el adaptador con un cliente Kafka falso, sin necesitar un broker. | `api/src/acceptance/f2.test.ts` | `cd api && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f2.test.ts` |
| f3 — Consumo de eventos en Kafka | Ciclo de vida del consumidor, entrega controlada y confirmación de offsets | `api/src/infrastructure/kafka/kafka-order-event-consumer.ts:KafkaOrderEventConsumer` | Los registros válidos se entregan al procesador y sus offsets solo se confirman después de completar el procesamiento.; Los eventos válidos actualizan el estado por orden, los duplicados no generan efectos repetidos y los eventos inválidos se descartan sin alterar el estado.; La API entrega primero el snapshot y después los eventos en vivo; Angular actualiza la vista sin recargar la página.; Los fallos del manejador, de suscriptores y de conexión quedan aislados, sin confirmaciones indebidas ni pérdida del último estado visible. | `api/src/acceptance/f3.test.ts` | `cd api && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f3.test.ts` |
| f3 — Consumo de eventos en Kafka | Procesamiento idempotente, estado por orden y distribución de eventos | `api/src/application/order-event-feed.ts:OrderEventFeed` | Los registros válidos se entregan al procesador y sus offsets solo se confirman después de completar el procesamiento.; Los eventos válidos actualizan el estado por orden, los duplicados no generan efectos repetidos y los eventos inválidos se descartan sin alterar el estado.; La API entrega primero el snapshot y después los eventos en vivo; Angular actualiza la vista sin recargar la página.; Los fallos del manejador, de suscriptores y de conexión quedan aislados, sin confirmaciones indebidas ni pérdida del último estado visible. | `api/src/acceptance/f3.test.ts` | `cd api && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f3.test.ts` |
| f3 — Consumo de eventos en Kafka | Exposición SSE, mapeo de mensajes y liberación de suscripciones | `api/src/infrastructure/http/order-events.controller.ts:OrderEventsController` | Los registros válidos se entregan al procesador y sus offsets solo se confirman después de completar el procesamiento.; Los eventos válidos actualizan el estado por orden, los duplicados no generan efectos repetidos y los eventos inválidos se descartan sin alterar el estado.; La API entrega primero el snapshot y después los eventos en vivo; Angular actualiza la vista sin recargar la página.; Los fallos del manejador, de suscriptores y de conexión quedan aislados, sin confirmaciones indebidas ni pérdida del último estado visible. | `api/src/acceptance/f3.test.ts` | `cd api && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f3.test.ts` |
| f3 — Consumo de eventos en Kafka | Estado reactivo con Angular Signals y actualización visible en tiempo real | `client/src/app/features/orders-live/orders-live.page.ts:OrdersLivePage` | Los registros válidos se entregan al procesador y sus offsets solo se confirman después de completar el procesamiento.; Los eventos válidos actualizan el estado por orden, los duplicados no generan efectos repetidos y los eventos inválidos se descartan sin alterar el estado.; La API entrega primero el snapshot y después los eventos en vivo; Angular actualiza la vista sin recargar la página.; Los fallos del manejador, de suscriptores y de conexión quedan aislados, sin confirmaciones indebidas ni pérdida del último estado visible. | — | — |

Fases retiradas de este reto: f1 — no-acceptance-profile.

## Pruebas de aceptacion

Las pruebas de aceptacion (columna "Prueba" de la tabla) son de **solo lectura**: definen que significa "listo". No las edites, no las borres y no les agregues `skip`; lo que se resuelve es el codigo de cada pieza.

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

## Verificacion

Ejecuta este comando; debe terminar sin errores. Si falla, revisa el mensaje antes de tocar codigo:

```bash
(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npm run build) && docker compose config -q
```

---

*Reto generado automaticamente por Challenge Generator - Pragma*
