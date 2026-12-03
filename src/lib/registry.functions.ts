import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { membership, plateTerm, searchTerm } from "./tenant";
import { calculateOrder } from "./service-orders";
import { customerInput, idInput, listInput, vehicleInput } from "./registry";

const nullable = (value: string) => (value.trim() ? value.trim() : null);
function friendly(error: { code?: string; message?: string }, fallback: string): never {
  if (error.code === "23505")
    throw new Error("Já existe um cadastro com esse CPF/CNPJ ou placa nesta oficina.");
  if (error.code === "23503")
    throw new Error(
      "Este cadastro tem ordens de serviço ligadas a ele e não pode ser excluído nem trocado de dono.",
    );
  throw new Error(fallback);
}

/* ---------- Clientes ---------- */
export const listCustomers = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => listInput.parse(input))
  .handler(async ({ data, context }) => {
    const member = await membership(context.supabase, context.userId);
    let query = context.supabase
      .from("customers")
      .select("id,name,document,phone,email,created_at")
      .eq("organization_id", member.organization_id);
    const term = searchTerm(data.q);
    if (term) {
      const digits = term.replace(/\D/g, "");
      query = query.or(
        [
          `name.ilike.%${term}%`,
          ...(digits.length >= 3 ? [`phone.ilike.%${digits}%`, `document.ilike.%${digits}%`] : []),
        ].join(","),
      );
    }
    const customers = await query.order("name").limit(200);
    if (customers.error) throw new Error("Não foi possível carregar os clientes");
    const ids = customers.data.map((c) => c.id);
    const vehicles = ids.length
      ? await context.supabase
          .from("vehicles")
          .select("customer_id")
          .eq("organization_id", member.organization_id)
          .in("customer_id", ids)
      : { data: [], error: null };
    if (vehicles.error) throw new Error("Não foi possível carregar os clientes");
    const count = new Map<string, number>();
    for (const v of vehicles.data) count.set(v.customer_id, (count.get(v.customer_id) ?? 0) + 1);
    return customers.data.map((c) => ({ ...c, vehicles: count.get(c.id) ?? 0 }));
  });

export const getCustomer = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => idInput.parse(input))
  .handler(async ({ data, context }) => {
    const member = await membership(context.supabase, context.userId);
    const org = member.organization_id;
    const [customer, vehicles, orders] = await Promise.all([
      context.supabase
        .from("customers")
        .select("id,name,document,phone,email,created_at")
        .eq("organization_id", org)
        .eq("id", data.id)
        .maybeSingle(),
      context.supabase
        .from("vehicles")
        .select("id,plate,make,model,year,mileage")
        .eq("organization_id", org)
        .eq("customer_id", data.id)
        .order("plate"),
      context.supabase
        .from("service_orders")
        .select(
          "id,number,status,created_at,discount,vehicle_snapshot,service_order_items(quantity,unit_price)",
        )
        .eq("organization_id", org)
        .eq("customer_id", data.id)
        .order("created_at", { ascending: false })
        .limit(50),
    ]);
    if (customer.error || vehicles.error || orders.error)
      throw new Error("Não foi possível carregar o cliente");
    if (!customer.data) throw new Error("Cliente não encontrado nesta oficina");
    return {
      ...customer.data,
      vehicles: vehicles.data,
      orders: orders.data.map((o) => ({
        id: o.id,
        number: o.number,
        status: o.status,
        created_at: o.created_at,
        plate: String((o.vehicle_snapshot as Record<string, unknown>)["plate"] ?? ""),
        total: calculateOrder(o.service_order_items, o.discount).total,
      })),
    };
  });

export const saveCustomer = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => customerInput.parse(input))
  .handler(async ({ data, context }) => {
    const member = await membership(context.supabase, context.userId);
    const row = {
      name: data.name.trim(),
      document: nullable(data.document),
      phone: nullable(data.phone),
      email: nullable(data.email),
    };
    const result = data.id
      ? await context.supabase
          .from("customers")
          .update(row)
          .eq("organization_id", member.organization_id)
          .eq("id", data.id)
          .select("id")
          .single()
      : await context.supabase
          .from("customers")
          .insert({ ...row, organization_id: member.organization_id })
          .select("id")
          .single();
    if (result.error) friendly(result.error, "Não foi possível salvar o cliente");
    return { id: result.data.id };
  });

export const deleteCustomer = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => idInput.parse(input))
  .handler(async ({ data, context }) => {
    const member = await membership(context.supabase, context.userId);
    const result = await context.supabase
      .from("customers")
      .delete()
      .eq("organization_id", member.organization_id)
      .eq("id", data.id);
    if (result.error) friendly(result.error, "Não foi possível excluir o cliente");
    return { deleted: true };
  });

/* ---------- Veículos ---------- */
export const listVehicles = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => listInput.parse(input))
  .handler(async ({ data, context }) => {
    const member = await membership(context.supabase, context.userId);
    const org = member.organization_id;
    const term = searchTerm(data.q);
    let query = context.supabase
      .from("vehicles")
      .select("id,customer_id,plate,make,model,year,mileage")
      .eq("organization_id", org);
    if (term) {
      const plate = plateTerm(term);
      const owners = await context.supabase
        .from("customers")
        .select("id")
        .eq("organization_id", org)
        .ilike("name", `%${term}%`)
        .limit(100);
      if (owners.error) throw new Error("Não foi possível carregar os veículos");
      const filters = [
        `model.ilike.%${term}%`,
        `make.ilike.%${term}%`,
        ...(plate ? [`plate.ilike.%${plate}%`] : []),
        ...(owners.data.length
          ? [`customer_id.in.(${owners.data.map((o) => o.id).join(",")})`]
          : []),
      ];
      query = query.or(filters.join(","));
    }
    const vehicles = await query.order("plate").limit(200);
    if (vehicles.error) throw new Error("Não foi possível carregar os veículos");
    const ids = [...new Set(vehicles.data.map((v) => v.customer_id))];
    const customers = ids.length
      ? await context.supabase
          .from("customers")
          .select("id,name")
          .eq("organization_id", org)
          .in("id", ids)
      : { data: [], error: null };
    if (customers.error) throw new Error("Não foi possível carregar os veículos");
    const names = new Map(customers.data.map((c) => [c.id, c.name]));
    return vehicles.data.map((v) => ({ ...v, owner: names.get(v.customer_id) ?? "—" }));
  });

export const getVehicle = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => idInput.parse(input))
  .handler(async ({ data, context }) => {
    const member = await membership(context.supabase, context.userId);
    const org = member.organization_id;
    const vehicle = await context.supabase
      .from("vehicles")
      .select("id,customer_id,plate,make,model,year,mileage,created_at")
      .eq("organization_id", org)
      .eq("id", data.id)
      .maybeSingle();
    if (vehicle.error) throw new Error("Não foi possível carregar o veículo");
    if (!vehicle.data) throw new Error("Veículo não encontrado nesta oficina");
    const [customer, orders] = await Promise.all([
      context.supabase
        .from("customers")
        .select("id,name,phone")
        .eq("organization_id", org)
        .eq("id", vehicle.data.customer_id)
        .single(),
      context.supabase
        .from("service_orders")
        .select(
          "id,number,status,created_at,discount,complaint,diagnosis,vehicle_snapshot,service_order_items(category,description,quantity,unit_price,position)",
        )
        .eq("organization_id", org)
        .eq("vehicle_id", data.id)
        .order("created_at", { ascending: false })
        .limit(100),
    ]);
    if (customer.error || orders.error) throw new Error("Não foi possível carregar o histórico");
    return {
      ...vehicle.data,
      customer: customer.data,
      history: orders.data.map((o) => ({
        id: o.id,
        number: o.number,
        status: o.status,
        created_at: o.created_at,
        complaint: o.complaint,
        diagnosis: o.diagnosis,
        mileage:
          ((o.vehicle_snapshot as Record<string, unknown>)["mileage"] as number | null) ?? null,
        items: [...o.service_order_items]
          .sort((a, b) => a.position - b.position)
          .map((i) => ({ category: i.category, description: i.description })),
        total: calculateOrder(o.service_order_items, o.discount).total,
      })),
    };
  });

export const saveVehicle = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => vehicleInput.parse(input))
  .handler(async ({ data, context }) => {
    const member = await membership(context.supabase, context.userId);
    const row = {
      customer_id: data.customer_id,
      plate: data.plate,
      make: nullable(data.make),
      model: nullable(data.model),
      year: data.year,
      mileage: data.mileage,
    };
    // The composite FK (organization_id, customer_id) rejects a customer from another shop.
    const result = data.id
      ? await context.supabase
          .from("vehicles")
          .update(row)
          .eq("organization_id", member.organization_id)
          .eq("id", data.id)
          .select("id")
          .single()
      : await context.supabase
          .from("vehicles")
          .insert({ ...row, organization_id: member.organization_id })
          .select("id")
          .single();
    if (result.error) friendly(result.error, "Não foi possível salvar o veículo");
    return { id: result.data.id };
  });

export const deleteVehicle = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => idInput.parse(input))
  .handler(async ({ data, context }) => {
    const member = await membership(context.supabase, context.userId);
    const result = await context.supabase
      .from("vehicles")
      .delete()
      .eq("organization_id", member.organization_id)
      .eq("id", data.id);
    if (result.error) friendly(result.error, "Não foi possível excluir o veículo");
    return { deleted: true };
  });

/* ---------- Busca do painel (nome ou placa) ---------- */
export const quickSearch = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => listInput.parse(input))
  .handler(async ({ data, context }) => {
    const member = await membership(context.supabase, context.userId);
    const org = member.organization_id;
    const term = searchTerm(data.q);
    if (term.length < 2) return { customers: [], vehicles: [] };
    const plate = plateTerm(term);
    const [customers, vehicles] = await Promise.all([
      context.supabase
        .from("customers")
        .select("id,name,phone")
        .eq("organization_id", org)
        .ilike("name", `%${term}%`)
        .order("name")
        .limit(6),
      plate.length >= 2
        ? context.supabase
            .from("vehicles")
            .select("id,plate,make,model,customer_id")
            .eq("organization_id", org)
            .ilike("plate", `%${plate}%`)
            .order("plate")
            .limit(6)
        : Promise.resolve({ data: [], error: null }),
    ]);
    if (customers.error || vehicles.error) throw new Error("Não foi possível buscar");
    return { customers: customers.data, vehicles: vehicles.data };
  });
