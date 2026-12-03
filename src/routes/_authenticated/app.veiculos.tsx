import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Car, Plus } from "lucide-react";

import { VehicleDialog } from "@/components/registry/vehicle-dialog";
import { DataTable, type Column } from "@/components/system/data-table";
import { PageHeader } from "@/components/system/page-header";
import { SearchInput } from "@/components/system/search-input";
import { EmptyState } from "@/components/system/states";
import { Button } from "@/components/ui/button";
import { formatPlate } from "@/lib/format";
import { vehiclesOptions } from "@/lib/registry.queries";
import { pageHead } from "@/lib/seo";
import { useDebounced } from "@/lib/use-debounced";

export const Route = createFileRoute("/_authenticated/app/veiculos")({
  head: () => pageHead("Veículos", "Veículos atendidos e histórico de cada um.", { noindex: true }),
  component: Veiculos,
});

type Row = {
  id: string;
  plate: string;
  make: string | null;
  model: string | null;
  year: number | null;
  owner: string;
};
const km = new Intl.NumberFormat("pt-BR");
const columns: Column<Row & { mileage: number | null }>[] = [
  {
    key: "plate",
    header: "Placa",
    cell: (r) => (
      <Link
        to="/app/veiculos/$id"
        params={{ id: r.id }}
        className="rounded border bg-muted px-2 py-0.5 font-mono font-semibold"
      >
        {formatPlate(r.plate)}
      </Link>
    ),
  },
  {
    key: "model",
    header: "Veículo",
    cell: (r) => [r.make, r.model].filter(Boolean).join(" ") || "—",
  },
  { key: "owner", header: "Cliente", cell: (r) => r.owner, hideOnMobile: true },
  {
    key: "mileage",
    header: "Km",
    cell: (r) => (r.mileage === null ? "—" : `${km.format(r.mileage)} km`),
    align: "right",
    hideOnMobile: true,
  },
];

function Veiculos() {
  const [q, setQ] = useState("");
  const term = useDebounced(q.trim());
  const { data, isLoading, isError, refetch } = useQuery(vehiclesOptions(term));
  const create = (
    <VehicleDialog
      trigger={
        <Button>
          <Plus />
          Novo veículo
        </Button>
      }
    />
  );
  return (
    <div className="space-y-6">
      <PageHeader
        title="Veículos"
        description="Toque na placa para ver tudo o que já foi feito no carro."
        actions={create}
      />
      <DataTable
        columns={columns}
        rows={data ?? []}
        loading={isLoading}
        error={isError}
        onRetry={() => refetch()}
        getRowId={(r) => r.id}
        toolbar={
          <SearchInput
            label="Buscar veículos"
            placeholder="Placa, modelo ou nome do cliente"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        }
        empty={
          <EmptyState
            icon={Car}
            title={term ? "Nenhum veículo encontrado" : "Nenhum veículo cadastrado"}
            description="Cadastre aqui ou direto no orçamento."
            action={term ? undefined : create}
          />
        }
      />
    </div>
  );
}
