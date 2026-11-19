import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { calculateOrder, customerSchema, vehicleSchema, orderSearchSchema, saveOrderSchema } from './service-orders';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';

async function membership(client: SupabaseClient<Database>, userId: string) {
  const result = await client.from('organization_members').select('organization_id,role').eq('user_id', userId).single();
  if (result.error) throw new Error('Oficina não encontrada');
  return result.data;
}
function snapshotCustomer(value: unknown) {
  const row = value as Record<string, unknown>;
  return customerSchema.parse({ name: row['name'] ?? '', document: row['document'] ?? '', phone: row['phone'] ?? '', email: row['email'] ?? '' });
}
function snapshotVehicle(value: unknown) {
  const row = value as Record<string, unknown>;
  return vehicleSchema.parse({ plate: row['plate'] ?? '', make: row['make'] ?? '', model: row['model'] ?? '', year: row['year'] ?? null, mileage: row['mileage'] ?? null });
}
export const getOrderCatalog = createServerFn({ method: 'GET' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const member = await membership(context.supabase, context.userId);
  const [customers, vehicles, access] = await Promise.all([
    context.supabase.from('customers').select('id,name,document,phone,email').eq('organization_id', member.organization_id).order('name').limit(1000),
    context.supabase.from('vehicles').select('id,customer_id,plate,make,model,year,mileage').eq('organization_id', member.organization_id).order('plate').limit(1000),
    context.supabase.rpc('service_order_access'),
  ]);
  if (customers.error || vehicles.error || access.error) throw new Error('Não foi possível carregar clientes e veículos');
  return { customers: customers.data, vehicles: vehicles.data, advanced: access.data === true, role: member.role };
});
export const listOrders = createServerFn({ method: 'GET' }).middleware([requireSupabaseAuth]).inputValidator((input: unknown) => orderSearchSchema.parse(input)).handler(async ({ data, context }) => {
  const member = await membership(context.supabase, context.userId);
  const access = await context.supabase.rpc('service_order_access');
  if (access.error) throw new Error('Não foi possível conferir seu plano');
  if ((data.from || data.until) && !access.data) throw new Error('Filtros por data disponíveis no Profissional');
  let query = context.supabase.from('service_orders').select('id,number,status,created_at,updated_at,discount,customer_snapshot,vehicle_snapshot,service_order_items(quantity,unit_price)', { count: 'exact' }).eq('organization_id', member.organization_id);
  if (data.status !== 'all') query = query.eq('status', data.status);
  if (data.from) query = query.gte('created_at', `${data.from}T00:00:00-03:00`);
  if (data.until) query = query.lte('created_at', `${data.until}T23:59:59.999-03:00`);
  if (data.q) {
    const term = data.q.replace(/[,%()\\"']/g, ' ').trim();
    if (term) query = /^#?\d+$/.test(term) ? query.eq('number', Number(term.replace('#', ''))) : query.or(`customer_snapshot->>name.ilike.%${term}%,vehicle_snapshot->>plate.ilike.%${term.toUpperCase().replace('-', '')}%`);
  }
  const result = await query.order('created_at', { ascending: false }).range((data.page - 1) * 20, data.page * 20 - 1);
  if (result.error) throw new Error('Não foi possível carregar as ordens');
  return { rows: result.data.map(row => ({ ...row, customer: snapshotCustomer(row.customer_snapshot), vehicle: snapshotVehicle(row.vehicle_snapshot), total: calculateOrder(row.service_order_items, row.discount).total })), count: result.count ?? 0, advanced: access.data === true };
});
export const getOrder = createServerFn({ method: 'GET' }).middleware([requireSupabaseAuth]).inputValidator((input: unknown) => z.object({ id: z.string().uuid() }).parse(input)).handler(async ({ data, context }) => {
  const member = await membership(context.supabase, context.userId);
  const result = await context.supabase.from('service_orders').select('id,organization_id,customer_id,vehicle_id,number,status,created_at,updated_at,complaint,diagnosis,notes,discount,revision,customer_snapshot,vehicle_snapshot,service_order_items(id,category,description,quantity,unit_price,position)').eq('organization_id', member.organization_id).eq('id', data.id).maybeSingle();
  if (result.error) throw new Error('Não foi possível carregar a ordem');
  if (!result.data) throw new Error('Ordem não encontrada nesta oficina');
  const [shop, access] = await Promise.all([context.supabase.from('organizations').select('name,legal_name,document,phone,address,logo_data').eq('id', member.organization_id).single(), context.supabase.rpc('service_order_access')]);
  if (shop.error || access.error) throw new Error('Não foi possível carregar os dados da oficina');
  const row = result.data;
  const items = row.service_order_items.sort((a, b) => a.position - b.position);
  return { ...row, customer: snapshotCustomer(row.customer_snapshot), vehicle: snapshotVehicle(row.vehicle_snapshot), items, totals: calculateOrder(items, row.discount), shop: shop.data, advanced: access.data === true };
});
export const getOrderAudit = createServerFn({ method: 'GET' }).middleware([requireSupabaseAuth]).inputValidator((input: unknown) => z.object({ id: z.string().uuid() }).parse(input)).handler(async ({ data, context }) => {
  const member = await membership(context.supabase, context.userId);
  const access = await context.supabase.rpc('service_order_access');
  if (access.error || !access.data) throw new Error('Histórico detalhado disponível no Profissional');
  const result = await context.supabase.from('service_orders').select('change_history').eq('organization_id', member.organization_id).eq('id', data.id).single();
  if (result.error) throw new Error('Não foi possível carregar o histórico');
  return result.data.change_history;
});
export const saveOrder = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator((input: unknown) => saveOrderSchema.parse(input)).handler(async ({ data, context }) => {
  await membership(context.supabase, context.userId);
  const result = await context.supabase.rpc('save_service_order', { payload: JSON.parse(JSON.stringify(data)) });
  if (result.error) {
    if (result.error.code === '40001') throw new Error('Esta ordem foi alterada por outra pessoa. Atualize a página antes de salvar.');
    if (result.error.code === '23505') throw new Error('Cliente ou placa já cadastrados. Selecione o cadastro existente.');
    throw new Error('Não foi possível salvar a ordem. Confira os dados e tente novamente.');
  }
  return { id: result.data };
});
export const saveOrderLogo = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator((input: unknown) => z.object({ logo: z.string().max(700000).regex(/^data:image\/(png|jpeg);base64,[A-Za-z0-9+/=]+$/).nullable() }).parse(input)).handler(async ({ data, context }) => {
  const member = await membership(context.supabase, context.userId);
  if (!['owner', 'admin'].includes(member.role)) throw new Error('Somente gestores podem alterar o logotipo');
  const result = await context.supabase.from('organizations').update({ logo_data: data.logo }).eq('id', member.organization_id);
  if (result.error) throw new Error('Não foi possível salvar o logotipo');
  return { saved: true };
});
export type OrderDetail = Awaited<ReturnType<typeof getOrder>>;