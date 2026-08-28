import { Kafka, type Producer } from 'kafkajs';
import { env } from '../../../../env';

export class Broker {
  public readonly kafka: Kafka;
  public readonly producer: Producer;

  constructor() {
    this.kafka = new Kafka({
      clientId: `${env.application.name}-producer`,
      brokers: env.kafka.brokers,
      retry: {
        initialRetryTime: 100,
        retries: 8,
      },
    });

    this.producer = this.kafka.producer();
  }

  async connect(): Promise<void> {
    await this.producer.connect();
  }

  async disconnect(): Promise<void> {
    await this.producer.disconnect();
  }
}
