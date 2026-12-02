# Accounts API

A REST API for managing the lifecycle of checking accounts, including account creation, retrieval, and closure. Account creation and closure operations publish domain events to an Apache Kafka topic, allowing other services interested in the account lifecycle to consume them.

A learning project focused on REST APIs, Hexagonal Architecture, Event-Driven Architecture with Kafka, and backend engineering best practices using Node.js and TypeScript.

## Architecture

The project follows a Ports and Adapters (Hexagonal) Architecture, organized into three layers:

- **domain**: entities and pure business rules (`Account`, domain events, and domain errors).
- **application**: use cases, DTOs/validation (Zod), and ports (interfaces) consumed by use cases.
- **adapters**: concrete implementations — `in/http` (Express controllers and routes), `out/persistence` (Sequelize/PostgreSQL), and `out/kafka` (KafkaJS).

```mermaid
flowchart TD
    Client([HTTP Client])
    Client --> Routes[adapters/in/http<br/>Routes + Controller]
    Routes --> UseCases[application<br/>Use Cases]
    UseCases --> Domain[domain<br/>Account + Events]
    UseCases --> Repo[adapters/out/persistence<br/>SequelizeAccountRepository]
    UseCases --> Publisher[adapters/out/kafka<br/>KafkaProducer]
    Repo --> DB[(PostgreSQL)]
    Publisher --> Kafka[(Kafka topic: account-events)]
```

> The `application` layer depends exclusively on interfaces (`AccountRepository`, `EventPublisher`, `AccountNumberGenerator`); concrete implementations are manually injected through `src/container.ts`.

## Features

- Checking account creation, with account numbers generated using a PostgreSQL sequence (`account_number_seq`).
- Account retrieval by ID.
- Account listing with filters (`customerId`, `branch`, `status`) and pagination (`page`, `limit`).
- Account closure, with domain rule validation (an already closed account cannot be closed again).
- Publication of `AccountCreated` and `AccountClosed` events to Kafka whenever an account is created or closed.
- Liveness health check (`/health/liveness`).

## Endpoints

Base path: `/v1/accounts`

### `POST /v1/accounts`

Creates a new account.

**Request:**

```json
{
  "customerId": "3f6b8c2e-9a3f-4b1a-8f2d-2f6c9c1a0b11",
  "branch": "0001"
}
```

**Response `201 Created`:**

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

**Status codes:** `201` Created · `400` Invalid payload (Zod validation error) · `500` Internal Server Error.

### `GET /v1/accounts`

Lists accounts with filtering and pagination.

**Query parameters:** `customerId`, `branch`, `status`, `page` (default: 1), `limit` (default: 20, max: 100).

**Response `200 OK`:** Array of accounts.

### `GET /v1/accounts/:id`

Retrieves an account by ID.

**Response `200 OK`:** Account object. `404 Not Found` if the account does not exist.

### `DELETE /v1/accounts/:id`

Closes an account (sets its status to `CLOSED` and publishes the `AccountClosed` event).

**Response `200 OK`:** Updated account. `404 Not Found` if the account does not exist. `422 Unprocessable Entity` if the account is already closed.

## Kafka Events

- **Topic**: `account-events` (configurable via `ACCOUNT_EVENTS_TOPIC_NAME`), created with 3 partitions through `docker-compose`.
- **Key**: None (`key: null`) — currently, there is no guarantee of event ordering per account across partitions.
- **Serialization**: Plain JSON (`JSON.stringify` of the event), with no integrated Schema Registry (although Schema Registry is available in the Docker environment).
- **Message headers**: `correlationId`, `eventId`, `eventType`.

### `AccountCreated`

Published at the end of `CreateAccountUseCase`, after the account has been successfully persisted.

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

Published at the end of `CloseAccountUseCase`, after the account has been updated to `CLOSED`.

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

## Technologies

- Node.js + TypeScript
- Express 5
- Sequelize + PostgreSQL (`pg`)
- KafkaJS (Apache Kafka)
- Zod (schema validation)
- Docker Compose (PostgreSQL, Kafka, Kafka UI, Schema Registry)

## Getting Started

### Prerequisites

- Node.js 20+
- Docker and Docker Compose

### Start the infrastructure (PostgreSQL + Kafka)

```bash
git clone <repo-url>
cd express-postgres-api/docker
docker compose up -d
```

### Configure environment variables

```bash
cd ../app
cp .env.example .env
```

Populate the `.env` file with values matching your `docker-compose.yml` configuration. For example:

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

### Run database migrations

```bash
npx sequelize-cli db:migrate
```

### Install dependencies and start the API

```bash
npm install
npm run dev
```

The API will be available at `http://localhost:3000`.

## Architectural Decisions

- **Why Kafka is used**: The goal of this project is to demonstrate domain event publishing for asynchronous consumption by other services (e.g., notifications, account statements, and fraud detection). This decouples the services responsible for creating and closing accounts from those that react to these events.
- **Which operations generate events**: Only account creation (`AccountCreated`) and account closure (`AccountClosed`) generate events. Account retrieval and listing are read-only operations and do not publish events.
