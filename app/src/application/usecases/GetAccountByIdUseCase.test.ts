import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Account, AccountStatus } from '../../domain/entities/Account';
import type { GetAccountByIdQuery } from '../dto/GetAccountByIdQuery';
import { NotFoundError } from '../errors/NotFoundError';
import type { AccountRepository } from '../ports/AccountRepository';
import { GetAccountByIdUseCase } from './GetAccountByIdUseCase';

describe('GetAccountByIdUseCase', () => {
  let accountRepository: AccountRepository;
  let useCase: GetAccountByIdUseCase;

  const query: GetAccountByIdQuery = { accountId: 'id-1' };

  beforeEach(() => {
    accountRepository = {
      save: vi.fn(),
      update: vi.fn(),
      findAll: vi.fn(),
      findById: vi.fn(),
    };
    useCase = new GetAccountByIdUseCase(accountRepository);
  });

  it('returns the account when found', async () => {
    const account = new Account('id-1', 'customer-1', '12345', '0001', AccountStatus.ACTIVE, new Date());
    vi.mocked(accountRepository.findById).mockResolvedValue(account);

    const result = await useCase.execute(query);

    expect(accountRepository.findById).toHaveBeenCalledWith(query.accountId);
    expect(result).toBe(account);
  });

  it('throws NotFoundError when the account does not exist', async () => {
    vi.mocked(accountRepository.findById).mockResolvedValue(null);

    await expect(useCase.execute(query)).rejects.toThrow(NotFoundError);
  });
});
