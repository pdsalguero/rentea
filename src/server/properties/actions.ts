"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  propertyCreateSchema,
  propertyUpdateSchema,
  propertyIdSchema,
} from "./schemas";
import {
  insertProperty,
  updatePropertyRow,
  deletePropertyRow,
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

export async function createProperty(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const parsed = propertyCreateSchema.safeParse({
    alias: formData.get("alias"),
    street: formData.get("street"),
    number: formData.get("number"),
    unit: formData.get("unit"),
    city: formData.get("city"),
    province: formData.get("province"),
    postal_code: formData.get("postal_code"),
    notes: formData.get("notes"),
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
    await insertProperty(ownerId, {
      alias: parsed.data.alias,
      street: parsed.data.street ?? null,
      number: parsed.data.number ?? null,
      unit: parsed.data.unit ?? null,
      city: parsed.data.city ?? null,
      province: parsed.data.province ?? null,
      postal_code: parsed.data.postal_code ?? null,
      notes: parsed.data.notes ?? null,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Error al guardar";
    return { status: "error", message };
  }

  revalidatePath("/propiedades");
  redirect("/propiedades");
}

export async function updateProperty(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const parsed = propertyUpdateSchema.safeParse({
    id: formData.get("id"),
    alias: formData.get("alias"),
    street: formData.get("street"),
    number: formData.get("number"),
    unit: formData.get("unit"),
    city: formData.get("city"),
    province: formData.get("province"),
    postal_code: formData.get("postal_code"),
    notes: formData.get("notes"),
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
    await updatePropertyRow(parsed.data.id, {
      alias: parsed.data.alias,
      street: parsed.data.street ?? null,
      number: parsed.data.number ?? null,
      unit: parsed.data.unit ?? null,
      city: parsed.data.city ?? null,
      province: parsed.data.province ?? null,
      postal_code: parsed.data.postal_code ?? null,
      notes: parsed.data.notes ?? null,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Error al guardar";
    return { status: "error", message };
  }

  revalidatePath("/propiedades");
  revalidatePath(`/propiedades/${parsed.data.id}`);
  redirect(`/propiedades/${parsed.data.id}`);
}

export async function deleteProperty(formData: FormData): Promise<void> {
  const parsed = propertyIdSchema.parse({ id: formData.get("id") });
  await requireUserId();
  await deletePropertyRow(parsed.id);
  revalidatePath("/propiedades");
  redirect("/propiedades");
}
