export interface AccountNumberGenerator {
  generate(branch: string): Promise<string>;
}
