import type { AccountRepository } from '../../../application/ports/AccountRepository';
import type { Account } from '../../../domain/entities/Account';
import { AccountModel } from './models/AccountModel';
import { AccountMapper } from './mappers/AccountMapper';
import type { AccountFilters } from '../../../application/dto/ListAccountsQuery';

export class SequelizeAccountRepository implements AccountRepository {
  async findAll(filters: AccountFilters): Promise<Account[]> {
    const where: Record<string, unknown> = {};

    if (filters.customerId) {
      where.customerId = filters.customerId;
    }

    if (filters.branch) {
      where.branch = filters.branch;
    }

    if (filters.status) {
      where.status = filters.status;
    }

    const models = await AccountModel.findAll({
      where,
      offset: filters.offset,
      limit: filters.limit,
    });

    return models.map((model) => AccountMapper.toDomain(model));
  }

  async save(account: Account): Promise<Account | null> {
    const created = await AccountModel.create(AccountMapper.toPersistence(account));

    return AccountMapper.toDomain(created);
  }

  async update(account: Account): Promise<void> {
    const persistence = AccountMapper.toPersistence(account);

    await AccountModel.update(persistence, {
      where: { id: account.id },
    });
  }

  async findById(id: string): Promise<Account | null> {
    const model = await AccountModel.findByPk(id);

    if (!model) {
      return null;
    }

    return AccountMapper.toDomain(model);
  }
}
