import { createFileRoute } from "@tanstack/react-router";
import { ClipboardList, Plus } from "lucide-react";
import { toast } from "sonner";

import { DataTable } from "@/components/system/data-table";
import { FormDialog } from "@/components/system/form-dialog";
import { FormField } from "@/components/system/form-field";
import { Notice } from "@/components/system/notice";
import { PageHeader } from "@/components/system/page-header";
import { PasswordInput } from "@/components/system/password-input";
import { SectionCard } from "@/components/system/section-card";
import { StatCard } from "@/components/system/stat-card";
import { EmptyState, ErrorState, LoadingState, StatGridSkeleton } from "@/components/system/states";
import {
  PaymentBadge,
  paymentStatus,
  ServiceOrderBadge,
  serviceOrderStatus,
  SubscriptionBadge,
  subscriptionStatus,
  type PaymentStatus,
  type ServiceOrderStatus,
  type SubscriptionStatus,
} from "@/components/system/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { formatBRL, formatCNPJ, formatCPF, formatDate, formatDateTime, formatPhone, formatPlate } from "@/lib/format";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/_authenticated/admin/guia-de-interface")({
  head: () => pageHead("Guia de interface", "Cores, tipografia e componentes do sistema.", { noindex: true }),
  component: Guia,
});

const swatches = [
  { name: "Primária", cls: "bg-primary" },
  { name: "Destaque da marca", cls: "bg-brand" },
  { name: "Fundo", cls: "bg-background" },
  { name: "Superfície", cls: "bg-card" },
  { name: "Neutro", cls: "bg-muted" },
  { name: "Menu lateral", cls: "bg-sidebar" },
  { name: "Sucesso", cls: "bg-success" },
  { name: "Atenção", cls: "bg-warning" },
  { name: "Informação", cls: "bg-info" },
  { name: "Erro", cls: "bg-destructive" },
];

const sample = new Date("2026-11-19T13:30:00Z");

function Guia() {
  return (
    <div className="space-y-8">
      <PageHeader title="Guia de interface" description="Referência visual para manter todas as telas consistentes." />

      <SectionCard title="Cores">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
          {swatches.map((s) => (
            <div key={s.name} className="space-y-2">
              <div className={`h-16 rounded-md border ${s.cls}`} />
              <p className="text-sm font-medium">{s.name}</p>
            </div>
          ))}
        </div>
      </SectionCard>

      <SectionCard title="Tipografia" description="Archivo para títulos, IBM Plex Sans para textos. Corpo com no mínimo 14px.">
        <div className="space-y-3">
          <p className="font-display text-4xl font-extrabold">Título de página</p>
          <p className="font-display text-2xl font-bold">Título de seção</p>
          <p className="font-display text-lg font-semibold">Título de cartão</p>
          <p className="text-base">Texto padrão para conteúdo, formulários e tabelas.</p>
          <p className="text-sm text-muted-foreground">Texto auxiliar para dicas e descrições.</p>
          <div className="grid gap-2 rounded-md bg-muted p-4 text-sm sm:grid-cols-2">
            <span>Valor: <strong className="tabular">{formatBRL(1234.5)}</strong></span>
            <span>Data: <strong className="tabular">{formatDate(sample)}</strong></span>
            <span>Data e hora: <strong className="tabular">{formatDateTime(sample)}</strong></span>
            <span>Telefone: <strong className="tabular">{formatPhone("11987654321")}</strong></span>
            <span>CPF: <strong className="tabular">{formatCPF("12345678909")}</strong></span>
            <span>CNPJ: <strong className="tabular">{formatCNPJ("12345678000195")}</strong></span>
            <span>Placa: <strong className="font-mono">{formatPlate("abc1d23")} · {formatPlate("abc1234")}</strong></span>
          </div>
        </div>
      </SectionCard>

      <SectionCard title="Botões">
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <Button><Plus />Principal</Button>
            <Button variant="outline">Secundário</Button>
            <Button variant="secondary">Neutro</Button>
            <Button variant="ghost">Discreto</Button>
            <Button variant="brand">Destaque</Button>
            <Button variant="destructive">Excluir</Button>
            <Button variant="link">Link</Button>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button size="sm">Pequeno</Button>
            <Button>Padrão</Button>
            <Button size="lg">Grande</Button>
            <Button loading>Salvando</Button>
            <Button disabled>Desabilitado</Button>
          </div>
        </div>
      </SectionCard>

      <SectionCard title="Campos de formulário">
        <div className="grid gap-5 sm:grid-cols-2">
          <FormField label="Nome do cliente" hint="Como aparece na ordem de serviço." required><Input placeholder="Nome completo" /></FormField>
          <FormField label="E-mail" error="Informe um e-mail válido"><Input defaultValue="cliente@" /></FormField>
          <FormField label="Forma de pagamento">
            <Select>
              <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="pix">Pix</SelectItem>
                <SelectItem value="dinheiro">Dinheiro</SelectItem>
                <SelectItem value="credito">Cartão de crédito</SelectItem>
              </SelectContent>
            </Select>
          </FormField>
          <FormField label="Senha"><PasswordInput /></FormField>
          <FormField label="Observações" className="sm:col-span-2"><Textarea placeholder="Detalhes do atendimento" /></FormField>
          <label className="flex items-center gap-3 text-base"><Switch defaultChecked />Opção ativada</label>
          <FormField label="Campo desabilitado"><Input disabled placeholder="Indisponível" /></FormField>
        </div>
      </SectionCard>

      <SectionCard title="Etiquetas de status">
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">{(Object.keys(serviceOrderStatus) as ServiceOrderStatus[]).map((s) => <ServiceOrderBadge key={s} status={s} />)}</div>
          <div className="flex flex-wrap gap-2">{(Object.keys(paymentStatus) as PaymentStatus[]).map((s) => <PaymentBadge key={s} status={s} />)}</div>
          <div className="flex flex-wrap gap-2">{(Object.keys(subscriptionStatus) as SubscriptionStatus[]).map((s) => <SubscriptionBadge key={s} status={s} />)}</div>
        </div>
      </SectionCard>

      <SectionCard title="Avisos e notificações">
        <div className="space-y-3">
          <Notice title="Informação">Mensagem informativa dentro da página.</Notice>
          <Notice tone="success" title="Tudo certo">Confirmação de uma ação concluída.</Notice>
          <Notice tone="warning" title="Atenção">Algo precisa da sua atenção.</Notice>
          <Notice tone="danger" title="Erro">Algo deu errado e precisa ser corrigido.</Notice>
          <div className="flex flex-wrap gap-2 pt-2">
            <Button variant="outline" onClick={() => toast.success("Exemplo de sucesso", { description: "Mensagem curta de confirmação." })}>Notificação de sucesso</Button>
            <Button variant="outline" onClick={() => toast.error("Exemplo de erro", { description: "Explique o que fazer em seguida." })}>Notificação de erro</Button>
            <Button variant="outline" onClick={() => toast.info("Exemplo informativo")}>Notificação informativa</Button>
          </div>
        </div>
      </SectionCard>

      <SectionCard title="Janela de formulário">
        <FormDialog
          trigger={<Button variant="outline">Abrir janela de exemplo</Button>}
          title="Exemplo de janela"
          description="Janelas são usadas para cadastros rápidos."
          onSubmit={() => true}
          submitLabel="Fechar"
        >
          <FormField label="Campo" className="sm:col-span-2"><Input /></FormField>
        </FormDialog>
      </SectionCard>

      <SectionCard title="Indicadores">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Sem dados" value={null} hint="Mostra um traço, nunca um zero inventado" icon={ClipboardList} />
        </div>
      </SectionCard>

      <SectionCard title="Estados de carregamento, vazio e erro" contentClassName="space-y-6">
        <StatGridSkeleton count={2} />
        <DataTable columns={[{ key: "a", header: "Coluna", cell: () => null }, { key: "b", header: "Coluna", cell: () => null }, { key: "c", header: "Coluna", cell: () => null }]} rows={[]} getRowId={() => ""} loading empty={null} />
        <LoadingState />
        <EmptyState icon={ClipboardList} title="Nada por aqui ainda" description="Explique o que vai aparecer e como começar." action={<Button><Plus />Ação principal</Button>} />
        <ErrorState onRetry={() => toast.info("Tentando novamente…")} />
      </SectionCard>
    </div>
  );
}
