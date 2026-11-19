import { createFileRoute } from "@tanstack/react-router";
import { Building2 } from "lucide-react";

import { DataTable, type Column } from "@/components/system/data-table";
import { PageHeader } from "@/components/system/page-header";
import { SearchInput } from "@/components/system/search-input";
import { EmptyState } from "@/components/system/states";
import { SubscriptionBadge, type SubscriptionStatus } from "@/components/system/status-badge";
import { formatDate } from "@/lib/format";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/_authenticated/admin/oficinas")({
  head: () => pageHead("Superadmin — Oficinas", "Todas as oficinas cadastradas na plataforma.", { noindex: true }),
  component: AdminOficinas,
});

type ShopRow = { id: string; name: string; document: string; city: string; status: SubscriptionStatus; createdAt: string };
const columns: Column<ShopRow>[] = [
  { key: "name", header: "Oficina", cell: (r) => <span className="font-medium">{r.name}</span> },
  { key: "document", header: "CNPJ / CPF", cell: (r) => <span className="tabular">{r.document}</span>, hideOnMobile: true },
  { key: "city", header: "Cidade / UF", cell: (r) => r.city, hideOnMobile: true },
  { key: "status", header: "Assinatura", cell: (r) => <SubscriptionBadge status={r.status} /> },
  { key: "createdAt", header: "Cadastro", cell: (r) => formatDate(r.createdAt), hideOnMobile: true },
];

function AdminOficinas() {
  return (
    <div className="space-y-6">
      <PageHeader title="Oficinas" description="Clientes da plataforma e situação de cada conta." />
      <DataTable<ShopRow>
        columns={columns}
        rows={[]}
        getRowId={(r) => r.id}
        toolbar={<SearchInput label="Buscar oficinas" placeholder="Buscar por nome, CNPJ ou cidade" />}
        empty={<EmptyState icon={Building2} title="Nenhuma oficina cadastrada" description="Quando uma oficina criar conta, ela aparecerá nesta lista." />}
      />
    </div>
  );
}
