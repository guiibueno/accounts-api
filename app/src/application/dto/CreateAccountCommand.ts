import z from 'zod';
import { BranchSchema } from './schemas/BranchSchema';

export const CreateAccountCommandSchema = z.object({
  customerId: z.uuid(),
  branch: BranchSchema,
});

export type CreateAccountCommand = z.infer<typeof CreateAccountCommandSchema>;
