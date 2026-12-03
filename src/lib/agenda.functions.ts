import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { loose, membership } from "./tenant";
import { addDays, agendaInput, agendaStatuses, idInput, localToIso, rangeInput } from "./registry";
import { z } from "zod";

export type AgendaEvent = {
  id: string;
  title: string;
  starts_at: string;
  duration_minutes: number;
  status: (typeof agendaStatuses)[number];
  notes: string;
  customer_id: string | null;
  vehicle_id: string | null;
  customer: { name: string; phone: string | null } | null;
  vehicle: { plate: string; model: string | null } | null;
};

export const listAgenda = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => rangeInput.parse(input))
  .handler(async ({ data, context }) => {
    const member = await membership(context.supabase, context.userId);
    const org = member.organization_id;
    const events = await loose(context.supabase)
      .from("agenda_events")
      .select("id,title,starts_at,duration_minutes,status,notes,customer_id,vehicle_id")
      .eq("organization_id", org)
      .gte("starts_at", localToIso(data.from, "00:00"))
      .lt("starts_at", localToIso(addDays(data.from, data.days), "00:00"))
      .order("starts_at")
      .limit(500);
    if (events.error) throw new Error("Não foi possível carregar a agenda");
    const rows = events.data as Omit<AgendaEvent, "customer" | "vehicle">[];
    const customerIds = [
      ...new Set(rows.map((r) => r.customer_id).filter((v): v is string => Boolean(v))),
    ];
    const vehicleIds = [
      ...new Set(rows.map((r) => r.vehicle_id).filter((v): v is string => Boolean(v))),
    ];
    const [customers, vehicles] = await Promise.all([
      customerIds.length
        ? context.supabase
            .from("customers")
            .select("id,name,phone")
            .eq("organization_id", org)
            .in("id", customerIds)
        : Promise.resolve({ data: [], error: null }),
      vehicleIds.length
        ? context.supabase
            .from("vehicles")
            .select("id,plate,model")
            .eq("organization_id", org)
            .in("id", vehicleIds)
        : Promise.resolve({ data: [], error: null }),
    ]);
    if (customers.error || vehicles.error) throw new Error("Não foi possível carregar a agenda");
    const c = new Map(customers.data.map((x) => [x.id, { name: x.name, phone: x.phone }]));
    const v = new Map(vehicles.data.map((x) => [x.id, { plate: x.plate, model: x.model }]));
    return rows.map((r) => ({
      ...r,
      customer: r.customer_id ? (c.get(r.customer_id) ?? null) : null,
      vehicle: r.vehicle_id ? (v.get(r.vehicle_id) ?? null) : null,
    })) as AgendaEvent[];
  });

export const saveAgendaEvent = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => agendaInput.parse(input))
  .handler(async ({ data, context }) => {
    const member = await membership(context.supabase, context.userId);
    const row = {
      title: data.title,
      starts_at: localToIso(data.date, data.time),
      duration_minutes: data.duration_minutes,
      customer_id: data.customer_id,
      vehicle_id: data.vehicle_id,
      notes: data.notes,
      status: data.status,
    };
    const table = loose(context.supabase).from("agenda_events");
    const result = data.id
      ? await table
          .update(row)
          .eq("organization_id", member.organization_id)
          .eq("id", data.id)
          .select("id")
          .single()
      : await table
          .insert({ ...row, organization_id: member.organization_id })
          .select("id")
          .single();
    if (result.error)
      throw new Error("Não foi possível salvar o compromisso. Confira cliente e veículo.");
    return { id: (result.data as { id: string }).id };
  });

export const setAgendaStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) =>
    idInput.extend({ status: z.enum(agendaStatuses) }).parse(input),
  )
  .handler(async ({ data, context }) => {
    const member = await membership(context.supabase, context.userId);
    const result = await loose(context.supabase)
      .from("agenda_events")
      .update({ status: data.status })
      .eq("organization_id", member.organization_id)
      .eq("id", data.id);
    if (result.error) throw new Error("Não foi possível atualizar o compromisso");
    return { saved: true };
  });

export const deleteAgendaEvent = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => idInput.parse(input))
  .handler(async ({ data, context }) => {
    const member = await membership(context.supabase, context.userId);
    const result = await loose(context.supabase)
      .from("agenda_events")
      .delete()
      .eq("organization_id", member.organization_id)
      .eq("id", data.id);
    if (result.error) throw new Error("Não foi possível excluir o compromisso");
    return { deleted: true };
  });
