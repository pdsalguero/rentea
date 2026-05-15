import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Property } from "./schemas";

export async function listProperties(): Promise<Property[]> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("properties")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);
  return (data ?? []) as Property[];
}

export async function getProperty(id: string): Promise<Property | null> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("properties")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return (data as Property | null) ?? null;
}

export async function insertProperty(
  ownerId: string,
  values: Omit<Property, "id" | "owner_id" | "created_at" | "updated_at">
) {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("properties")
    .insert({ ...values, owner_id: ownerId })
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data as Property;
}

export async function updatePropertyRow(
  id: string,
  values: Partial<Omit<Property, "id" | "owner_id" | "created_at" | "updated_at">>
) {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("properties")
    .update(values)
    .eq("id", id)
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data as Property;
}

export async function deletePropertyRow(id: string) {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("properties").delete().eq("id", id);
  if (error) throw new Error(error.message);
}
