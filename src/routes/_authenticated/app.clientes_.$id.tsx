import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Car, ClipboardList, MessageCircle, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { CustomerDialog } from "@/components/registry/customer-dialog";
import { useRefreshRegistry } from "@/components/registry/refresh";
import { VehicleDialog } from "@/components/registry/vehicle-dialog";
import { OrderRouteError, OrderRouteNotFound } from "@/components/service-orders/route-states";
import { PageHeader } from "@/components/system/page-header";
import { SectionCard } from "@/components/system/section-card";
import { EmptyState, LoadingState } from "@/components/system/states";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatBRL, formatDate, formatDocument, formatPhone, formatPlate } from "@/lib/format";
import { deleteCustomer } from "@/lib/registry.functions";
import { customerOptions } from "@/lib/registry.queries";
import { orderLabels } from "@/lib/service-orders";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/_authenticated/app/clientes_/$id")({
  head: () => pageHead("Cliente", "Dados, veículos e histórico do cliente.", { noindex: true }),
  loader: ({ params, context }) => context.queryClient.ensureQueryData(customerOptions(params.id)),
  component: Customer,
  errorComponent: OrderRouteError,
  notFoundComponent: OrderRouteNotFound,
  pendingComponent: LoadingState,
});

function Customer() {
  const { id } = Route.useParams();
  const c = useSuspenseQuery(customerOptions(id)).data;
  const remove = useServerFn(deleteCustomer);
  const refresh = useRefreshRegistry();
  const navigate = useNavigate();
  async function onDelete() {
    if (!window.confirm(`Excluir ${c.name}? Essa ação não pode ser desfeita.`)) return;
    try {
      await remove({ data: { id } });
      await refresh();
      toast.success("Cliente excluído");
      await navigate({ to: "/app/clientes" });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Não foi possível excluir");
    }
  }
  const phone = c.phone?.replace(/\D/g, "");
  return (
    <div className="space-y-6">
      <PageHeader
        title={c.name}
        description={
          [c.phone && formatPhone(c.phone), c.document && formatDocument(c.document), c.email]
            .filter(Boolean)
            .join(" · ") || "Sem contato cadastrado"
        }
        actions={
          <div className="flex flex-wrap gap-2">
            {phone && phone.length >= 10 && (
              <Button variant="outline" asChild>
                <a href={`https://wa.me/55${phone}`} target="_blank" rel="noopener noreferrer">
                  <MessageCircle />
                  WhatsApp
                </a>
              </Button>
            )}
            <CustomerDialog
              trigger={
                <Button variant="outline">
                  <Pencil />
                  Editar
                </Button>
              }
              customer={{
                id: c.id,
                name: c.name,
                document: c.document ?? "",
                phone: c.phone ?? "",
                email: c.email ?? "",
              }}
            />
            <Button asChild>
              <Link to="/app/ordens-de-servico/nova" search={{ customer: c.id }}>
                <Plus />
                Novo orçamento
              </Link>
            </Button>
          </div>
        }
      />
      <SectionCard
        title="Veículos"
        actions={
          <VehicleDialog
            trigger={
              <Button variant="ghost" size="sm">
                <Plus />
                Adicionar
              </Button>
            }
            vehicle={{ customer_id: c.id }}
          />
        }
      >
        {c.vehicles.length ? (
          <ul className="divide-y">
            {c.vehicles.map((v) => (
              <li key={v.id}>
                <Link
                  to="/app/veiculos/$id"
                  params={{ id: v.id }}
                  className="flex items-center gap-3 py-3 hover:bg-muted/50"
                >
                  <Car className="size-5 text-primary" aria-hidden />
                  <span className="font-mono font-semibold">{formatPlate(v.plate)}</span>
                  <span className="text-muted-foreground">
                    {[v.make, v.model, v.year].filter(Boolean).join(" ")}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState icon={Car} title="Nenhum veículo" className="border-0 py-6" />
        )}
      </SectionCard>
      <SectionCard title="Orçamentos e serviços">
        {c.orders.length ? (
          <ul className="divide-y">
            {c.orders.map((o) => (
              <li key={o.id}>
                <Link
                  to="/app/ordens-de-servico/$id"
                  params={{ id: o.id }}
                  className="flex items-center gap-3 py-3 hover:bg-muted/50"
                >
                  <span className="font-semibold text-primary">#{o.number}</span>
                  <span className="text-sm text-muted-foreground">{formatDate(o.created_at)}</span>
                  <span className="flex-1 font-mono">{formatPlate(o.plate)}</span>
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
            className="border-0 py-6"
          />
        )}
      </SectionCard>
      <Button variant="ghost" className="text-destructive" onClick={onDelete}>
        <Trash2 />
        Excluir cliente
      </Button>
    </div>
  );
}
