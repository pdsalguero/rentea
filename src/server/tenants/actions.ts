"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  tenantCreateSchema,
  tenantUpdateSchema,
  tenantIdSchema,
} from "./schemas";
import {
  insertTenant,
  updateTenantRow,
  deleteTenantRow,
} from "./repository";

export type FormState =
  | { status: "idle" }
  | { status: "error"; message: string; fieldErrors?: Record<string, string> }
  | { status: "success" };

async function requireUserId() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  return user.id;
}

function fieldErrorsFromZod(
  issues: readonly { path: readonly PropertyKey[]; message: string }[]
) {
  return issues.reduce<Record<string, string>>((acc, i) => {
    const key = i.path[0];
    if (typeof key === "string" && !acc[key]) acc[key] = i.message;
    return acc;
  }, {});
}

export async function createTenant(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const parsed = tenantCreateSchema.safeParse({
    full_name: formData.get("full_name"),
    dni: formData.get("dni"),
    cuit: formData.get("cuit"),
    phone: formData.get("phone"),
    email: formData.get("email"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Revisá los campos.",
      fieldErrors: fieldErrorsFromZod(parsed.error.issues),
    };
  }

  const ownerId = await requireUserId();

  try {
    await insertTenant(ownerId, {
      full_name: parsed.data.full_name,
      dni: parsed.data.dni ?? null,
      cuit: parsed.data.cuit ?? null,
      phone: parsed.data.phone ?? null,
      email: parsed.data.email ?? null,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Error al guardar";
    return { status: "error", message };
  }

  revalidatePath("/inquilinos");
  redirect("/inquilinos");
}

export async function updateTenant(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const parsed = tenantUpdateSchema.safeParse({
    id: formData.get("id"),
    full_name: formData.get("full_name"),
    dni: formData.get("dni"),
    cuit: formData.get("cuit"),
    phone: formData.get("phone"),
    email: formData.get("email"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Revisá los campos.",
      fieldErrors: fieldErrorsFromZod(parsed.error.issues),
    };
  }

  await requireUserId();

  try {
    await updateTenantRow(parsed.data.id, {
      full_name: parsed.data.full_name,
      dni: parsed.data.dni ?? null,
      cuit: parsed.data.cuit ?? null,
      phone: parsed.data.phone ?? null,
      email: parsed.data.email ?? null,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Error al guardar";
    return { status: "error", message };
  }

  revalidatePath("/inquilinos");
  revalidatePath(`/inquilinos/${parsed.data.id}`);
  redirect(`/inquilinos/${parsed.data.id}`);
}

export async function deleteTenant(formData: FormData): Promise<void> {
  const parsed = tenantIdSchema.parse({ id: formData.get("id") });
  await requireUserId();
  await deleteTenantRow(parsed.id);
  revalidatePath("/inquilinos");
  redirect("/inquilinos");
}
