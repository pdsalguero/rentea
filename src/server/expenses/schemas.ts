import { z } from "zod";

export const expenseCreateSchema = z.object({
  property_id: z.string().uuid().optional(),
  contract_id: z.string().uuid().optional(),
  category: z.string().min(1).max(80),
  amount: z.number().positive(),
  paid_on: z.string().date().optional(),
  description: z.string().max(500).optional(),
  receipt_url: z.string().url().optional(),
});

export type ExpenseCreateInput = z.infer<typeof expenseCreateSchema>;
