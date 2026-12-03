import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { loose, membership } from "./tenant";
import { addDays, localToIso, todayLocal } from "./registry";
import { calculateOrder } from "./service-orders";

const count = (r: { count: number | null; error: unknown }) => (r.error ? null : (r.count ?? 0));

export const getDashboard = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const member = await membership(context.supabase, context.userId);
    const org = member.organization_id;
    const today = todayLocal();
    const head = { count: "exact" as const, head: true };
    const orders = () =>
      context.supabase.from("service_orders").select("id", head).eq("organization_id", org);
    const [inProgress, awaiting, ready, recent, agenda] = await Promise.all([
      orders().in("status", ["approved", "in_progress"]),
      orders().in("status", ["draft", "awaiting_approval"]),
      orders().eq("status", "completed"),
      context.supabase
        .from("service_orders")
        .select(
          "id,number,status,created_at,discount,customer_snapshot,vehicle_snapshot,service_order_items(quantity,unit_price)",
        )
        .eq("organization_id", org)
        .order("created_at", { ascending: false })
        .limit(6),
      loose(context.supabase)
        .from("agenda_events")
        .select("id,title,starts_at,status", { count: "exact" })
        .eq("organization_id", org)
        .eq("status", "scheduled")
        .gte("starts_at", localToIso(today, "00:00"))
        .lt("starts_at", localToIso(addDays(today, 1), "00:00"))
        .order("starts_at")
        .limit(8),
    ]);
    return {
      stats: {
        inProgress: count(inProgress),
        awaiting: count(awaiting),
        ready: count(ready),
        today: agenda.error ? null : (agenda.count ?? 0),
      },
      today: agenda.error
        ? []
        : (agenda.data as { id: string; title: string; starts_at: string; status: string }[]),
      recent: recent.error
        ? []
        : recent.data.map((o) => ({
            id: o.id,
            number: o.number,
            status: o.status,
            created_at: o.created_at,
            customer: String((o.customer_snapshot as Record<string, unknown>)["name"] ?? ""),
            plate: String((o.vehicle_snapshot as Record<string, unknown>)["plate"] ?? ""),
            total: calculateOrder(o.service_order_items, o.discount).total,
          })),
    };
  });
