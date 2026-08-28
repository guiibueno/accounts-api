import type { GetAccountByIdQuery } from '../dto/GetAccountByIdQuery';
import { NotFoundError } from '../errors/NotFoundError';
import type { AccountRepository } from '../ports/AccountRepository';

export class GetAccountByIdUseCase {
  constructor(private accountRepository: AccountRepository) {}

  async execute(query: GetAccountByIdQuery) {
    const account = await this.accountRepository.findById(query.accountId);
    if (!account) throw new NotFoundError(`Account`);

    return account;
  }
}
