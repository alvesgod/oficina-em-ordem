import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Plus, Users } from "lucide-react";

import { DataTable, type Column } from "@/components/system/data-table";
import { FormDialog } from "@/components/system/form-dialog";
import { FormField } from "@/components/system/form-field";
import { PageHeader } from "@/components/system/page-header";
import { notifyNotAvailableYet } from "@/components/system/pending";
import { SearchInput } from "@/components/system/search-input";
import { EmptyState } from "@/components/system/states";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { formatCNPJ, formatCPF, formatDate, formatPhone } from "@/lib/format";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/_authenticated/app/clientes")({
  head: () => pageHead("Clientes", "Cadastro de clientes da oficina com contato e histórico.", { noindex: true }),
  component: Clientes,
});

type CustomerRow = { id: string; name: string; document: string; phone: string; vehicles: number; lastVisit: string | null };

const columns: Column<CustomerRow>[] = [
  { key: "name", header: "Nome", cell: (r) => <span className="font-medium">{r.name}</span> },
  { key: "document", header: "CPF / CNPJ", cell: (r) => <span className="tabular">{r.document}</span>, hideOnMobile: true },
  { key: "phone", header: "Telefone", cell: (r) => <span className="tabular">{formatPhone(r.phone)}</span> },
  { key: "vehicles", header: "Veículos", cell: (r) => r.vehicles, align: "right", hideOnMobile: true },
  { key: "lastVisit", header: "Último atendimento", cell: (r) => (r.lastVisit ? formatDate(r.lastVisit) : "—"), hideOnMobile: true },
];

function NewCustomerDialog() {
  const [type, setType] = useState<"pf" | "pj">("pf");
  const [doc, setDoc] = useState("");
  const [phone, setPhone] = useState("");
  return (
    <FormDialog
      trigger={<Button><Plus />Novo cliente</Button>}
      title="Novo cliente"
      submitLabel="Cadastrar cliente"
      onSubmit={() => notifyNotAvailableYet("O cadastro de clientes")}
    >
      <FormField label="Tipo de cliente" required>
        <Select value={type} onValueChange={(v) => { setType(v as "pf" | "pj"); setDoc(""); }}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="pf">Pessoa física</SelectItem>
            <SelectItem value="pj">Pessoa jurídica</SelectItem>
          </SelectContent>
        </Select>
      </FormField>
      <FormField label={type === "pf" ? "CPF" : "CNPJ"}>
        <Input
          inputMode="numeric"
          placeholder={type === "pf" ? "000.000.000-00" : "00.000.000/0000-00"}
          value={doc}
          onChange={(e) => setDoc(type === "pf" ? formatCPF(e.target.value) : formatCNPJ(e.target.value))}
        />
      </FormField>
      <FormField label={type === "pf" ? "Nome completo" : "Razão social"} required className="sm:col-span-2"><Input /></FormField>
      <FormField label="Telefone / WhatsApp" required>
        <Input type="tel" inputMode="numeric" placeholder="(00) 00000-0000" value={phone} onChange={(e) => setPhone(formatPhone(e.target.value))} />
      </FormField>
      <FormField label="E-mail"><Input type="email" placeholder="cliente@email.com" /></FormField>
    </FormDialog>
  );
}

function Clientes() {
  return (
    <div className="space-y-6">
      <PageHeader title="Clientes" description="Pessoas e empresas atendidas pela oficina." actions={<NewCustomerDialog />} />
      <DataTable<CustomerRow>
        columns={columns}
        rows={[]}
        getRowId={(r) => r.id}
        toolbar={<SearchInput label="Buscar clientes" placeholder="Buscar por nome, CPF/CNPJ ou telefone" />}
        empty={
          <EmptyState
            icon={Users}
            title="Nenhum cliente cadastrado"
            description="Cadastre clientes para vincular veículos, ordens de serviço e lembretes."
            action={<NewCustomerDialog />}
          />
        }
      />
    </div>
  );
}
