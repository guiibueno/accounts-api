import z from 'zod';

export const BranchSchema = z.string().regex(/^\d{4}$/, 'Branch must contain exactly 4 digits');
