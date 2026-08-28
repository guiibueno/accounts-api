import z from 'zod';

export const GetAccountByIdQuerySchema = z.object({
  accountId: z.uuid(),
});

export type GetAccountByIdQuery = z.infer<typeof GetAccountByIdQuerySchema>;
