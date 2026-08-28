import z from 'zod';

export const CloseAccountCommandSchema = z.object({
  accountId: z.uuid(),
});

export type CloseAccountCommand = z.infer<typeof CloseAccountCommandSchema>;
