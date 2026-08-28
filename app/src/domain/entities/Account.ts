import { randomUUID } from 'crypto';
import { AccountClosedError } from '../errors/AccountClosedError';

export class Account {
  constructor(
    public readonly id: string,
    public readonly customerId: string,
    public readonly number: string,
    public readonly branch: string,
    public status: AccountStatus,
    public readonly createdAt: Date,
  ) {}

  static create(customerId: string, number: string, branch: string): Account {
    return new Account(randomUUID(), customerId, number, branch, AccountStatus.ACTIVE, new Date());
  }

  close(): void {
    if (this.status === AccountStatus.CLOSED) {
      throw new AccountClosedError();
    }

    this.status = AccountStatus.CLOSED;
  }

  activate(): void {
    if (this.status === AccountStatus.CLOSED) {
      throw new AccountClosedError();
    }

    this.status = AccountStatus.ACTIVE;
  }
}

export enum AccountStatus {
  ACTIVE = 'ACTIVE',
  CLOSED = 'CLOSED',
}
