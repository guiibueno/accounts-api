import dotenv from 'dotenv';
import { required } from './common/utils/EnvUtils';

dotenv.config({ path: '.env' });

export const env = {
  application: {
    port: Number(process.env.PORT ?? 3000),
    name: required('APP_NAME'),
  },

  database: {
    host: required('DB_HOST'),
    port: Number(required('DB_PORT')),
    name: required('DB_NAME'),
    user: required('DB_USER'),
    password: required('DB_PASSWORD'),
  },

  kafka: {
    brokers: [required('KAFKA_BROKER')],
    schemaRegistry: {
      url: required('KAFKA_SCHEMA_REGISTRY_URL'),
    },
  },

  topics: {
    accountEvents: {
      name: required('ACCOUNT_EVENTS_TOPIC_NAME'),
    },
  },
};
