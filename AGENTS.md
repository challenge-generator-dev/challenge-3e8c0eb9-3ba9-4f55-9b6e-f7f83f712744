# AGENTS.md

Instrucciones para el agente de IA que abra este repositorio (Claude Code, Cursor, Codex, Copilot, Gemini). Se cargan solas: no hay que pegar nada en ningun chat.

## Que es este repositorio

Es el codigo base de un reto de aprendizaje de Pragma: **Implementación de un sistema de eventos en tiempo real con Kafka**.

| | |
|---|---|
| Tema | Consumo de eventos en tiempo real con Kafka |
| Nivel | advanced-l2 |
| Chapter | Frontend |
| Especialidad | Node |
| Stack | TypeScript / NestJS 10 con KafkaJS |
| Patron arquitectonico | arquitectura hexagonal ligera con adaptadores de entrada REST/SSE, casos de uso de aplicación, puertos de dominio y adaptadores de salida para Kafka |
| Tiempo estimado | 8 horas |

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

## Receta del stack

Esqueleto obligatorio:

- `package.json y tsconfig.json en la raiz`
- `src/main.ts como bootstrap`
- `modulo raiz de Nest`
- `src/domain con entidades y puertos`
- `src/application con casos de uso`
- `src/infrastructure con repositorios y controller`

Trampas conocidas:

- No inventes versiones de npm. Usa rango con caret (`^5.7.2`) sobre una version que exista, o deja que el paquete la resuelva. Una version inexistente (ej. `@types/react-router-dom@6.19.0`) hace fallar `npm install` con ETARGET y el proyecto no instala.
- Los paquetes `@types/*` solo hacen falta para librerias que no traen sus propios tipos. React Router, NestJS y Prisma ya los traen: agregar `@types/` de esos rompe o sobra.
- El `tsconfig.json` es obligatorio: sin el, `tsc` no sabe que compilar.

Dependencias:

- @nestjs/common 10.4.22
- @nestjs/config 4.0.4
- @nestjs/core 10.4.22
- @nestjs/platform-express 10.4.22
- express 5.3.0
- kafkajs 2.2.4
- reflect-metadata 0.2.2
- rxjs 7.8.2
- @types/express 4.17.25
- @types/node 22.20.5
- typescript 5.7.3
- jest 29.7.0
- ts-jest 29.2.5
- @types/jest 29.5.14

## Tu tarea

Dejar este proyecto en estado **verificable**: que el comando de verificacion corra sin errores. Escribi los archivos en disco, en este repositorio. No generes ZIPs ni archivos adjuntos.

En orden:

1. Segui el orden de arranque del mapa de componentes (infraestructura local primero) y corre `(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npm run build) && docker compose config -q` desde la raiz: mira que falla.
2. Completa lo que falte de la lista de abajo: manifiesto de dependencias, punto de entrada, capa de interfaz y las capas del patron declarado.
3. Arregla SOLO los errores que impiden compilar o arrancar.
4. Volve a correr `(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npm run build) && docker compose config -q` hasta que pase.
5. Pará ahí.

## Regla dura: las fases son trabajo del humano

**PROHIBIDO implementar los entregables de las fases.** El valor del reto esta en que la persona los resuelva. Tu trabajo es que tenga un proyecto que arranca; el hueco pedagogico se queda como esta.

No resuelvas nada de esto:

- **Fase 2 — Publicación de eventos en Kafka**: Un servicio que publique eventos de órdenes en Kafka.
- **Fase 3 — Consumo de eventos en Kafka**: Un servicio que consuma eventos de órdenes desde Kafka.

Distincion operativa:

- **Arreglar** (si): import faltante, tipo que no existe, dependencia sin declarar, error de sintaxis, archivo referenciado que no existe.
- **No tocar** (no): logica de negocio incompleta, validaciones ausentes, secretos hardcodeados, APIs deprecadas que funcionan, concurrencia insegura, patrones mejorables. Eso es lo que la persona tiene que encontrar.

## Superficie de practica (NO completes)

Estos archivos SON el ejercicio de la persona. No los implementes; deja stubs. No toques la logica que el reto pide completar.

- [ ] `api/src/application/order-event-publisher.ts` — La pieza p2 (fase f2) vive aqui: este archivo es su unico dueno (blueprint v2).
- [ ] `api/src/infrastructure/kafka/kafka-order-event-producer.ts` — La pieza p3 (fase f2) vive aqui: este archivo es su unico dueno (blueprint v2).
- [ ] `api/src/infrastructure/kafka/kafka-order-event-consumer.ts` — La pieza p4 (fase f3) vive aqui: este archivo es su unico dueno (blueprint v2).
- [ ] `api/src/application/order-event-feed.ts` — La pieza p5 (fase f3) vive aqui: este archivo es su unico dueno (blueprint v2).
- [ ] `api/src/infrastructure/http/order-events.controller.ts` — La pieza p6 (fase f3) vive aqui: este archivo es su unico dueno (blueprint v2).
- [ ] `client/src/app/features/orders-live/orders-live.page.ts` — La pieza p7 (fase f3) vive aqui: este archivo es su unico dueno (blueprint v2).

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

## Pruebas de aceptacion y ubicacion de la logica

Las pruebas de aceptacion (columna "Prueba" de la tabla) son de **solo lectura**: definen que significa "listo". No las edites, no las borres y no les agregues `skip`; lo que se resuelve es el codigo de cada pieza.

La logica de cada pieza va en su archivo; no la muevas a otro.

## Lo que falta y tenes que completar

### 1. Referencias colgando (1)

Salieron de un analisis estatico del codigo que SI esta en el repo. Cada una rompe la compilacion:

- [ ] `api/src/infrastructure/kafka/kafkajs-producer-client.ts` — `KafkaTopicSettings.trim`
      Se invoca `trim` sobre `KafkaTopicSettings`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.

### Presentes (48)

- `api/package.json`
- `api/tsconfig.json`
- `api/src/infrastructure/config/kafka.config.ts`
- `api/src/domain/model/kafka-topic-settings.ts`
- `api/src/domain/model/topic-provisioning-result.ts`
- `api/src/domain/port/kafka-admin-client.ts`
- `api/src/infrastructure/kafka/kafkajs-admin-client.ts`
- `api/src/infrastructure/kafka/kafka-topic-provisioner.ts`
- `api/src/application/order-event-publisher.ts`
- `api/src/infrastructure/kafka/kafka-order-event-producer.ts`
- `api/src/infrastructure/kafka/kafka-order-event-consumer.ts`
- `api/src/application/order-event-feed.ts`
- `api/src/infrastructure/http/order-events.controller.ts`
- `api/src/acceptance/f2.test.ts`
- `api/src/acceptance/f3.test.ts`
- `api/src/domain/model/order.ts`
- `api/src/domain/model/order-event.ts`
- `api/src/domain/model/order-event-message.ts`
- `api/src/domain/model/publish-receipt.ts`
- `api/src/domain/port/order-event-producer.ts`
- `api/src/domain/port/kafka-producer-client.ts`
- `api/src/infrastructure/kafka/kafkajs-producer-client.ts`
- `api/src/domain/model/order-event-record.ts`
- `api/src/domain/model/order-state.ts`
- `api/src/domain/port/order-event-handler.ts`
- `api/src/domain/port/order-event-stream.ts`
- `api/src/domain/port/kafka-consumer-client.ts`
- `api/src/infrastructure/kafka/kafkajs-consumer-client.ts`
- `api/src/infrastructure/http/order-event.dto.ts`
- `api/src/infrastructure/http/orders-commands.controller.ts`
- `api/src/main.ts`
- `api/src/app.module.ts`
- `client/src/app/app.component.ts`
- `client/package.json`
- `client/angular.json`
- `client/tsconfig.json`
- `client/tsconfig.app.json`
- `client/src/index.html`
- `client/src/styles.css`
- `client/src/main.ts`
- `client/src/app/app.config.ts`
- `client/src/app/core/models/order-event.dto.ts`
- `client/src/app/core/ports/order-events-client.ts`
- `client/src/app/core/services/order-events-sse.client.ts`
- `client/src/app/features/orders-live/orders-live.page.ts`
- `docker-compose.yml`
- `infra-local/README.md`
- `infra-local/kafka/create-topics.sh`

### Capas del patron declarado

Son las capas que la propuesta arquitectonica plantea, marcadas segun existan hoy en el repo. Orientan donde poner el codigo nuevo; no son una condicion para compilar.

- `api` (presente)
- `api/src/domain/model` (presente)
- `api/src/domain/port` (presente)
- `api/src/application` (presente)
- `api/src/infrastructure/config` (presente)
- `api/src/infrastructure/kafka` (presente)
- `api/src/infrastructure/http` (presente)
- `client` (presente)
- `client/src/app/core/models` (presente)
- `client/src/app/core/ports` (presente)
- `client/src/app/core/services` (presente)
- `client/src/app/features/orders-live` (presente)

## Verificacion

```bash
(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npm run build) && docker compose config -q
```

El comando tiene que pasar SIN implementar los archivos de la superficie de practica: solo andamiaje.

Ese comando pasando es la definicion de "terminado" para vos.

## Convenciones que tenes que respetar

- Un solo ecosistema: no declares librerias de otro lenguaje ni mezcles gestores de paquetes.
- Toda libreria que uses tiene que estar declarada en el manifiesto de dependencias.
- Todo import declarado tiene que usarse; todo tipo usado tiene que existir o venir de una dependencia declarada.
- Cada componente vive en su carpeta: instala y compila dentro de ella, y no muevas archivos entre componentes.
- Respeta los contratos entre componentes (endpoints, topics) tal como estan declarados en el mapa de componentes.
- El patron es **arquitectura hexagonal ligera con adaptadores de entrada REST/SSE, casos de uso de aplicación, puertos de dominio y adaptadores de salida para Kafka**: los contratos (interfaces, puertos) los define la capa interna y los implementa la externa, nunca al revés.
- Los archivos que crees llevan implementacion real, no stubs: sin `TODO`, sin cuerpos vacios, sin `// getters y setters`.

## Contexto del candidato

Sirve para calibrar el nivel del codigo, no para resolver las fases.

- Perfil: Chapter Frontend, Especialidad Desarrollador, Tecnología Angular, Advanced L2
- Brecha que el reto ataca: Publicar y consumir eventos en un topic Kafka y mostrarlos en tiempo real (corrida e2e c2-1)
- Mision: Mostrar en vivo el estado de las ordenes

---

*Generado por Challenge Generator — Pragma. `README.md` tiene el enunciado completo del reto para la persona. `PROMPT_MEJORA.md` es la variante para pegar en un chat, si se prefiere ese flujo.*
