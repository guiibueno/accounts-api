import path from 'path';
import swaggerJsdoc, { type Options } from 'swagger-jsdoc';
import { env } from './env';

const options: Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: env.application.name,
      version: '1.0.0',
      description: 'Accounts API documentation',
    },
    servers: [{ url: `http://localhost:${env.application.port}` }],
    components: {
      schemas: {
        Account: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            customerId: { type: 'string', format: 'uuid' },
            number: { type: 'string' },
            branch: { type: 'string', pattern: '^\\d{4}$' },
            status: { type: 'string', enum: ['ACTIVE', 'CLOSED'] },
            createdAt: { type: 'string', format: 'date-time' },
          },
          required: ['id', 'customerId', 'number', 'branch', 'status', 'createdAt'],
        },
        ValidationError: {
          type: 'object',
          properties: {
            message: { type: 'string', example: 'Validation failed' },
            errors: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  field: { type: 'string' },
                  message: { type: 'string' },
                },
              },
            },
          },
        },
        ErrorResponse: {
          type: 'object',
          properties: {
            error: { type: 'string', example: 'Error' },
            message: { type: 'string' },
          },
        },
      },
    },
  },
  apis: [path.join(__dirname, 'adapters/in/http/v1/*.routes.{ts,js}').split(path.sep).join('/')],
};

const swaggerSpec = swaggerJsdoc(options);

export default swaggerSpec;
