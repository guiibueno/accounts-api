import { Account } from '../../../../domain/entities/Account';
import { AccountModel } from '../models/AccountModel';

export class AccountMapper {
  static toDomain(model: AccountModel): Account {
    return new Account(
      model.id,
      model.customerId,
      model.number,
      model.branch,
      model.status,
      model.createdAt,
    );
  }

  static toPersistence(account: Account) {
    return {
      id: account.id,
      customerId: account.customerId,
      number: account.number,
      branch: account.branch,
      status: account.status,
    };
  }
}
