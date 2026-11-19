import { createFileRoute } from "@tanstack/react-router";
import { BellRing, MessageSquareText, Plus } from "lucide-react";

import { DataTable, type Column } from "@/components/system/data-table";
import { FormDialog } from "@/components/system/form-dialog";
import { FormField } from "@/components/system/form-field";
import { PageHeader } from "@/components/system/page-header";
import { notifyNotAvailableYet } from "@/components/system/pending";
import { EmptyState } from "@/components/system/states";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { REMINDER_TYPES } from "@/config/finance";
import { formatDate, formatPlate } from "@/lib/format";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/_authenticated/app/crm")({
  head: () => pageHead("CRM e lembretes", "Lembretes de manutenção e histórico de contato com clientes.", { noindex: true }),
  component: Crm,
});

type ReminderRow = { id: string; customer: string; plate: string; type: string; dueDate: string; overdue: boolean };
type ContactRow = { id: string; date: string; customer: string; channel: string; summary: string };

const reminderColumns: Column<ReminderRow>[] = [
  { key: "customer", header: "Cliente", cell: (r) => <span className="font-medium">{r.customer}</span> },
  { key: "plate", header: "Veículo", cell: (r) => <span className="font-mono">{formatPlate(r.plate)}</span>, hideOnMobile: true },
  { key: "type", header: "Lembrete", cell: (r) => r.type },
  { key: "dueDate", header: "Previsto para", cell: (r) => (
    <span className="flex items-center gap-2">{formatDate(r.dueDate)}{r.overdue && <Badge variant="danger">Atrasado</Badge>}</span>
  ) },
];

const contactColumns: Column<ContactRow>[] = [
  { key: "date", header: "Data", cell: (r) => formatDate(r.date) },
  { key: "customer", header: "Cliente", cell: (r) => r.customer },
  { key: "channel", header: "Canal", cell: (r) => r.channel, hideOnMobile: true },
  { key: "summary", header: "Resumo", cell: (r) => r.summary, hideOnMobile: true },
];

function NewReminderDialog() {
  return (
    <FormDialog
      trigger={<Button><Plus />Novo lembrete</Button>}
      title="Novo lembrete de manutenção"
      description="Avise o cliente quando chegar a hora do próximo serviço."
      submitLabel="Agendar lembrete"
      onSubmit={() => notifyNotAvailableYet("Agendar lembretes")}
    >
      <FormField label="Cliente" required><Input placeholder="Busque pelo nome" /></FormField>
      <FormField label="Veículo" required><Input className="font-mono uppercase" placeholder="Placa" /></FormField>
      <FormField label="Tipo de lembrete" required className="sm:col-span-2">
        <Select>
          <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
          <SelectContent>{REMINDER_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
        </Select>
      </FormField>
      <FormField label="Data prevista" required><Input type="date" /></FormField>
      <FormField label="Ou na quilometragem"><Input inputMode="numeric" placeholder="Ex.: 50000" /></FormField>
      <FormField label="Observação" className="sm:col-span-2"><Textarea /></FormField>
    </FormDialog>
  );
}

function Crm() {
  return (
    <div className="space-y-6">
      <PageHeader title="CRM e lembretes" description="Traga o cliente de volta no momento certo." actions={<NewReminderDialog />} />
      <Tabs defaultValue="lembretes" className="space-y-4">
        <TabsList className="h-11">
          <TabsTrigger value="lembretes" className="h-9 px-4 text-sm">Lembretes</TabsTrigger>
          <TabsTrigger value="contatos" className="h-9 px-4 text-sm">Histórico de contatos</TabsTrigger>
        </TabsList>
        <TabsContent value="lembretes">
          <DataTable<ReminderRow>
            columns={reminderColumns}
            rows={[]}
            getRowId={(r) => r.id}
            empty={<EmptyState icon={BellRing} title="Nenhum lembrete agendado" description="Crie lembretes de troca de óleo, revisão e outros serviços periódicos." action={<NewReminderDialog />} />}
          />
        </TabsContent>
        <TabsContent value="contatos">
          <DataTable<ContactRow>
            columns={contactColumns}
            rows={[]}
            getRowId={(r) => r.id}
            empty={<EmptyState icon={MessageSquareText} title="Nenhum contato registrado" description="Ligações, mensagens e retornos com clientes ficarão registrados aqui." />}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
