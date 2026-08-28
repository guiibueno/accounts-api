import type { ListAccountsQuery } from '../dto/ListAccountsQuery';
import { AccountFilterMapper } from '../dto/mappers/AccountFilterMapper';
import type { AccountRepository } from '../ports/AccountRepository';

export class ListAccountsUseCase {
  constructor(private accountRepository: AccountRepository) {}

  async execute(query: ListAccountsQuery) {
    const filter = AccountFilterMapper.fromQuery(query);
    return this.accountRepository.findAll(filter);
  }
}
