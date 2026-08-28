import { Sequelize } from 'sequelize';
import { initAccountModels } from '../models/AccountModel';
import { env } from '../../../../env';

export class Database {
  public readonly connection: Sequelize;

  constructor() {
    this.connection = new Sequelize(env.database.name, env.database.user, env.database.password, {
      host: env.database.host,
      port: env.database.port,
      dialect: 'postgres',
      logging: false,
    });
  }

  async connect(): Promise<void> {
    initAccountModels(this.connection);
    await this.connection.authenticate();
  }

  async disconnect(): Promise<void> {
    await this.connection.close();
  }
}
