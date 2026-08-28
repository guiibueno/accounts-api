import { Account } from '../../domain/entities/Account';
import type { AccountFilters } from '../dto/ListAccountsQuery';

export interface AccountRepository {
  save(account: Account): Promise<Account | null>;
  update(account: Account): Promise<void>;
  findAll(filters: AccountFilters): Promise<Account[]>;
  findById(id: string): Promise<Account | null>;
}
