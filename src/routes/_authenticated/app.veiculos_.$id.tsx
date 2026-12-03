import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { CalendarPlus, History, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { AgendaDialog } from "@/components/registry/agenda-dialog";
import { useRefreshRegistry } from "@/components/registry/refresh";
import { VehicleDialog } from "@/components/registry/vehicle-dialog";
import { OrderRouteError, OrderRouteNotFound } from "@/components/service-orders/route-states";
import { PageHeader } from "@/components/system/page-header";
import { SectionCard } from "@/components/system/section-card";
import { EmptyState, LoadingState } from "@/components/system/states";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatBRL, formatDate, formatPlate } from "@/lib/format";
import { deleteVehicle } from "@/lib/registry.functions";
import { vehicleOptions } from "@/lib/registry.queries";
import { itemLabels, orderLabels } from "@/lib/service-orders";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/_authenticated/app/veiculos_/$id")({
  head: () =>
    pageHead("Histórico do veículo", "Tudo o que já foi feito no veículo.", { noindex: true }),
  loader: ({ params, context }) => context.queryClient.ensureQueryData(vehicleOptions(params.id)),
  component: Vehicle,
  errorComponent: OrderRouteError,
  notFoundComponent: OrderRouteNotFound,
  pendingComponent: LoadingState,
});

const km = new Intl.NumberFormat("pt-BR");

function Vehicle() {
  const { id } = Route.useParams();
  const v = useSuspenseQuery(vehicleOptions(id)).data;
  const remove = useServerFn(deleteVehicle);
  const refresh = useRefreshRegistry();
  const navigate = useNavigate();
  async function onDelete() {
    if (!window.confirm(`Excluir o veículo ${formatPlate(v.plate)}?`)) return;
    try {
      await remove({ data: { id } });
      await refresh();
      toast.success("Veículo excluído");
      await navigate({ to: "/app/veiculos" });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Não foi possível excluir");
    }
  }
  const spent = v.history
    .filter((h) => h.status !== "cancelled")
    .reduce((sum, h) => sum + h.total, 0);
  return (
    <div className="space-y-6">
      <PageHeader
        title={formatPlate(v.plate)}
        description={[
          [v.make, v.model, v.year].filter(Boolean).join(" "),
          v.mileage !== null ? `${km.format(v.mileage)} km` : null,
        ]
          .filter(Boolean)
          .join(" · ")}
        actions={
          <div className="flex flex-wrap gap-2">
            <VehicleDialog
              trigger={
                <Button variant="outline">
                  <Pencil />
                  Editar
                </Button>
              }
              vehicle={{
                id: v.id,
                customer_id: v.customer_id,
                plate: v.plate,
                make: v.make ?? "",
                model: v.model ?? "",
                year: v.year,
                mileage: v.mileage,
              }}
            />
            <AgendaDialog
              trigger={
                <Button variant="outline">
                  <CalendarPlus />
                  Marcar visita
                </Button>
              }
              defaults={{ customer_id: v.customer_id, vehicle_id: v.id }}
            />
            <Button asChild>
              <Link
                to="/app/ordens-de-servico/nova"
                search={{ customer: v.customer_id, vehicle: v.id }}
              >
                <Plus />
                Novo orçamento
              </Link>
            </Button>
          </div>
        }
      />
      <p>
        Dono:{" "}
        <Link
          to="/app/clientes/$id"
          params={{ id: v.customer.id }}
          className="font-medium text-primary underline-offset-4 hover:underline"
        >
          {v.customer.name}
        </Link>
      </p>

      <SectionCard
        title="Histórico do veículo"
        {...(v.history.length
          ? { description: `${v.history.length} atendimento(s) · ${formatBRL(spent)} no total` }
          : {})}
      >
        {v.history.length ? (
          <ol className="relative space-y-6 border-l pl-6">
            {v.history.map((h) => (
              <li key={h.id} className="relative">
                <span
                  className="absolute -left-[31px] top-1 size-3 rounded-full border-2 border-background bg-primary"
                  aria-hidden
                />
                <Link
                  to="/app/ordens-de-servico/$id"
                  params={{ id: h.id }}
                  className="block space-y-1 rounded-md p-2 hover:bg-muted/50"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold">{formatDate(h.created_at)}</span>
                    <span className="text-primary">#{h.number}</span>
                    <Badge variant="neutral">
                      {orderLabels[h.status as keyof typeof orderLabels]}
                    </Badge>
                    {h.mileage !== null && (
                      <span className="text-sm text-muted-foreground">
                        {km.format(h.mileage)} km
                      </span>
                    )}
                    <span className="ml-auto font-semibold tabular">{formatBRL(h.total)}</span>
                  </div>
                  {h.items.length > 0 && (
                    <p className="text-sm">
                      {h.items
                        .slice(0, 6)
                        .map(
                          (i) =>
                            `${itemLabels[i.category as keyof typeof itemLabels] ?? ""}: ${i.description}`,
                        )
                        .join(" · ")}
                      {h.items.length > 6 ? " …" : ""}
                    </p>
                  )}
                  {(h.diagnosis || h.complaint) && (
                    <p className="line-clamp-2 text-sm text-muted-foreground">
                      {h.diagnosis || h.complaint}
                    </p>
                  )}
                </Link>
              </li>
            ))}
          </ol>
        ) : (
          <EmptyState
            icon={History}
            title="Nenhum serviço registrado"
            description="Os orçamentos e serviços deste carro aparecem aqui."
            className="border-0 py-6"
          />
        )}
      </SectionCard>
      <Button variant="ghost" className="text-destructive" onClick={onDelete}>
        <Trash2 />
        Excluir veículo
      </Button>
    </div>
  );
}
