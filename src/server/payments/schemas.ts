import { z } from "zod";

export const paymentStatusEnum = z.enum([
  "pending",
  "partial",
  "paid",
  "overdue",
  "cancelled",
]);

export const paymentRecordSchema = z.object({
  payment_id: z.string().uuid(),
  paid_amount: z.number().positive(),
  paid_at: z.string().datetime().optional(),
  payment_method: z.string().max(60).optional(),
  notes: z.string().max(500).optional(),
});

export type PaymentRecordInput = z.infer<typeof paymentRecordSchema>;
