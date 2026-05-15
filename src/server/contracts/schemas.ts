import { z } from "zod";

export const modalityEnum = z.enum(["residential", "commercial", "short_stay"]);
export const adjustmentKindEnum = z.enum([
  "fixed_rate",
  "ipc",
  "icl",
  "uva",
  "manual",
]);
export const lateFeeKindEnum = z.enum(["daily_rate", "flat", "none"]);
export const currencyEnum = z.enum(["ARS", "USD"]);
export const contractStatusEnum = z.enum([
  "draft",
  "active",
  "ended",
  "cancelled",
]);

export const contractCreateSchema = z.object({
  property_id: z.string().uuid(),
  tenant_id: z.string().uuid(),
  modality: modalityEnum.default("residential"),
  start_date: z.string().date(),
  end_date: z.string().date(),
  base_amount: z.number().positive(),
  currency: currencyEnum.default("ARS"),
  payment_day: z.number().int().min(1).max(28).default(1),
  adjustment_kind: adjustmentKindEnum.default("manual"),
  adjustment_frequency_months: z
    .union([z.literal(1), z.literal(3), z.literal(4), z.literal(6), z.literal(12)])
    .default(6),
  fixed_rate_pct: z.number().min(0).max(1000).optional(),
  late_fee_kind: lateFeeKindEnum.default("daily_rate"),
  late_fee_value: z.number().min(0).default(0),
  grace_period_days: z.number().int().min(0).max(30).default(0),
  notes: z.string().max(2000).optional(),
});

export type ContractCreateInput = z.infer<typeof contractCreateSchema>;
