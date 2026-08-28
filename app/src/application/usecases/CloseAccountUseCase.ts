import { AccountClosed } from '../../domain/events/AccountClosed';
import type { CloseAccountCommand } from '../dto/CloseAccountCommand';
import { NotFoundError } from '../errors/NotFoundError';
import type { AccountRepository } from '../ports/AccountRepository';
import type { EventPublisher } from '../ports/EventPublisher';

export class CloseAccountUseCase {
  constructor(
    private accountRepository: AccountRepository,
    private eventPublisher: EventPublisher,
  ) {}

  async execute(command: CloseAccountCommand) {
    const account = await this.accountRepository.findById(command.accountId);
    if (!account) throw new NotFoundError(`Account`);

    account.close();
    await this.accountRepository.update(account);

    await this.eventPublisher.publish(AccountClosed.fromAccount(account));

    return account;
  }
}
