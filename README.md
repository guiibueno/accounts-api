# Accounts API

API REST para gerenciamento do ciclo de vida de contas correntes: abertura, consulta e encerramento de conta. As operações de abertura e encerramento publicam eventos de domínio em um tópico Apache Kafka, para consumo por outros serviços interessados no ciclo de vida da conta.

Projeto de estudo focado em: APIs REST, arquitetura hexagonal, event-driven architecture com Kafka e boas práticas de backend em Node.js/TypeScript.

## Arquitetura

O projeto segue uma arquitetura em portas e adaptadores (hexagonal), com três camadas:

- **domain**: entidades e regras de negócio puras (`Account`, eventos de domínio, erros de domínio).
- **application**: casos de uso, DTOs/validação (Zod) e portas (interfaces) consumidas pelos casos de uso.
- **adapters**: implementações concretas — `in/http` (controllers e rotas Express) e `out/persistence` (Sequelize/PostgreSQL) e `out/kafka` (KafkaJS).

```mermaid
flowchart TD
    Client([Cliente HTTP])
    Client --> Routes[adapters/in/http<br/>Routes + Controller]
    Routes --> UseCases[application<br/>Use Cases]
    UseCases --> Domain[domain<br/>Account + Eventos]
    UseCases --> Repo[adapters/out/persistence<br/>SequelizeAccountRepository]
    UseCases --> Publisher[adapters/out/kafka<br/>KafkaProducer]
    Repo --> DB[(PostgreSQL)]
    Publisher --> Kafka[(Kafka topic: account-events)]
```

> A camada `application` depende apenas de interfaces (`AccountRepository`, `EventPublisher`, `AccountNumberGenerator`); as implementações concretas são injetadas manualmente em `src/container.ts`.

## Funcionalidades

- Abertura de conta corrente, com número de conta gerado por sequence do PostgreSQL (`account_number_seq`).
- Consulta de conta por id.
- Listagem de contas com filtros (`customerId`, `branch`, `status`) e paginação (`page`, `limit`).
- Encerramento de conta, com validação de regra de domínio (não é possível encerrar uma conta já encerrada).
- Publicação de eventos `AccountCreated` e `AccountClosed` no Kafka a cada abertura/encerramento.
- Healthcheck de liveness (`/health/liveness`).

## Endpoints

Base path: `/v1/accounts`

### `POST /v1/accounts`
Cria uma nova conta.

Request:
```json
{
  "customerId": "3f6b8c2e-9a3f-4b1a-8f2d-2f6c9c1a0b11",
  "branch": "0001"
}
```

Response `201 Created`:
```json
{
  "id": "b1f0b3a0-1a2b-4c3d-9e0f-abc123456789",
  "customerId": "3f6b8c2e-9a3f-4b1a-8f2d-2f6c9c1a0b11",
  "number": "1000000001",
  "branch": "0001",
  "status": "ACTIVE",
  "createdAt": "2026-08-27T12:00:00.000Z"
}
```

Status codes: `201` sucesso · `400` payload inválido (Zod) · `500` erro interno.

### `GET /v1/accounts`
Lista contas com filtros e paginação.

Query params: `customerId`, `branch`, `status`, `page` (default 1), `limit` (default 20, máx 100).

Response `200 OK`: array de contas.

### `GET /v1/accounts/:id`
Busca uma conta pelo id.

Response `200 OK`: objeto da conta. `404 Not Found` se não existir.

### `DELETE /v1/accounts/:id`
Encerra uma conta (marca como `CLOSED` e publica o evento `AccountClosed`).

Response `200 OK`: conta atualizada. `404 Not Found` se não existir. `422 Unprocessable Entity` se a conta já estiver encerrada.

## Eventos Kafka

- **Tópico**: `account-events` (configurável via `ACCOUNT_EVENTS_TOPIC_NAME`), criado com 3 partições via `docker-compose`.
- **Key**: nenhuma (`key: null`) — atualmente não há garantia de ordenação de eventos por conta entre partições.
- **Serialização**: JSON puro (`JSON.stringify` do evento), sem schema registry integrado (apesar de o Schema Registry estar disponível no ambiente Docker).
- **Headers da mensagem**: `correlationId`, `eventId`, `eventType`.

### `AccountCreated`
Publicado ao final de `CreateAccountUseCase`, após a conta ser persistida com sucesso.

```json
{
  "eventId": "b1c2d3e4-...",
  "timestamp": "2026-08-27T12:00:00.000Z",
  "eventType": "AccountCreated",
  "account": {
    "id": "b1f0b3a0-1a2b-4c3d-9e0f-abc123456789",
    "customerId": "3f6b8c2e-9a3f-4b1a-8f2d-2f6c9c1a0b11",
    "number": "1000000001",
    "branch": "0001",
    "status": "ACTIVE",
    "createdAt": "2026-08-27T12:00:00.000Z"
  }
}
```

### `AccountClosed`
Publicado ao final de `CloseAccountUseCase`, após a conta ser atualizada para `CLOSED`.

```json
{
  "eventId": "c2d3e4f5-...",
  "timestamp": "2026-08-27T12:05:00.000Z",
  "eventType": "AccountClosed",
  "account": {
    "id": "b1f0b3a0-1a2b-4c3d-9e0f-abc123456789",
    "customerId": "3f6b8c2e-9a3f-4b1a-8f2d-2f6c9c1a0b11",
    "number": "1000000001",
    "branch": "0001",
    "status": "CLOSED",
    "createdAt": "2026-08-27T12:00:00.000Z"
  }
}
```

## Tecnologias

- Node.js + TypeScript
- Express 5
- Sequelize + PostgreSQL (`pg`)
- KafkaJS (Apache Kafka)
- Zod (validação de schema)
- Docker Compose (Postgres, Kafka, Kafka UI, Schema Registry)

## Como executar

### Pré-requisitos
- Node.js 20+
- Docker e Docker Compose

### Subir a infraestrutura (Postgres + Kafka)

```bash
git clone <repo-url>
cd express-postgres-api/docker
docker compose up -d
```

### Configurar variáveis de ambiente

```bash
cd ../app
cp .env.example .env
```

Preencha o `.env` com os valores compatíveis com o `docker-compose.yml`, por exemplo:

```env
APP_NAME=accounts
PORT=3000

DB_HOST=localhost
DB_PORT=5432
DB_NAME=accounts-db
DB_USER=postgres
DB_PASSWORD=postgres

KAFKA_BROKER=localhost:9092
KAFKA_SCHEMA_REGISTRY_URL=http://localhost:8081

ACCOUNT_EVENTS_TOPIC_NAME=account-events
```

### Rodar as migrations

```bash
npx sequelize-cli db:migrate
```

### Instalar dependências e subir a API

```bash
npm install
npm run dev
```

A API sobe em `http://localhost:3000`.

## Decisões arquiteturais

- **Por que Kafka é utilizado**: o objetivo do projeto é demonstrar publicação de eventos de domínio para consumo assíncrono por outros serviços (ex.: notificações, extratos, antifraude), desacoplando quem cria/encerra a conta de quem reage a esse fato.
- **Quais operações geram eventos**: apenas abertura (`AccountCreated`) e encerramento (`AccountClosed`) de conta — a consulta e a listagem são somente leitura e não publicam eventos.