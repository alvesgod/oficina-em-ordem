import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ClipboardList, Plus } from "lucide-react";

import { DataTable, type Column } from "@/components/system/data-table";
import { FormDialog } from "@/components/system/form-dialog";
import { FormField } from "@/components/system/form-field";
import { PageHeader } from "@/components/system/page-header";
import { notifyNotAvailableYet } from "@/components/system/pending";
import { SearchInput } from "@/components/system/search-input";
import { EmptyState } from "@/components/system/states";
import { ServiceOrderBadge, serviceOrderStatus, type ServiceOrderStatus } from "@/components/system/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { formatBRL, formatDate, formatPlate } from "@/lib/format";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/_authenticated/app/ordens-de-servico")({
  head: () => pageHead("Ordens de serviço", "Orçamentos, aprovações e serviços em execução na oficina.", { noindex: true }),
  component: OrdensDeServico,
});

type OrderRow = { id: string; number: number; customer: string; plate: string; status: ServiceOrderStatus; openedAt: string; total: number };

const columns: Column<OrderRow>[] = [
  { key: "number", header: "Nº", cell: (r) => <span className="tabular font-semibold">#{r.number}</span> },
  { key: "customer", header: "Cliente", cell: (r) => r.customer },
  { key: "plate", header: "Veículo", cell: (r) => <span className="tabular font-mono">{formatPlate(r.plate)}</span>, hideOnMobile: true },
  { key: "status", header: "Status", cell: (r) => <ServiceOrderBadge status={r.status} /> },
  { key: "openedAt", header: "Abertura", cell: (r) => formatDate(r.openedAt), hideOnMobile: true },
  { key: "total", header: "Total", cell: (r) => formatBRL(r.total), align: "right" },
];

function NewOrderDialog() {
  const [plate, setPlate] = useState("");
  return (
    <FormDialog
      trigger={<Button><Plus />Nova ordem de serviço</Button>}
      title="Nova ordem de serviço"
      description="Registre a entrada do veículo. Peças e mão de obra podem ser adicionadas depois."
      submitLabel="Abrir ordem"
      onSubmit={() => notifyNotAvailableYet("Abrir ordens de serviço")}
    >
      <FormField label="Cliente" required className="sm:col-span-2"><Input placeholder="Busque pelo nome, CPF ou telefone" /></FormField>
      <FormField label="Placa do veículo" required>
        <Input className="font-mono uppercase" placeholder="ABC1D23" value={plate} onChange={(e) => setPlate(formatPlate(e.target.value))} />
      </FormField>
      <FormField label="Quilometragem atual"><Input inputMode="numeric" placeholder="Ex.: 45000" /></FormField>
      <FormField label="Relato do cliente" required className="sm:col-span-2">
        <Textarea placeholder="Descreva o problema informado pelo cliente" />
      </FormField>
    </FormDialog>
  );
}

function OrdensDeServico() {
  return (
    <div className="space-y-6">
      <PageHeader title="Ordens de serviço" description="Acompanhe cada veículo do orçamento à entrega." actions={<NewOrderDialog />} />
      <DataTable<OrderRow>
        columns={columns}
        rows={[]}
        getRowId={(r) => r.id}
        toolbar={
          <>
            <SearchInput label="Buscar ordens" placeholder="Buscar por número, cliente ou placa" />
            <Select defaultValue="todas">
              <SelectTrigger className="sm:w-56" aria-label="Filtrar por status"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="todas">Todos os status</SelectItem>
                {Object.entries(serviceOrderStatus).map(([k, v]) => <SelectItem key={k} value={k}>{v.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </>
        }
        empty={
          <EmptyState
            icon={ClipboardList}
            title="Nenhuma ordem de serviço cadastrada"
            description="Abra a primeira ordem quando um veículo chegar à oficina."
            action={<NewOrderDialog />}
          />
        }
      />
    </div>
  );
}
