import { createFileRoute } from "@tanstack/react-router";
import { ArrowDownCircle, ArrowUpCircle, Landmark, Minus, Plus, Receipt, Scale } from "lucide-react";

import { DataTable, type Column } from "@/components/system/data-table";
import { FormDialog } from "@/components/system/form-dialog";
import { FormField } from "@/components/system/form-field";
import { PageHeader } from "@/components/system/page-header";
import { notifyNotAvailableYet } from "@/components/system/pending";
import { StatCard } from "@/components/system/stat-card";
import { EmptyState } from "@/components/system/states";
import { PaymentBadge, type PaymentStatus } from "@/components/system/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PAYMENT_METHODS } from "@/config/finance";
import { formatBRL, formatDate } from "@/lib/format";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/_authenticated/app/financeiro")({
  head: () => pageHead("Financeiro", "Entradas, saídas, contas a pagar e a receber da oficina.", { noindex: true }),
  component: Financeiro,
});

type EntryRow = { id: string; description: string; dueDate: string; method: string; status: PaymentStatus; amount: number };

const columns: Column<EntryRow>[] = [
  { key: "description", header: "Descrição", cell: (r) => <span className="font-medium">{r.description}</span> },
  { key: "dueDate", header: "Vencimento", cell: (r) => formatDate(r.dueDate), hideOnMobile: true },
  { key: "method", header: "Forma", cell: (r) => r.method, hideOnMobile: true },
  { key: "status", header: "Situação", cell: (r) => <PaymentBadge status={r.status} /> },
  { key: "amount", header: "Valor", cell: (r) => formatBRL(r.amount), align: "right" },
];

function EntryDialog({ kind }: { kind: "receita" | "despesa" }) {
  const isIncome = kind === "receita";
  return (
    <FormDialog
      trigger={
        <Button variant={isIncome ? "default" : "outline"}>
          {isIncome ? <Plus /> : <Minus />}
          {isIncome ? "Nova receita" : "Nova despesa"}
        </Button>
      }
      title={isIncome ? "Nova receita" : "Nova despesa"}
      submitLabel="Salvar lançamento"
      onSubmit={() => notifyNotAvailableYet("Registrar lançamentos financeiros")}
    >
      <FormField label="Descrição" required className="sm:col-span-2">
        <Input placeholder={isIncome ? "Ex.: Pagamento da OS" : "Ex.: Compra de peças"} />
      </FormField>
      <FormField label="Valor (R$)" required><Input inputMode="decimal" placeholder="0,00" /></FormField>
      <FormField label="Vencimento" required><Input type="date" /></FormField>
      <FormField label="Forma de pagamento" className="sm:col-span-2">
        <Select>
          <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
          <SelectContent>{PAYMENT_METHODS.map((m) => <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>)}</SelectContent>
        </Select>
      </FormField>
    </FormDialog>
  );
}

function EntriesTable({ title, text }: { title: string; text: string }) {
  return (
    <DataTable<EntryRow>
      columns={columns}
      rows={[]}
      getRowId={(r) => r.id}
      empty={<EmptyState icon={Receipt} title={title} description={text} />}
    />
  );
}

function Financeiro() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Financeiro"
        description="Controle o dinheiro que entra e sai da oficina."
        actions={<><EntryDialog kind="despesa" /><EntryDialog kind="receita" /></>}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Recebido no mês" value={null} hint="Sem lançamentos" icon={ArrowDownCircle} />
        <StatCard label="A receber" value={null} hint="Sem lançamentos" icon={Landmark} />
        <StatCard label="A pagar" value={null} hint="Sem lançamentos" icon={ArrowUpCircle} />
        <StatCard label="Saldo do mês" value={null} hint="Sem lançamentos" icon={Scale} />
      </div>

      <Tabs defaultValue="lancamentos" className="space-y-4">
        <TabsList className="h-11 w-full justify-start overflow-x-auto sm:w-auto">
          <TabsTrigger value="lancamentos" className="h-9 px-4 text-sm">Lançamentos</TabsTrigger>
          <TabsTrigger value="receber" className="h-9 px-4 text-sm">Contas a receber</TabsTrigger>
          <TabsTrigger value="pagar" className="h-9 px-4 text-sm">Contas a pagar</TabsTrigger>
        </TabsList>
        <TabsContent value="lancamentos">
          <EntriesTable title="Nenhum lançamento registrado" text="Receitas e despesas da oficina aparecerão aqui." />
        </TabsContent>
        <TabsContent value="receber">
          <EntriesTable title="Nenhuma conta a receber" text="Valores pendentes de clientes aparecerão aqui." />
        </TabsContent>
        <TabsContent value="pagar">
          <EntriesTable title="Nenhuma conta a pagar" text="Fornecedores, aluguel e outras despesas aparecerão aqui." />
        </TabsContent>
      </Tabs>
    </div>
  );
}
