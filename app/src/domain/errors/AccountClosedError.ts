export class AccountClosedError extends Error {
  constructor() {
    super('Account is closed');
  }
}
