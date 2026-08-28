import { z } from 'zod';
import { BranchSchema } from './schemas/BranchSchema';

export const ListAccountsQuerySchema = z.object({
  customerId: z.uuid().optional(),
  branch: BranchSchema.optional(),
  status: z.string().optional(),

  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
});

export type ListAccountsQuery = z.infer<typeof ListAccountsQuerySchema>;

export interface AccountFilters {
  customerId?: string;
  branch?: string;
  status?: string;
  offset: number;
  limit: number;
}
