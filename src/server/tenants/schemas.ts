import { z } from "zod";

const emptyToUndefined = (val: unknown) =>
  typeof val === "string" && val.trim() === "" ? undefined : val;

const optionalTrimmed = (max: number) =>
  z.preprocess(emptyToUndefined, z.string().trim().max(max).optional());

const optionalDni = z.preprocess(
  emptyToUndefined,
  z
    .string()
    .trim()
    .regex(/^\d{6,9}$/, "DNI debe tener entre 6 y 9 dígitos")
    .optional()
);

const optionalCuit = z.preprocess(
  emptyToUndefined,
  z
    .string()
    .trim()
    .regex(/^\d{2}-?\d{8}-?\d$/, "CUIT inválido (ej: 20-12345678-9)")
    .optional()
);

const optionalEmail = z.preprocess(
  emptyToUndefined,
  z.email("Email inválido").optional()
);

export const tenantCreateSchema = z.object({
  full_name: z.string().trim().min(2, "Nombre muy corto").max(200),
  dni: optionalDni,
  cuit: optionalCuit,
  phone: optionalTrimmed(40),
  email: optionalEmail,
});

export const tenantUpdateSchema = tenantCreateSchema.extend({
  id: z.string().uuid(),
});

export const tenantIdSchema = z.object({
  id: z.string().uuid(),
});

export type TenantCreateInput = z.infer<typeof tenantCreateSchema>;
export type TenantUpdateInput = z.infer<typeof tenantUpdateSchema>;

export type Tenant = {
  id: string;
  owner_id: string;
  full_name: string;
  dni: string | null;
  cuit: string | null;
  phone: string | null;
  email: string | null;
  pin: string | null;
  created_at: string;
  updated_at: string;
};
