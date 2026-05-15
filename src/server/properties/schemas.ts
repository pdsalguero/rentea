import { z } from "zod";

const emptyToUndefined = (val: unknown) =>
  typeof val === "string" && val.trim() === "" ? undefined : val;

const optionalTrimmed = (max: number) =>
  z.preprocess(emptyToUndefined, z.string().trim().max(max).optional());

export const propertyCreateSchema = z.object({
  alias: z.string().trim().min(1, "Ponele un alias a la propiedad").max(120),
  street: optionalTrimmed(200),
  number: optionalTrimmed(20),
  unit: optionalTrimmed(20),
  city: optionalTrimmed(120),
  province: optionalTrimmed(120),
  postal_code: optionalTrimmed(20),
  notes: optionalTrimmed(2000),
});

export const propertyUpdateSchema = propertyCreateSchema.extend({
  id: z.string().uuid(),
});

export const propertyIdSchema = z.object({
  id: z.string().uuid(),
});

export type PropertyCreateInput = z.infer<typeof propertyCreateSchema>;
export type PropertyUpdateInput = z.infer<typeof propertyUpdateSchema>;

export type Property = {
  id: string;
  owner_id: string;
  alias: string;
  street: string | null;
  number: string | null;
  unit: string | null;
  city: string | null;
  province: string | null;
  postal_code: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
};
