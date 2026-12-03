import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  MoreHorizontal,
  Pencil,
  Plus,
  Trash2,
  UserX,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { AgendaDialog } from "@/components/registry/agenda-dialog";
import { useRefreshRegistry } from "@/components/registry/refresh";
import { PageHeader } from "@/components/system/page-header";
import { EmptyState, LoadingState } from "@/components/system/states";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { deleteAgendaEvent, setAgendaStatus, type AgendaEvent } from "@/lib/agenda.functions";
import { formatPlate } from "@/lib/format";
import { addDays, agendaLabels, isoToLocal, todayLocal } from "@/lib/registry";
import { agendaOptions } from "@/lib/registry.queries";
import { pageHead } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/app/agenda")({
  head: () => pageHead("Agenda", "Visitas marcadas pelos clientes.", { noindex: true }),
  component: Agenda,
});

const weekday = new Intl.DateTimeFormat("pt-BR", {
  weekday: "long",
  day: "2-digit",
  month: "long",
  timeZone: "UTC",
});
const dayLabel = (date: string, today: string) =>
  date === today
    ? "Hoje"
    : date === addDays(today, 1)
      ? "Amanhã"
      : weekday.format(new Date(`${date}T12:00:00Z`));

function EventRow({ e }: { e: AgendaEvent }) {
  const setStatus = useServerFn(setAgendaStatus);
  const remove = useServerFn(deleteAgendaEvent);
  const refresh = useRefreshRegistry();
  const { date, time } = isoToLocal(e.starts_at);
  async function run(action: () => Promise<unknown>, ok: string) {
    try {
      await action();
      await refresh();
      toast.success(ok);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Não foi possível atualizar");
    }
  }
  const phone = e.customer?.phone?.replace(/\D/g, "");
  const confirmText = encodeURIComponent(
    `Olá, ${e.customer?.name ?? ""}! Confirmando sua visita na oficina ${dayLabel(date, todayLocal()).toLowerCase()} às ${time}. Até lá!`,
  );
  return (
    <li className={cn("flex items-start gap-4 py-4", e.status !== "scheduled" && "opacity-60")}>
      <span className="w-14 shrink-0 font-mono text-lg font-semibold tabular">{time}</span>
      <div className="min-w-0 flex-1 space-y-1">
        <p className="font-medium">{e.title}</p>
        <p className="text-sm text-muted-foreground">
          {e.customer && e.customer_id ? (
            <Link to="/app/clientes/$id" params={{ id: e.customer_id }} className="hover:underline">
              {e.customer.name}
            </Link>
          ) : (
            "Sem cadastro"
          )}
          {e.vehicle && e.vehicle_id && (
            <>
              {" "}
              ·{" "}
              <Link
                to="/app/veiculos/$id"
                params={{ id: e.vehicle_id }}
                className="font-mono hover:underline"
              >
                {formatPlate(e.vehicle.plate)}
              </Link>
            </>
          )}
        </p>
        {e.notes && <p className="text-sm text-muted-foreground">{e.notes}</p>}
      </div>
      {e.status !== "scheduled" && <Badge variant="neutral">{agendaLabels[e.status]}</Badge>}
      {e.status === "scheduled" && (
        <Button
          size="sm"
          variant="outline"
          onClick={() =>
            run(() => setStatus({ data: { id: e.id, status: "done" } }), "Marcado como atendido")
          }
        >
          <Check />
          Atendido
        </Button>
      )}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" aria-label="Mais ações">
            <MoreHorizontal />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {phone && phone.length >= 10 && (
            <DropdownMenuItem asChild>
              <a
                href={`https://wa.me/55${phone}?text=${confirmText}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle />
                Confirmar no WhatsApp
              </a>
            </DropdownMenuItem>
          )}
          {e.customer_id && (
            <DropdownMenuItem asChild>
              <Link
                to="/app/ordens-de-servico/nova"
                search={
                  e.vehicle_id
                    ? { customer: e.customer_id, vehicle: e.vehicle_id }
                    : { customer: e.customer_id }
                }
              >
                <Plus />
                Fazer orçamento
              </Link>
            </DropdownMenuItem>
          )}
          {e.status !== "scheduled" && (
            <DropdownMenuItem
              onSelect={() =>
                run(() => setStatus({ data: { id: e.id, status: "scheduled" } }), "Reaberto")
              }
            >
              <CalendarDays />
              Voltar para marcado
            </DropdownMenuItem>
          )}
          {e.status === "scheduled" && (
            <DropdownMenuItem
              onSelect={() =>
                run(
                  () => setStatus({ data: { id: e.id, status: "no_show" } }),
                  "Registrado: não veio",
                )
              }
            >
              <UserX />
              Não veio
            </DropdownMenuItem>
          )}
          {e.status === "scheduled" && (
            <DropdownMenuItem
              onSelect={() =>
                run(
                  () => setStatus({ data: { id: e.id, status: "cancelled" } }),
                  "Visita cancelada",
                )
              }
            >
              <X />
              Cancelar visita
            </DropdownMenuItem>
          )}
          <DropdownMenuItem
            className="text-destructive"
            onSelect={() =>
              window.confirm("Excluir este compromisso?") &&
              run(() => remove({ data: { id: e.id } }), "Compromisso excluído")
            }
          >
            <Trash2 />
            Excluir
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <AgendaDialog
        trigger={
          <Button variant="ghost" size="icon" aria-label="Editar">
            <Pencil />
          </Button>
        }
        event={{
          id: e.id,
          title: e.title,
          date,
          time,
          duration_minutes: e.duration_minutes,
          customer_id: e.customer_id,
          vehicle_id: e.vehicle_id,
          notes: e.notes,
          status: e.status,
        }}
      />
    </li>
  );
}

function Agenda() {
  const today = todayLocal();
  const [from, setFrom] = useState(today);
  const { data, isLoading } = useQuery(agendaOptions(from, 7));
  const days = Array.from({ length: 7 }, (_, i) => addDays(from, i));
  const byDay = new Map<string, AgendaEvent[]>();
  for (const e of data ?? []) {
    const d = isoToLocal(e.starts_at).date;
    byDay.set(d, [...(byDay.get(d) ?? []), e]);
  }
  return (
    <div className="space-y-6">
      <PageHeader
        title="Agenda"
        description="Visitas marcadas pelos clientes."
        actions={
          <AgendaDialog
            trigger={
              <Button size="lg">
                <Plus />
                Marcar visita
              </Button>
            }
          />
        }
      />
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="icon"
          aria-label="Semana anterior"
          onClick={() => setFrom(addDays(from, -7))}
        >
          <ChevronLeft />
        </Button>
        <Button variant="outline" onClick={() => setFrom(today)} disabled={from === today}>
          Hoje
        </Button>
        <Button
          variant="outline"
          size="icon"
          aria-label="Próxima semana"
          onClick={() => setFrom(addDays(from, 7))}
        >
          <ChevronRight />
        </Button>
      </div>
      {isLoading ? (
        <LoadingState />
      ) : (data?.length ?? 0) === 0 ? (
        <EmptyState
          icon={CalendarDays}
          title="Nenhuma visita nesta semana"
          description="Quando um cliente ligar para marcar, registre aqui em 10 segundos."
          action={
            <AgendaDialog
              trigger={
                <Button>
                  <Plus />
                  Marcar visita
                </Button>
              }
              defaults={{ date: from }}
            />
          }
        />
      ) : (
        <div className="space-y-4">
          {days
            .filter((d) => byDay.has(d))
            .map((d) => (
              <section key={d} className="rounded-lg border bg-card px-4 shadow-card sm:px-6">
                <h2 className="border-b py-3 font-display text-lg font-semibold first-letter:uppercase">
                  {dayLabel(d, today)}
                </h2>
                <ul className="divide-y">
                  {byDay.get(d)!.map((e) => (
                    <EventRow key={e.id} e={e} />
                  ))}
                </ul>
              </section>
            ))}
        </div>
      )}
    </div>
  );
}
