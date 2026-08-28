import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Account, AccountStatus } from '../../domain/entities/Account';
import type { CreateAccountCommand } from '../dto/CreateAccountCommand';
import type { AccountNumberGenerator } from '../ports/AccountNumberGenerator';
import type { AccountRepository } from '../ports/AccountRepository';
import type { EventPublisher } from '../ports/EventPublisher';
import { CreateAccountUseCase } from './CreateAccountUseCase';

describe('CreateAccountUseCase', () => {
  let accountRepository: AccountRepository;
  let eventPublisher: EventPublisher;
  let accountNumberGenerator: AccountNumberGenerator;
  let useCase: CreateAccountUseCase;

  const command: CreateAccountCommand = {
    customerId: 'a1b2c3d4-e5f6-4a5b-8c9d-0e1f2a3b4c5d',
    branch: '0001',
  };

  beforeEach(() => {
    accountRepository = {
      save: vi.fn(),
      update: vi.fn(),
      findAll: vi.fn(),
      findById: vi.fn(),
    };
    eventPublisher = { publish: vi.fn() };
    accountNumberGenerator = { generate: vi.fn() };
    useCase = new CreateAccountUseCase(accountRepository, eventPublisher, accountNumberGenerator);
  });

  it('generates the account number, saves the account and publishes AccountCreated', async () => {
    const savedAccount = new Account(
      'id-1',
      command.customerId,
      '12345',
      command.branch,
      AccountStatus.ACTIVE,
      new Date(),
    );
    vi.mocked(accountNumberGenerator.generate).mockResolvedValue('12345');
    vi.mocked(accountRepository.save).mockResolvedValue(savedAccount);

    const result = await useCase.execute(command);

    expect(accountNumberGenerator.generate).toHaveBeenCalledWith(command.branch);
    expect(accountRepository.save).toHaveBeenCalledWith(
      expect.objectContaining({
        customerId: command.customerId,
        number: '12345',
        branch: command.branch,
        status: AccountStatus.ACTIVE,
      }),
    );
    expect(eventPublisher.publish).toHaveBeenCalledWith(
      expect.objectContaining({ eventType: 'AccountCreated', account: savedAccount }),
    );
    expect(result).toBe(savedAccount);
  });

  it('does not publish an event when save returns null', async () => {
    vi.mocked(accountNumberGenerator.generate).mockResolvedValue('12345');
    vi.mocked(accountRepository.save).mockResolvedValue(null);

    const result = await useCase.execute(command);

    expect(eventPublisher.publish).not.toHaveBeenCalled();
    expect(result).toBeNull();
  });

  it('propagates an error from accountNumberGenerator.generate without saving or publishing', async () => {
    const error = new Error('number generation failed');
    vi.mocked(accountNumberGenerator.generate).mockRejectedValue(error);

    await expect(useCase.execute(command)).rejects.toThrow(error);
    expect(accountRepository.save).not.toHaveBeenCalled();
    expect(eventPublisher.publish).not.toHaveBeenCalled();
  });

  it('propagates an error from accountRepository.save without publishing', async () => {
    const error = new Error('Account already exists');
    vi.mocked(accountNumberGenerator.generate).mockResolvedValue('12345');
    vi.mocked(accountRepository.save).mockRejectedValue(error);

    await expect(useCase.execute(command)).rejects.toThrow(error);
    expect(eventPublisher.publish).not.toHaveBeenCalled();
  });
});
