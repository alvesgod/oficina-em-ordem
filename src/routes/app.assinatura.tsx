import { createFileRoute } from "@tanstack/react-router";
import { CreditCard, FileText } from "lucide-react";

import { DataTable, type Column } from "@/components/system/data-table";
import { Notice } from "@/components/system/notice";
import { PageHeader } from "@/components/system/page-header";
import { SectionCard } from "@/components/system/section-card";
import { EmptyState } from "@/components/system/states";
import { PaymentBadge, type PaymentStatus } from "@/components/system/status-badge";
import { formatBRL, formatDate } from "@/lib/format";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/app/assinatura")({
  head: () => pageHead("Assinatura", "Plano contratado, forma de pagamento e faturas do sistema.", { noindex: true }),
  component: Assinatura,
});

type InvoiceRow = { id: string; dueDate: string; description: string; status: PaymentStatus; amount: number };
const invoiceColumns: Column<InvoiceRow>[] = [
  { key: "dueDate", header: "Vencimento", cell: (r) => formatDate(r.dueDate) },
  { key: "description", header: "Descrição", cell: (r) => r.description, hideOnMobile: true },
  { key: "status", header: "Situação", cell: (r) => <PaymentBadge status={r.status} /> },
  { key: "amount", header: "Valor", cell: (r) => formatBRL(r.amount), align: "right" },
];

function Assinatura() {
  return (
    <div className="space-y-6">
      <PageHeader title="Assinatura" description="Seu plano, forma de pagamento e faturas." />
      <Notice title="Contratação de planos em breve">
        A escolha de plano e o pagamento da assinatura ainda não estão disponíveis. Nenhuma cobrança é feita neste momento.
      </Notice>
      <div className="grid gap-6 lg:grid-cols-2">
        <SectionCard title="Plano atual">
          <EmptyState icon={CreditCard} title="Nenhuma assinatura ativa" description="Quando a contratação for liberada, seu plano e a próxima cobrança aparecerão aqui." className="border-0 py-6" />
        </SectionCard>
        <SectionCard title="Forma de pagamento">
          <EmptyState icon={CreditCard} title="Nenhuma forma de pagamento" description="Você poderá pagar por Pix, boleto ou cartão de crédito." className="border-0 py-6" />
        </SectionCard>
      </div>
      <SectionCard title="Faturas" contentClassName="p-0">
        <DataTable<InvoiceRow>
          columns={invoiceColumns}
          rows={[]}
          getRowId={(r) => r.id}
          className="rounded-none border-0 shadow-none"
          empty={<EmptyState icon={FileText} title="Nenhuma fatura" description="As faturas da assinatura ficarão disponíveis aqui." />}
        />
      </SectionCard>
    </div>
  );
}
