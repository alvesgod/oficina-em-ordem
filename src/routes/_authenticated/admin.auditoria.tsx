import { createFileRoute } from "@tanstack/react-router";
import { ScrollText } from "lucide-react";

import { DataTable, type Column } from "@/components/system/data-table";
import { PageHeader } from "@/components/system/page-header";
import { SearchInput } from "@/components/system/search-input";
import { EmptyState } from "@/components/system/states";
import { formatDateTime } from "@/lib/format";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/_authenticated/admin/auditoria")({
  head: () => pageHead("Superadmin — Auditoria", "Registro de ações administrativas e financeiras da plataforma.", { noindex: true }),
  component: AdminAuditoria,
});

type AuditRow = { id: string; at: string; actor: string; shop: string; action: string };
const columns: Column<AuditRow>[] = [
  { key: "at", header: "Data e hora", cell: (r) => <span className="tabular">{formatDateTime(r.at)}</span> },
  { key: "actor", header: "Usuário", cell: (r) => r.actor },
  { key: "shop", header: "Oficina", cell: (r) => r.shop, hideOnMobile: true },
  { key: "action", header: "Ação", cell: (r) => r.action, hideOnMobile: true },
];

function AdminAuditoria() {
  return (
    <div className="space-y-6">
      <PageHeader title="Auditoria" description="Quem fez o quê e quando. Horários em Brasília (America/Sao_Paulo)." />
      <DataTable<AuditRow>
        columns={columns}
        rows={[]}
        getRowId={(r) => r.id}
        toolbar={<SearchInput label="Buscar no registro" placeholder="Buscar por usuário, oficina ou ação" />}
        empty={<EmptyState icon={ScrollText} title="Nenhum registro de auditoria" description="Alterações importantes, como cancelamentos e estornos, serão registradas aqui." />}
      />
    </div>
  );
}
