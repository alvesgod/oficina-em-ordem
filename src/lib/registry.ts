import { z } from "zod";
import { customerSchema, vehicleSchema } from "./service-orders";

export const customerInput = customerSchema.extend({ id: z.string().uuid().optional() });
export type CustomerInput = z.infer<typeof customerInput>;
export const vehicleInput = vehicleSchema.extend({
  id: z.string().uuid().optional(),
  customer_id: z.string().uuid({ message: "Escolha o cliente" }),
});
export type VehicleInput = z.infer<typeof vehicleInput>;
export const listInput = z.object({ q: z.string().max(120).catch("").default("") });
export const idInput = z.object({ id: z.string().uuid() });

export const agendaStatuses = ["scheduled", "done", "cancelled", "no_show"] as const;
export const agendaLabels: Record<(typeof agendaStatuses)[number], string> = {
  scheduled: "Marcado",
  done: "Atendido",
  cancelled: "Cancelado",
  no_show: "Não veio",
};
export const agendaInput = z
  .object({
    id: z.string().uuid().optional(),
    title: z.string().trim().min(2, "Descreva a visita").max(120),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Informe a data"),
    time: z.string().regex(/^\d{2}:\d{2}$/, "Informe o horário"),
    duration_minutes: z.number().int().min(5).max(1440).default(60),
    customer_id: z.string().uuid().nullable(),
    vehicle_id: z.string().uuid().nullable(),
    notes: z.string().trim().max(2000).default(""),
    status: z.enum(agendaStatuses).default("scheduled"),
  })
  .refine((v) => !v.vehicle_id || v.customer_id, {
    path: ["vehicle_id"],
    message: "Escolha o cliente do veículo",
  });
export type AgendaInput = z.infer<typeof agendaInput>;
export const rangeInput = z.object({
  from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  days: z.number().int().min(1).max(62).default(7),
});

/** Brasília (UTC-3, no DST since 2019). Converts a local date+time to an ISO instant. */
export const localToIso = (date: string, time: string) =>
  new Date(`${date}T${time}:00-03:00`).toISOString();
export function isoToLocal(iso: string) {
  const d = new Date(new Date(iso).getTime() - 3 * 3600_000);
  return { date: d.toISOString().slice(0, 10), time: d.toISOString().slice(11, 16) };
}
export const todayLocal = () => isoToLocal(new Date().toISOString()).date;
export function addDays(date: string, days: number) {
  const d = new Date(`${date}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export const quoteSettingsSchema = z.object({
  quote_validity_days: z.number().int().min(0).max(365),
  warranty_days: z.number().int().min(0).max(3650),
  show_signature: z.boolean(),
  quote_footer: z.string().trim().max(500),
});
export type QuoteSettings = z.infer<typeof quoteSettingsSchema>;
export const defaultQuoteSettings: QuoteSettings = {
  quote_validity_days: 7,
  warranty_days: 90,
  show_signature: true,
  quote_footer: "",
};
