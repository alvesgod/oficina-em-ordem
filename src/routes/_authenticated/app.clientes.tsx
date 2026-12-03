import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Plus, Users } from "lucide-react";

import { CustomerDialog } from "@/components/registry/customer-dialog";
import { DataTable, type Column } from "@/components/system/data-table";
import { PageHeader } from "@/components/system/page-header";
import { SearchInput } from "@/components/system/search-input";
import { EmptyState } from "@/components/system/states";
import { Button } from "@/components/ui/button";
import { formatPhone } from "@/lib/format";
import { customersOptions } from "@/lib/registry.queries";
import { pageHead } from "@/lib/seo";
import { useDebounced } from "@/lib/use-debounced";

export const Route = createFileRoute("/_authenticated/app/clientes")({
  head: () => pageHead("Clientes", "Clientes da oficina.", { noindex: true }),
  component: Clientes,
});

type Row = { id: string; name: string; phone: string | null; vehicles: number };
const columns: Column<Row>[] = [
  {
    key: "name",
    header: "Nome",
    cell: (r) => (
      <Link
        to="/app/clientes/$id"
        params={{ id: r.id }}
        className="font-medium text-primary underline-offset-4 hover:underline"
      >
        {r.name}
      </Link>
    ),
  },
  {
    key: "phone",
    header: "Telefone",
    cell: (r) => <span className="tabular">{r.phone ? formatPhone(r.phone) : "—"}</span>,
  },
  {
    key: "vehicles",
    header: "Veículos",
    cell: (r) => r.vehicles,
    align: "right",
    hideOnMobile: true,
  },
];

function Clientes() {
  const [q, setQ] = useState("");
  const term = useDebounced(q.trim());
  const { data, isLoading, isError, refetch } = useQuery(customersOptions(term));
  const create = (
    <CustomerDialog
      trigger={
        <Button>
          <Plus />
          Novo cliente
        </Button>
      }
    />
  );
  return (
    <div className="space-y-6">
      <PageHeader
        title="Clientes"
        description="Quem confia o carro à sua oficina."
        actions={create}
      />
      <DataTable<Row>
        columns={columns}
        rows={data ?? []}
        loading={isLoading}
        error={isError}
        onRetry={() => refetch()}
        getRowId={(r) => r.id}
        toolbar={
          <SearchInput
            label="Buscar clientes"
            placeholder="Nome, telefone ou CPF"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        }
        empty={
          <EmptyState
            icon={Users}
            title={term ? "Nenhum cliente encontrado" : "Nenhum cliente cadastrado"}
            description="Cadastre aqui ou direto no orçamento."
            action={term ? undefined : create}
          />
        }
      />
    </div>
  );
}
