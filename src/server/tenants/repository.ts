import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Tenant } from "./schemas";

export async function listTenants(): Promise<Tenant[]> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("tenants")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);
  return (data ?? []) as Tenant[];
}

export async function getTenant(id: string): Promise<Tenant | null> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("tenants")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return (data as Tenant | null) ?? null;
}

export async function insertTenant(
  ownerId: string,
  values: Omit<Tenant, "id" | "owner_id" | "pin" | "created_at" | "updated_at">
) {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("tenants")
    .insert({ ...values, owner_id: ownerId })
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data as Tenant;
}

export async function updateTenantRow(
  id: string,
  values: Partial<Omit<Tenant, "id" | "owner_id" | "pin" | "created_at" | "updated_at">>
) {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("tenants")
    .update(values)
    .eq("id", id)
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data as Tenant;
}

export async function deleteTenantRow(id: string) {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("tenants").delete().eq("id", id);
  if (error) throw new Error(error.message);
}
