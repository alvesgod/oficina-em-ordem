import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const shopSetupSchema = z.object({
  name: z.string().trim().min(2).max(120), legal_name: z.string().trim().max(120),
  document: z.string().regex(/^\d{11}$|^\d{14}$/, "Informe CPF ou CNPJ completo"),
  phone: z.string().regex(/^\d{10,11}$/, "Informe telefone com DDD"),
  address: z.object({ cep: z.string().regex(/^\d{8}$/), street: z.string().trim().min(2).max(200), number: z.string().trim().min(1).max(20), complement: z.string().max(120), neighborhood: z.string().trim().min(2).max(120), city: z.string().trim().min(2).max(120), uf: z.string().regex(/^[A-Z]{2}$/) }),
  services: z.array(z.string().max(120)).max(30),
});

export const getOrganization = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const membership = await context.supabase.from("organization_members").select("organization_id,role").eq("user_id", context.userId).single();
  if (membership.error) throw new Error("Oficina não encontrada");
  const organization = await context.supabase.from("organizations").select("*").eq("id", membership.data.organization_id).single();
  if (organization.error) throw new Error("Não foi possível carregar a oficina");
  const subscription = await context.supabase.from("subscriptions").select("status,trial_start,trial_end,plans(name)").eq("organization_id", membership.data.organization_id).maybeSingle();
  return { organization: organization.data, role: membership.data.role, subscription: subscription.data };
});

export const saveOrganization = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input: unknown) => shopSetupSchema.parse(input)).handler(async ({ data, context }) => {
  const membership = await context.supabase.from("organization_members").select("organization_id,role").eq("user_id", context.userId).single();
  if (membership.error || !["owner", "admin"].includes(membership.data.role)) throw new Error("Sem permissão para configurar esta oficina");
  const result = await context.supabase.from("organizations").update({ ...data, setup_completed: true }).eq("id", membership.data.organization_id).select("id").single();
  if (result.error) throw new Error("Não foi possível salvar a oficina");
  return { saved: true };
});
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { defaultQuoteSettings, quoteSettingsSchema, type QuoteSettings } from "./registry";

/** Reads the PDF quote settings; falls back to defaults until the migration is applied. */
export async function readQuoteSettings(client: SupabaseClient<Database>, organizationId: string): Promise<QuoteSettings> {
  const result = await client.from("organizations").select("quote_validity_days,warranty_days,show_signature,quote_footer").eq("id", organizationId).maybeSingle();
  if (result.error || !result.data) return defaultQuoteSettings;
  const parsed = quoteSettingsSchema.safeParse(result.data);
  return parsed.success ? parsed.data : defaultQuoteSettings;
}

export const getShopSettings = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const membership = await context.supabase.from("organization_members").select("organization_id,role").eq("user_id", context.userId).single();
  if (membership.error) throw new Error("Oficina não encontrada");
  const organization = await context.supabase.from("organizations").select("name,legal_name,document,phone,address,services,logo_data").eq("id", membership.data.organization_id).single();
  if (organization.error) throw new Error("Não foi possível carregar a oficina");
  return { organization: organization.data, quote: await readQuoteSettings(context.supabase, membership.data.organization_id), canEdit: ["owner", "admin"].includes(membership.data.role) };
});

export const saveShopSettings = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input: unknown) => z.object({ shop: shopSetupSchema, quote: quoteSettingsSchema }).parse(input)).handler(async ({ data, context }) => {
  const membership = await context.supabase.from("organization_members").select("organization_id,role").eq("user_id", context.userId).single();
  if (membership.error || !["owner", "admin"].includes(membership.data.role)) throw new Error("Somente o dono ou administrador pode alterar a oficina");
  const shop = await context.supabase.from("organizations").update({ ...data.shop, setup_completed: true }).eq("id", membership.data.organization_id).select("id").single();
  if (shop.error) throw new Error("Não foi possível salvar os dados da oficina");
  const quote = await context.supabase.from("organizations").update(data.quote).eq("id", membership.data.organization_id);
  if (quote.error) throw new Error("Dados salvos, mas as opções do orçamento ainda não estão disponíveis (atualização do banco pendente)");
  return { saved: true };
});
