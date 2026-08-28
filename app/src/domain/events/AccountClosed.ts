import type { Account } from '../entities/Account';
import { DomainEvent } from './DomainEvent';

export class AccountClosed extends DomainEvent {
  readonly eventType = 'AccountClosed';

  constructor(public readonly account: Account) {
    super();
  }

  static fromAccount(account: Account): AccountClosed {
    return new AccountClosed(account);
  }
}
