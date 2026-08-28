import express from 'express';

import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import correlator from 'express-correlation-id';
import swaggerUi from 'swagger-ui-express';

import { accountV1Routes } from './adapters/in/http/v1/account.routes';
import swaggerSpec from './swagger';
import { errorHandler } from './adapters/in/http/middlewares/ErrorHandler';
import { Database } from './adapters/out/persistence/config/Database';
import app from './app';
import { env } from './env';
import { buildContainer } from './container';
import { Broker } from './adapters/out/kafka/config/Broker';

async function bootstrap(): Promise<void> {
  // Global Middlewares
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));
  app.use(cors());
  app.use(helmet());
  app.use(compression());
  app.use(correlator());

  const database = new Database();
  await database.connect();

  const broker = new Broker();
  await broker.connect();

  const server = app.listen(env.application.port, () => {
    console.log(`Server running on ${env.application.port}`);
  });

  process.on('SIGTERM', () => {
    void (async () => {
      console.log('SIGTERM signal received: closing HTTP server');
      await database.disconnect();
      await broker.disconnect();

      server.close(() => {
        console.log('HTTP server closed');
      });
    })();
  });

  const container = buildContainer(database, broker);

  // Default Healthcheck
  app.get('/health/liveness', (_, res) => {
    res.status(200).json({
      status: 'UP',
    });
  });

  // API Docs
  app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

  // API Routes
  app.use('/v1/accounts', accountV1Routes(container.accountController));

  // Custom Middlewares
  app.use(errorHandler);
}

bootstrap().catch(console.error);
