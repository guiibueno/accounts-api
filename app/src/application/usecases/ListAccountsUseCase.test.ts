import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Account, AccountStatus } from '../../domain/entities/Account';
import type { ListAccountsQuery } from '../dto/ListAccountsQuery';
import type { AccountRepository } from '../ports/AccountRepository';
import { ListAccountsUseCase } from './ListAccountsUseCase';

describe('ListAccountsUseCase', () => {
  let accountRepository: AccountRepository;
  let useCase: ListAccountsUseCase;

  beforeEach(() => {
    accountRepository = {
      save: vi.fn(),
      update: vi.fn(),
      findAll: vi.fn(),
      findById: vi.fn(),
    };
    useCase = new ListAccountsUseCase(accountRepository);
  });

  it('maps a minimal query (page/limit only) into a filter with computed offset and no optional fields', async () => {
    const query: ListAccountsQuery = { page: 2, limit: 10 };
    vi.mocked(accountRepository.findAll).mockResolvedValue([]);

    await useCase.execute(query);

    expect(accountRepository.findAll).toHaveBeenCalledWith({
      limit: 10,
      offset: 10,
    });
  });

  it('includes customerId, branch and status in the filter when present', async () => {
    const query: ListAccountsQuery = {
      page: 1,
      limit: 20,
      customerId: 'customer-1',
      branch: '0001',
      status: 'ACTIVE',
    };
    vi.mocked(accountRepository.findAll).mockResolvedValue([]);

    await useCase.execute(query);

    expect(accountRepository.findAll).toHaveBeenCalledWith({
      limit: 20,
      offset: 0,
      customerId: 'customer-1',
      branch: '0001',
      status: 'ACTIVE',
    });
  });

  it('returns exactly what the repository resolves', async () => {
    const query: ListAccountsQuery = { page: 1, limit: 20 };
    const accounts = [
      new Account('id-1', 'customer-1', '12345', '0001', AccountStatus.ACTIVE, new Date()),
    ];
    vi.mocked(accountRepository.findAll).mockResolvedValue(accounts);

    const result = await useCase.execute(query);

    expect(result).toBe(accounts);
  });

  it('propagates an error from the repository', async () => {
    const query: ListAccountsQuery = { page: 1, limit: 20 };
    const error = new Error('query failed');
    vi.mocked(accountRepository.findAll).mockRejectedValue(error);

    await expect(useCase.execute(query)).rejects.toThrow(error);
  });
});
