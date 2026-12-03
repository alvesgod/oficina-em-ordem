import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  CalendarDays,
  Car,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  Hourglass,
  Plus,
  Search,
  User,
  Wrench,
} from "lucide-react";

import { AgendaDialog } from "@/components/registry/agenda-dialog";
import { PageHeader } from "@/components/system/page-header";
import { SectionCard } from "@/components/system/section-card";
import { StatCard } from "@/components/system/stat-card";
import { EmptyState, LoadingState } from "@/components/system/states";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatBRL, formatDate, formatPlate } from "@/lib/format";
import { isoToLocal } from "@/lib/registry";
import { dashboardOptions, searchOptions } from "@/lib/registry.queries";
import { orderLabels } from "@/lib/service-orders";
import { pageHead } from "@/lib/seo";
import { useDebounced } from "@/lib/use-debounced";

export const Route = createFileRoute("/_authenticated/app/")({
  head: () => pageHead("Painel", "O que está acontecendo na oficina hoje.", { noindex: true }),
  component: Painel,
});

function QuickSearch() {
  const [q, setQ] = useState("");
  const term = useDebounced(q.trim(), 250);
  const result = useQuery(searchOptions(term));
  const empty =
    result.data && result.data.customers.length === 0 && result.data.vehicles.length === 0;
  return (
    <div className="relative">
      <Search
        className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground"
        aria-hidden
      />
      <Input
        aria-label="Buscar cliente ou placa"
        className="h-14 pl-12 text-lg"
        placeholder="Buscar por nome do cliente ou placa"
        value={q}
        maxLength={120}
        onChange={(e) => setQ(e.target.value)}
      />
      {term.length >= 2 && (
        <div className="absolute inset-x-0 top-full z-20 mt-2 overflow-hidden rounded-lg border bg-popover shadow-lg">
          {result.isLoading && <p className="p-4 text-sm text-muted-foreground">Buscando…</p>}
          {empty && (
            <p className="p-4 text-sm text-muted-foreground">Nada encontrado para “{term}”.</p>
          )}
          {result.data?.vehicles.map((v) => (
            <Link
              key={v.id}
              to="/app/veiculos/$id"
              params={{ id: v.id }}
              className="flex items-center gap-3 border-b p-4 hover:bg-muted"
            >
              <Car className="size-5 text-primary" aria-hidden />
              <span className="font-mono font-semibold">{formatPlate(v.plate)}</span>
              <span className="truncate text-muted-foreground">
                {[v.make, v.model].filter(Boolean).join(" ")}
              </span>
            </Link>
          ))}
          {result.data?.customers.map((c) => (
            <Link
              key={c.id}
              to="/app/clientes/$id"
              params={{ id: c.id }}
              className="flex items-center gap-3 border-b p-4 hover:bg-muted"
            >
              <User className="size-5 text-primary" aria-hidden />
              <span className="font-medium">{c.name}</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

function Painel() {
  const { data, isLoading } = useQuery(dashboardOptions());
  const stat = (n: number | null | undefined) => (n === null || n === undefined ? null : String(n));
  return (
    <div className="space-y-6">
      <PageHeader
        title="Painel"
        description="O que está acontecendo na oficina hoje."
        actions={
          <Button size="lg" asChild>
            <Link to="/app/ordens-de-servico/nova">
              <Plus />
              Novo orçamento
            </Link>
          </Button>
        }
      />
      <QuickSearch />

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatCard label="Visitas hoje" value={stat(data?.stats.today)} icon={CalendarDays} />
        <StatCard label="Em serviço" value={stat(data?.stats.inProgress)} icon={Wrench} />
        <StatCard
          label="Esperando resposta"
          value={stat(data?.stats.awaiting)}
          hint="Ver orçamentos"
          icon={Hourglass}
          wrap={(card) => (
            <Link
              to="/app/ordens-de-servico"
              search={{ status: "awaiting_approval" }}
              aria-label={`Esperando resposta: ${data?.stats.awaiting ?? "—"} orçamentos aguardando aprovação. Ver lista`}
              className="group block rounded-lg outline-none"
            >
              {card}
            </Link>
          )}
        />
        <StatCard label="Prontos p/ entregar" value={stat(data?.stats.ready)} icon={CheckCircle2} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <SectionCard
          title="Agenda de hoje"
          actions={
            <AgendaDialog
              trigger={
                <Button variant="ghost" size="sm">
                  <Plus />
                  Marcar
                </Button>
              }
            />
          }
        >
          {isLoading ? (
            <LoadingState />
          ) : data?.today.length ? (
            <ul className="divide-y">
              {data.today.map((e) => (
                <li key={e.id} className="flex items-center gap-4 py-3">
                  <span className="w-14 font-mono text-lg font-semibold tabular">
                    {isoToLocal(e.starts_at).time}
                  </span>
                  <span className="font-medium">{e.title}</span>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              icon={CalendarDays}
              title="Nenhuma visita marcada hoje"
              className="border-0 py-6"
            />
          )}
          <Button variant="ghost" size="sm" asChild className="mt-2">
            <Link to="/app/agenda">
              Ver agenda
              <ChevronRight />
            </Link>
          </Button>
        </SectionCard>

        <SectionCard
          title="Últimos orçamentos"
          actions={
            <Button variant="ghost" size="sm" asChild>
              <Link to="/app/ordens-de-servico">
                Ver todos
                <ChevronRight />
              </Link>
            </Button>
          }
        >
          {isLoading ? (
            <LoadingState />
          ) : data?.recent.length ? (
            <ul className="divide-y">
              {data.recent.map((o) => (
                <li key={o.id}>
                  <Link
                    to="/app/ordens-de-servico/$id"
                    params={{ id: o.id }}
                    className="flex items-center gap-3 py-3 hover:bg-muted/50"
                  >
                    <span className="font-semibold text-primary">#{o.number}</span>
                    <span className="min-w-0 flex-1 truncate">
                      {o.customer} · <span className="font-mono">{formatPlate(o.plate)}</span>
                    </span>
                    <Badge variant="neutral" className="hidden sm:inline-flex">
                      {orderLabels[o.status as keyof typeof orderLabels]}
                    </Badge>
                    <span className="font-semibold tabular">{formatBRL(o.total)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              icon={ClipboardList}
              title="Nenhum orçamento ainda"
              description="Faça o primeiro: leva 2 minutos e sai em PDF com a sua logo."
              action={
                <Button asChild>
                  <Link to="/app/ordens-de-servico/nova">
                    <Plus />
                    Fazer orçamento
                  </Link>
                </Button>
              }
              className="border-0 py-6"
            />
          )}
          {data?.recent.length ? (
            <p className="mt-2 text-xs text-muted-foreground">
              Atualizado {formatDate(new Date())}
            </p>
          ) : null}
        </SectionCard>
      </div>
    </div>
  );
}
