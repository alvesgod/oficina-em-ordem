import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { UserPlus, Users } from "lucide-react";

import { DataTable, type Column } from "@/components/system/data-table";
import { FormDialog } from "@/components/system/form-dialog";
import { FormField } from "@/components/system/form-field";
import { PageHeader } from "@/components/system/page-header";
import { notifyNotAvailableYet } from "@/components/system/pending";
import { SectionCard } from "@/components/system/section-card";
import { EmptyState } from "@/components/system/states";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { UFS } from "@/config/brazil";
import { TEAM_ROLES } from "@/config/finance";
import { formatCEP, formatDocument, formatPhone } from "@/lib/format";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/_authenticated/app/configuracoes")({
  head: () => pageHead("Configurações", "Dados da oficina, equipe, preferências e notificações.", { noindex: true }),
  component: Configuracoes,
});

type MemberRow = { id: string; name: string; email: string; role: string };
const memberColumns: Column<MemberRow>[] = [
  { key: "name", header: "Nome", cell: (r) => <span className="font-medium">{r.name}</span> },
  { key: "email", header: "E-mail", cell: (r) => r.email, hideOnMobile: true },
  { key: "role", header: "Função", cell: (r) => r.role },
];

function ShopForm() {
  const [doc, setDoc] = useState("");
  const [phone, setPhone] = useState("");
  const [cep, setCep] = useState("");
  return (
    <SectionCard title="Dados da oficina" description="Aparecem nas ordens de serviço, orçamentos e recibos.">
      <form
        className="grid gap-5 sm:grid-cols-6"
        onSubmit={(e) => { e.preventDefault(); notifyNotAvailableYet("Salvar os dados da oficina"); }}
      >
        <FormField label="Nome fantasia" required className="sm:col-span-3"><Input /></FormField>
        <FormField label="Razão social" className="sm:col-span-3"><Input /></FormField>
        <FormField label="CNPJ ou CPF" required className="sm:col-span-3">
          <Input inputMode="numeric" value={doc} onChange={(e) => setDoc(formatDocument(e.target.value))} />
        </FormField>
        <FormField label="Telefone / WhatsApp" required className="sm:col-span-3">
          <Input type="tel" inputMode="numeric" value={phone} onChange={(e) => setPhone(formatPhone(e.target.value))} />
        </FormField>
        <FormField label="CEP" className="sm:col-span-2">
          <Input inputMode="numeric" value={cep} onChange={(e) => setCep(formatCEP(e.target.value))} />
        </FormField>
        <FormField label="Endereço" className="sm:col-span-4"><Input placeholder="Rua, número e complemento" /></FormField>
        <FormField label="Cidade" className="sm:col-span-4"><Input /></FormField>
        <FormField label="UF" className="sm:col-span-2">
          <Select>
            <SelectTrigger><SelectValue placeholder="UF" /></SelectTrigger>
            <SelectContent>{UFS.map((uf) => <SelectItem key={uf} value={uf}>{uf}</SelectItem>)}</SelectContent>
          </Select>
        </FormField>
        <div className="flex justify-end sm:col-span-6">
          <Button type="submit">Salvar alterações</Button>
        </div>
      </form>
    </SectionCard>
  );
}

function InviteDialog() {
  return (
    <FormDialog
      trigger={<Button><UserPlus />Convidar pessoa</Button>}
      title="Convidar para a equipe"
      description="A pessoa receberá um e-mail para criar o acesso."
      submitLabel="Enviar convite"
      onSubmit={() => notifyNotAvailableYet("Convidar pessoas para a equipe")}
    >
      <FormField label="Nome" required><Input /></FormField>
      <FormField label="E-mail" required><Input type="email" /></FormField>
      <FormField label="Função" required className="sm:col-span-2">
        <Select>
          <SelectTrigger><SelectValue placeholder="Selecione a função" /></SelectTrigger>
          <SelectContent>
            {TEAM_ROLES.map((r) => (
              <SelectItem key={r.value} value={r.value}>{r.label} — {r.text}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FormField>
    </FormDialog>
  );
}

function ToggleRow({ title, text, defaultChecked }: { title: string; text: string; defaultChecked?: boolean }) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-6 py-4">
      <span className="space-y-0.5">
        <span className="block text-base font-medium text-foreground">{title}</span>
        <span className="block text-sm text-muted-foreground">{text}</span>
      </span>
      <Switch defaultChecked={defaultChecked ?? false} className="mt-1" />
    </label>
  );
}

function Configuracoes() {
  return (
    <div className="space-y-6">
      <PageHeader title="Configurações" description="Ajuste o sistema ao jeito da sua oficina." />
      <Tabs defaultValue="oficina" className="space-y-4">
        <TabsList className="h-11 w-full justify-start overflow-x-auto sm:w-auto">
          <TabsTrigger value="oficina" className="h-9 px-4 text-sm">Oficina</TabsTrigger>
          <TabsTrigger value="equipe" className="h-9 px-4 text-sm">Equipe</TabsTrigger>
          <TabsTrigger value="preferencias" className="h-9 px-4 text-sm">Preferências</TabsTrigger>
          <TabsTrigger value="notificacoes" className="h-9 px-4 text-sm">Notificações</TabsTrigger>
        </TabsList>
        <TabsContent value="oficina"><ShopForm /></TabsContent>
        <TabsContent value="equipe" className="space-y-4">
          <div className="flex justify-end"><InviteDialog /></div>
          <DataTable<MemberRow>
            columns={memberColumns}
            rows={[]}
            getRowId={(r) => r.id}
            empty={<EmptyState icon={Users} title="Nenhuma pessoa na equipe ainda" description="Convide atendentes, mecânicos e o financeiro, cada um com o acesso adequado." />}
          />
        </TabsContent>
        <TabsContent value="preferencias">
          <SectionCard title="Ordens de serviço" contentClassName="divide-y py-0">
            <ToggleRow title="Exigir aprovação do orçamento" text="A ordem só entra em execução depois da aprovação do cliente." defaultChecked />
            <ToggleRow title="Registrar quilometragem na entrada" text="Pede a quilometragem ao abrir cada ordem de serviço." defaultChecked />
            <ToggleRow title="Mostrar garantia no recibo" text="Inclui o prazo de garantia dos serviços no recibo impresso." />
          </SectionCard>
        </TabsContent>
        <TabsContent value="notificacoes">
          <SectionCard title="Avisos por e-mail" contentClassName="divide-y py-0">
            <ToggleRow title="Orçamento aprovado" text="Receber um aviso quando o cliente aprovar um orçamento." defaultChecked />
            <ToggleRow title="Contas vencendo" text="Resumo diário das contas a pagar e a receber do dia." defaultChecked />
            <ToggleRow title="Lembretes de manutenção" text="Lista semanal de clientes com revisão próxima." />
          </SectionCard>
        </TabsContent>
      </Tabs>
    </div>
  );
}
