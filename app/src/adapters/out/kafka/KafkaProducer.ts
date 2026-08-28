import type { EventPublisher } from '../../../application/ports/EventPublisher';
import type { DomainEvent } from '../../../domain/events/DomainEvent';
import { env } from '../../../env';
import type { Broker } from './config/Broker';
import correlator from 'express-correlation-id';

export class KafkaProducer implements EventPublisher {
  constructor(private readonly broker: Broker) {}

  async publish(event: DomainEvent): Promise<void> {
    await this.broker.producer.send({
      topic: env.topics.accountEvents.name,
      messages: [
        {
          key: null,
          value: JSON.stringify(event),
          headers: {
            correlationId: correlator.getId(),
            eventId: event.eventId,
            eventType: event.eventType,
          },
        },
      ],
    });
  }
}
