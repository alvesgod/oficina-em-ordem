import { createFileRoute } from "@tanstack/react-router";
import { CreditCard } from "lucide-react";

import { DataTable, type Column } from "@/components/system/data-table";
import { PageHeader } from "@/components/system/page-header";
import { EmptyState } from "@/components/system/states";
import { SubscriptionBadge, subscriptionStatus, type SubscriptionStatus } from "@/components/system/status-badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { formatBRL, formatDate } from "@/lib/format";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/_authenticated/admin/assinaturas")({
  head: () => pageHead("Superadmin — Assinaturas", "Assinaturas das oficinas, situação e próximas cobranças.", { noindex: true }),
  component: AdminAssinaturas,
});

type SubRow = { id: string; shop: string; plan: string; status: SubscriptionStatus; nextCharge: string | null; amount: number };
const columns: Column<SubRow>[] = [
  { key: "shop", header: "Oficina", cell: (r) => <span className="font-medium">{r.shop}</span> },
  { key: "plan", header: "Plano", cell: (r) => r.plan, hideOnMobile: true },
  { key: "status", header: "Situação", cell: (r) => <SubscriptionBadge status={r.status} /> },
  { key: "nextCharge", header: "Próxima cobrança", cell: (r) => (r.nextCharge ? formatDate(r.nextCharge) : "—"), hideOnMobile: true },
  { key: "amount", header: "Valor mensal", cell: (r) => formatBRL(r.amount), align: "right" },
];

function AdminAssinaturas() {
  return (
    <div className="space-y-6">
      <PageHeader title="Assinaturas" description="Situação de pagamento de cada oficina." />
      <DataTable<SubRow>
        columns={columns}
        rows={[]}
        getRowId={(r) => r.id}
        toolbar={
          <Select defaultValue="todas">
            <SelectTrigger className="sm:w-60" aria-label="Filtrar por situação"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="todas">Todas as situações</SelectItem>
              {Object.entries(subscriptionStatus).map(([k, v]) => <SelectItem key={k} value={k}>{v.label}</SelectItem>)}
            </SelectContent>
          </Select>
        }
        empty={<EmptyState icon={CreditCard} title="Nenhuma assinatura registrada" description="As assinaturas aparecerão aqui quando a cobrança recorrente for ativada." />}
      />
    </div>
  );
}
