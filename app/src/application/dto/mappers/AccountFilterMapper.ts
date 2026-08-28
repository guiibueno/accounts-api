import type { AccountFilters, ListAccountsQuery } from '../ListAccountsQuery';

export class AccountFilterMapper {
  static fromQuery(query: ListAccountsQuery): AccountFilters {
    console.log(query);
    const filter: AccountFilters = {
      limit: query.limit,
      offset: (query.page - 1) * query.limit,
    };

    if (query.customerId) {
      filter.customerId = query.customerId;
    }

    if (query.branch) {
      filter.branch = query.branch;
    }

    if (query.status) {
      filter.status = query.status;
    }

    return filter;
  }
}
