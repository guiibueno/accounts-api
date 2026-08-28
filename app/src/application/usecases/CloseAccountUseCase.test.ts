import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NotFoundError } from '../errors/NotFoundError';
import { AccountClosedError } from '../../domain/errors/AccountClosedError';
import { Account, AccountStatus } from '../../domain/entities/Account';
import type { CloseAccountCommand } from '../dto/CloseAccountCommand';
import type { AccountRepository } from '../ports/AccountRepository';
import type { EventPublisher } from '../ports/EventPublisher';
import { CloseAccountUseCase } from './CloseAccountUseCase';

describe('CloseAccountUseCase', () => {
  let accountRepository: AccountRepository;
  let eventPublisher: EventPublisher;
  let useCase: CloseAccountUseCase;

  const command: CloseAccountCommand = { accountId: 'id-1' };

  const buildAccount = (status: AccountStatus) =>
    new Account('id-1', 'customer-1', '12345', '0001', status, new Date());

  beforeEach(() => {
    accountRepository = {
      save: vi.fn(),
      update: vi.fn(),
      findAll: vi.fn(),
      findById: vi.fn(),
    };
    eventPublisher = { publish: vi.fn() };
    useCase = new CloseAccountUseCase(accountRepository, eventPublisher);
  });

  it('closes an active account, persists it and publishes AccountClosed', async () => {
    const account = buildAccount(AccountStatus.ACTIVE);
    vi.mocked(accountRepository.findById).mockResolvedValue(account);

    const result = await useCase.execute(command);

    expect(account.status).toBe(AccountStatus.CLOSED);
    expect(accountRepository.update).toHaveBeenCalledWith(account);
    expect(eventPublisher.publish).toHaveBeenCalledWith(
      expect.objectContaining({ eventType: 'AccountClosed', account }),
    );
    expect(result).toBe(account);
  });

  it('throws NotFoundError when the account does not exist', async () => {
    vi.mocked(accountRepository.findById).mockResolvedValue(null);

    await expect(useCase.execute(command)).rejects.toThrow(NotFoundError);
    expect(accountRepository.update).not.toHaveBeenCalled();
    expect(eventPublisher.publish).not.toHaveBeenCalled();
  });

  it('propagates AccountClosedError when the account is already closed', async () => {
    const account = buildAccount(AccountStatus.CLOSED);
    vi.mocked(accountRepository.findById).mockResolvedValue(account);

    await expect(useCase.execute(command)).rejects.toThrow(AccountClosedError);
    expect(accountRepository.update).not.toHaveBeenCalled();
    expect(eventPublisher.publish).not.toHaveBeenCalled();
  });

  it('propagates an error from accountRepository.update without publishing', async () => {
    const account = buildAccount(AccountStatus.ACTIVE);
    const error = new Error('update failed');
    vi.mocked(accountRepository.findById).mockResolvedValue(account);
    vi.mocked(accountRepository.update).mockRejectedValue(error);

    await expect(useCase.execute(command)).rejects.toThrow(error);
    expect(eventPublisher.publish).not.toHaveBeenCalled();
  });
});
