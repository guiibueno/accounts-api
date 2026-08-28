import type { Account } from '../entities/Account';
import { DomainEvent } from './DomainEvent';

export class AccountCreated extends DomainEvent {
  readonly eventType = 'AccountCreated';

  constructor(public readonly account: Account) {
    super();
  }

  static fromAccount(account: Account): AccountCreated {
    return new AccountCreated(account);
  }
}
