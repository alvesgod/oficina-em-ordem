// Opt-in real Supabase tests: dedicated temporary tenants; never use production rows.
import { randomUUID } from 'node:crypto';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const enabled = process.env['RUN_SERVICE_ORDER_DB_TESTS'] === '1';
type Fixture = { userId: string; organizationId: string; customerId: string; vehicleId: string; client: SupabaseClient };
const fixtures: Fixture[] = [];
const users: string[] = [];
const organizations: string[] = [];
let admin: SupabaseClient;
let baselineIds: string[] = [];

describe.skipIf(!enabled)('PostgreSQL service order rules', () => {
  beforeAll(async () => {
    const url = process.env['SUPABASE_URL'];
    const key = process.env['SUPABASE_SERVICE_ROLE_KEY'];
    const publicKey = process.env['VITE_SUPABASE_PUBLISHABLE_KEY'] ?? process.env['SUPABASE_PUBLISHABLE_KEY'];
    if (!url || !key || !publicKey) throw new Error('Missing test environment configuration');
    admin = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
    const baseline = await admin.from('service_orders').select('id');
    if (baseline.error) throw baseline.error;
    baselineIds = baseline.data.map(row => row.id).sort();
    for (let i = 0; i < 2; i++) {
      const email = `order-test-${randomUUID()}@example.com`;
      const password = `${randomUUID()}Aa1!`;
      const created = await admin.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { name: 'Database test', shop_name: 'Temporary order test', plan_code: 'trial' } });
      if (created.error || !created.data.user) throw new Error('Temporary account creation failed');
      const userId = created.data.user.id;
      users.push(userId);
      const membership = await admin.from('organization_members').select('organization_id').eq('user_id', userId).single();
      if (membership.error) throw membership.error;
      const organizationId = membership.data.organization_id;
      organizations.push(organizationId);
      const client = createClient(url, publicKey, { auth: { persistSession: false, autoRefreshToken: false } });
      const signedIn = await client.auth.signInWithPassword({ email, password });
      if (signedIn.error) throw new Error('Temporary account sign-in failed');
      const customer = await client.from('customers').insert({ organization_id: organizationId, name: 'Temporary customer' }).select('id').single();
      if (customer.error) throw customer.error;
      const vehicle = await client.from('vehicles').insert({ organization_id: organizationId, customer_id: customer.data.id, plate: 'TST1A23' }).select('id').single();
      if (vehicle.error) throw vehicle.error;
      fixtures.push({ userId, organizationId, customerId: customer.data.id, vehicleId: vehicle.data.id, client });
    }
  }, 60000);

  afterAll(async () => {
    if (!admin) return;
    for (const org of organizations) {
      for (const table of ['service_order_items', 'service_orders', 'vehicles', 'customers', 'audit_logs', 'subscriptions', 'organization_members']) {
        const result = await admin.from(table).delete().eq('organization_id', org);
        if (result.error) throw result.error;
      }
      const removed = await admin.from('organizations').delete().eq('id', org);
      if (removed.error) throw removed.error;
    }
    for (const user of users) {
      const removed = await admin.auth.admin.deleteUser(user);
      if (removed.error) throw removed.error;
    }
    const final = await admin.from('service_orders').select('id');
    if (final.error) throw final.error;
    expect(final.data.map(row => row.id).sort()).toEqual(baselineIds);
  }, 60000);

  function fixture(index = 0) {
    const value = fixtures[index];
    if (!value) throw new Error('Fixture not initialized');
    return value;
  }
  function payload(f: Fixture, extra: Record<string, unknown> = {}) {
    return { organization_id: f.organizationId, customer_id: f.customerId, vehicle_id: f.vehicleId, ...extra };
  }
  async function order(f: Fixture, extra: Record<string, unknown> = {}) {
    const result = await f.client.from('service_orders').insert(payload(f, extra)).select('*').single();
    if (result.error) throw result.error;
    return result.data;
  }

  it('starts at 1 independently in two organizations and defaults to draft', async () => {
    for (const f of fixtures) {
      const row = await order(f);
      expect(row.number).toBe(1);
      expect(row.status).toBe('draft');
    }
  });
  it('assigns the next number 2 for both organizations', async () => {
    for (const f of fixtures) expect((await order(f)).number).toBe(2);
  });
  it('serializes 12 concurrent authenticated creations without duplicates', async () => {
    const rows = await Promise.all(Array.from({ length: 12 }, () => order(fixture())));
    expect(rows.map(row => row.number).sort((a, b) => a - b)).toEqual([3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14]);
  }, 30000);
  it('ignores a frontend-chosen number on insert', async () => {
    expect((await order(fixture(), { number: 999999 })).number).toBe(15);
  });
  it('rejects frontend attempts to renumber an existing order', async () => {
    const f = fixture();
    const changed = await f.client.from('service_orders').update({ number: 900 }).eq('organization_id', f.organizationId).eq('number', 15);
    expect(changed.error?.code).toBe('42501');
    const saved = await f.client.from('service_orders').select('number').eq('organization_id', f.organizationId).eq('number', 15).single();
    expect(saved.data?.number).toBe(15);
  });
  it('rejects frontend counter manipulation', async () => {
    const f = fixture();
    const changed = await f.client.from('organizations').update({ service_order_last_number: 500 }).eq('id', f.organizationId);
    expect(changed.error?.code).toBe('42501');
    const saved = await f.client.from('organizations').select('service_order_last_number').eq('id', f.organizationId).single();
    expect(saved.data?.service_order_last_number).toBe(15);
  });
  for (const status of ['draft', 'awaiting_approval', 'approved', 'in_progress', 'completed', 'delivered', 'cancelled']) {
    it(`accepts ${status} on creation and updates`, async () => {
      const f = fixture(1);
      const row = await order(f, { status });
      expect(row.status).toBe(status);
      const result = await f.client.from('service_orders').update({ status }).eq('id', row.id).select('status').single();
      expect(result.error).toBeNull();
      expect(result.data?.status).toBe(status);
    });
  }
  it('rejects invalid and legacy statuses and rolls back failed numbering', async () => {
    const f = fixture();
    for (const status of ['invalid', 'orcamento', 'aprovada', 'em_execucao', 'concluida', 'entregue', 'cancelada']) {
      const failed = await f.client.from('service_orders').insert(payload(f, { status }));
      expect(failed.error?.code).toBe('23514');
    }
    expect((await order(f)).number).toBe(16);
    const changed = await f.client.from('service_orders').update({ status: 'invalid' }).eq('organization_id', f.organizationId).eq('number', 16);
    expect(changed.error?.code).toBe('23514');
  });
  it('never reuses a deleted committed number', async () => {
    const f = fixture();
    const removed = await f.client.from('service_orders').delete().eq('organization_id', f.organizationId).eq('number', 16);
    expect(removed.error).toBeNull();
    expect((await order(f)).number).toBe(17);
  });

  it('saves new customer, vehicle and categorized items atomically', async () => {
    const f = fixture();
    const result = await f.client.rpc('save_service_order', { payload: {
      customer_id: null, vehicle_id: null, customer: { name: 'Cliente transacional', phone: '11987654321', document: '', email: '' },
      vehicle: { plate: 'NEW1B23', make: 'Fiat', model: 'Uno', year: 2015, mileage: 50000 },
      complaint: 'Ruído no motor', diagnosis: 'Troca de filtro', notes: 'Retirar à tarde', status: 'awaiting_approval', discount: 15,
      items: [{ category: 'labor', description: 'Mão de obra', quantity: 2, unit_price: 80 }, { category: 'part', description: 'Filtro', quantity: 1, unit_price: 45 }],
    } });
    expect(result.error).toBeNull();
    const row = await f.client.from('service_orders').select('*,service_order_items(*)').eq('id', result.data).single();
    expect(row.data?.number).toBe(18);
    expect(row.data?.customer_snapshot.name).toBe('Cliente transacional');
    expect(row.data?.vehicle_snapshot.plate).toBe('NEW1B23');
    expect(row.data?.service_order_items).toHaveLength(2);
    expect(row.data?.discount).toBe(15);
  });
  it('rejects cross-organization order reads and writes through RPC', async () => {
    const own = fixture(), other = fixture(1);
    const hidden = await own.client.from('service_orders').select('id').eq('organization_id', other.organizationId);
    expect(hidden.data).toEqual([]);
    const rejected = await own.client.rpc('save_service_order', { payload: { customer_id: other.customerId, vehicle_id: other.vehicleId, complaint: '', diagnosis: '', notes: '', status: 'draft', discount: 0, items: [] } });
    expect(rejected.error).not.toBeNull();
  });
  it('edits preserve snapshots, numbering and reject stale revisions', async () => {
    const f = fixture();
    const saved = await f.client.from('service_orders').select('*').eq('organization_id', f.organizationId).eq('number', 18).single();
    const row = saved.data; expect(row).toBeTruthy();
    if (!row) throw new Error('Missing order');
    await f.client.from('customers').update({ name: 'Nome novo no CRM' }).eq('id', row.customer_id);
    const data = { id: row.id, revision: row.revision, complaint: row.complaint, diagnosis: 'Diagnóstico atualizado', notes: '', status: 'approved', discount: 10, items: [{ category: 'service', description: 'Revisão completa', quantity: 1, unit_price: 250 }] };
    const edit = await f.client.rpc('save_service_order', { payload: data });
    expect(edit.error).toBeNull();
    const readback = await f.client.from('service_orders').select('*,service_order_items(*)').eq('id', row.id).single();
    expect(readback.data?.number).toBe(18);
    expect(readback.data?.customer_snapshot.name).toBe('Cliente transacional');
    expect(readback.data?.diagnosis).toBe('Diagnóstico atualizado');
    expect(readback.data?.revision).toBe(row.revision + 1);
    expect(readback.data?.service_order_items).toHaveLength(1);
    console.log('edit-done', edit.error);
    const stale = await f.client.rpc('save_service_order', { payload: data });
    expect(stale.error?.code).toBe('40001');
  }, 30000);
});