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

/**
 * Untyped view of the same authenticated (RLS-bound) client, for tables/columns added after the
 * generated types were last refreshed (agenda_events, organizations quote settings).
 * Remove once src/integrations/supabase/types.ts is regenerated.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function loose(client: SupabaseClient<Database>): SupabaseClient<any> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return client as unknown as SupabaseClient<any>;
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
