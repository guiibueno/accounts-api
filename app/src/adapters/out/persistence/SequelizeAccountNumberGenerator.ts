import { QueryTypes, type Sequelize } from 'sequelize';
import type { AccountNumberGenerator } from '../../../application/ports/AccountNumberGenerator';

interface NextvalRow {
  number: string;
}

export class SequelizeAccountNumberGenerator implements AccountNumberGenerator {
  constructor(private readonly sequelize: Sequelize) {}

  async generate(): Promise<string> {
    const rows = await this.sequelize.query<NextvalRow>(
      `SELECT nextval('account_number_seq') as number;`,
      { type: QueryTypes.SELECT },
    );

    return String(rows[0]!.number);
  }
}
