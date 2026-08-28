import { AccountController } from './adapters/in/http/v1/AccountController';
import { Database } from './adapters/out/persistence/config/Database';
import { SequelizeAccountNumberGenerator } from './adapters/out/persistence/SequelizeAccountNumberGenerator';
import { SequelizeAccountRepository } from './adapters/out/persistence/SequelizeAccountRepository';
import { KafkaProducer } from './adapters/out/kafka/KafkaProducer';
import { CloseAccountUseCase } from './application/usecases/CloseAccountUseCase';
import { CreateAccountUseCase } from './application/usecases/CreateAccountUseCase';
import { GetAccountByIdUseCase } from './application/usecases/GetAccountByIdUseCase';
import { ListAccountsUseCase } from './application/usecases/ListAccountsUseCase';
import type { Broker } from './adapters/out/kafka/config/Broker';

export function buildContainer(database: Database, broker: Broker) {
  const sequelize = database.connection;

  const kafkaProducer = new KafkaProducer(broker);
  const accountRepository = new SequelizeAccountRepository();
  const accountNumberGenerator = new SequelizeAccountNumberGenerator(sequelize);

  const createAccountUseCase = new CreateAccountUseCase(
    accountRepository,
    kafkaProducer,
    accountNumberGenerator,
  );
  const listAccountsUseCase = new ListAccountsUseCase(accountRepository);
  const getAccountByIdUseCase = new GetAccountByIdUseCase(accountRepository);
  const closeAccountUseCase = new CloseAccountUseCase(accountRepository, kafkaProducer);

  const accountController = new AccountController(
    createAccountUseCase,
    listAccountsUseCase,
    getAccountByIdUseCase,
    closeAccountUseCase,
  );

  return {
    accountController,
  };
}
