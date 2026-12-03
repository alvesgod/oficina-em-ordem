import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

/** Resolves the caller's single organization from membership. Never trust organization_id from the browser. */
export async function membership(client: SupabaseClient<Database>, userId: string) {
  const result = await client
    .from("organization_members")
    .select("organization_id,role")
    .eq("user_id", userId)
    .single();
  if (result.error) throw new Error("Oficina não encontrada");
  return result.data;
}

/** Removes characters that would break PostgREST filter syntax in .or()/.ilike(). */
export function searchTerm(value: string) {
  return value
    .replace(/[,%()\\"'*:.]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 60);
}
export const plateTerm = (value: string) => value.toUpperCase().replace(/[^A-Z0-9]/g, "");
