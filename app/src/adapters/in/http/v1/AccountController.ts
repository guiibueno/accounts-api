import { type Request, type Response } from 'express';
import type { CreateAccountUseCase } from '../../../../application/usecases/CreateAccountUseCase';
import type { GetAccountByIdUseCase } from '../../../../application/usecases/GetAccountByIdUseCase';
import type { CloseAccountUseCase } from '../../../../application/usecases/CloseAccountUseCase';
import type { ListAccountsUseCase } from '../../../../application/usecases/ListAccountsUseCase';
import { GetAccountByIdQuerySchema } from '../../../../application/dto/GetAccountByIdQuery';
import { CloseAccountCommandSchema } from '../../../../application/dto/CloseAccountCommand';
import { CreateAccountCommandSchema } from '../../../../application/dto/CreateAccountCommand';
import { ListAccountsQuerySchema } from '../../../../application/dto/ListAccountsQuery';

export class AccountController {
  constructor(
    private readonly createAccountUseCase: CreateAccountUseCase,
    private readonly listAccountsUseCase: ListAccountsUseCase,
    private readonly getAccountByIdUseCase: GetAccountByIdUseCase,
    private readonly closeAccountUseCase: CloseAccountUseCase,
  ) {}

  async create(req: Request, res: Response): Promise<void> {
    const command = CreateAccountCommandSchema.parse(req.body);

    const result = await this.createAccountUseCase.execute(command);

    res.status(201).json(result);
  }

  async getAll(req: Request, res: Response): Promise<void> {
    const query = ListAccountsQuerySchema.parse(req.query);
    const result = await this.listAccountsUseCase.execute(query);

    res.status(200).json(result);
  }

  async getById(req: Request, res: Response): Promise<void> {
    const query = GetAccountByIdQuerySchema.parse({
      accountId: req.params.id,
    });
    const result = await this.getAccountByIdUseCase.execute(query);

    res.status(200).json(result);
  }

  update(req: Request, res: Response): void {
    res.status(405).json();
  }

  async delete(req: Request, res: Response): Promise<void> {
    const command = CloseAccountCommandSchema.parse({
      accountId: req.params.id,
    });
    const result = await this.closeAccountUseCase.execute(command);

    res.status(200).json(result);
  }
}
