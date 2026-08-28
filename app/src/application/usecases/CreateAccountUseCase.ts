import { Account } from '../../domain/entities/Account';
import { AccountCreated } from '../../domain/events/AccountCreated';
import type { CreateAccountCommand } from '../dto/CreateAccountCommand';
import type { AccountNumberGenerator } from '../ports/AccountNumberGenerator';
import type { AccountRepository } from '../ports/AccountRepository';
import type { EventPublisher } from '../ports/EventPublisher';

export class CreateAccountUseCase {
  constructor(
    private accountRepository: AccountRepository,
    private eventPublisher: EventPublisher,
    private accountNumberGenerator: AccountNumberGenerator,
  ) {}

  async execute(command: CreateAccountCommand) {
    const number = await this.accountNumberGenerator.generate(command.branch);
    const account = await this.accountRepository.save(
      Account.create(command.customerId, number, command.branch),
    );

    if (account != null) {
      await this.eventPublisher.publish(AccountCreated.fromAccount(account));
    }

    return account;
  }
}
