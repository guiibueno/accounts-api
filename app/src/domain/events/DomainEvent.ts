import { randomUUID } from 'crypto';

export abstract class DomainEvent {
  readonly eventId: string;
  readonly timestamp: Date;

  protected constructor() {
    this.eventId = randomUUID();
    this.timestamp = new Date();
  }

  abstract eventType: string;
}
