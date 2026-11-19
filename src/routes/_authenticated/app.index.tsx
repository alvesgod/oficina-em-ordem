import { createFileRoute, Link } from "@tanstack/react-router";
import { BellRing, Car, CheckCircle2, ChevronRight, CircleDollarSign, ClipboardList, Plus, Wallet } from "lucide-react";

import { EmptyState } from "@/components/system/states";
import { Notice } from "@/components/system/notice";
import { PageHeader } from "@/components/system/page-header";
import { SectionCard } from "@/components/system/section-card";
import { StatCard } from "@/components/system/stat-card";
import { Button } from "@/components/ui/button";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/_authenticated/app/")({
  head: () => pageHead("Painel", "Visão geral da oficina: ordens em andamento, faturamento e lembretes.", { noindex: true }),
  component: Painel,
});

const firstSteps = [
  { title: "Complete os dados da oficina", text: "Nome, CNPJ e endereço aparecem nas ordens de serviço.", to: "/onboarding" },
  { title: "Cadastre seu primeiro cliente", text: "Com telefone para avisar quando o carro estiver pronto.", to: "/app/clientes" },
  { title: "Registre um veículo", text: "Placa, modelo e quilometragem atual.", to: "/app/veiculos" },
  { title: "Abra uma ordem de serviço", text: "Monte o orçamento e envie para aprovação.", to: "/app/ordens-de-servico" },
] as const;

function Painel() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Painel"
        description="Acompanhe o que está acontecendo na oficina hoje."
        actions={<Button asChild><Link to="/app/ordens-de-servico"><Plus />Nova ordem de serviço</Link></Button>}
      />

      <Notice title="Sua oficina ainda não tem movimentação">
        Os indicadores abaixo serão preenchidos automaticamente conforme você registrar ordens, clientes e lançamentos.
      </Notice>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Ordens em aberto" value={null} hint="Sem dados ainda" icon={ClipboardList} />
        <StatCard label="Veículos no pátio" value={null} hint="Sem dados ainda" icon={Car} />
        <StatCard label="Faturamento do mês" value={null} hint="Sem dados ainda" icon={CircleDollarSign} />
        <StatCard label="A receber" value={null} hint="Sem dados ainda" icon={Wallet} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <SectionCard
          title="Ordens de serviço recentes"
          actions={<Button variant="ghost" size="sm" asChild><Link to="/app/ordens-de-servico">Ver todas<ChevronRight /></Link></Button>}
        >
          <EmptyState
            icon={ClipboardList}
            title="Nenhuma ordem de serviço ainda"
            description="As últimas ordens abertas aparecerão aqui com o status de cada veículo."
            className="border-0 py-8"
          />
        </SectionCard>

        <SectionCard title="Primeiros passos" description="Deixe o sistema pronto para o dia a dia.">
          <ol className="space-y-1">
            {firstSteps.map((s) => (
              <li key={s.title}>
                <Link to={s.to} className="flex items-start gap-3 rounded-md p-3 transition-colors hover:bg-muted">
                  <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-muted-foreground" aria-hidden />
                  <span className="min-w-0 flex-1">
                    <span className="block text-base font-medium text-foreground">{s.title}</span>
                    <span className="block text-sm text-muted-foreground">{s.text}</span>
                  </span>
                  <ChevronRight className="mt-1 size-4 text-muted-foreground" aria-hidden />
                </Link>
              </li>
            ))}
          </ol>
        </SectionCard>
      </div>

      <SectionCard
        title="Próximos lembretes de manutenção"
        actions={<Button variant="ghost" size="sm" asChild><Link to="/app/crm">Abrir CRM<ChevronRight /></Link></Button>}
      >
        <EmptyState
          icon={BellRing}
          title="Nenhum lembrete agendado"
          description="Lembretes de troca de óleo e revisão ajudam o cliente a voltar na hora certa."
          className="border-0 py-8"
        />
      </SectionCard>
    </div>
  );
}
