import { createFileRoute, Link } from "@tanstack/react-router";
import { Building2, ChevronRight, CircleDollarSign, CreditCard, FlaskConical, ScrollText } from "lucide-react";

import { Notice } from "@/components/system/notice";
import { PageHeader } from "@/components/system/page-header";
import { SectionCard } from "@/components/system/section-card";
import { StatCard } from "@/components/system/stat-card";
import { EmptyState } from "@/components/system/states";
import { Button } from "@/components/ui/button";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/_authenticated/admin/")({
  head: () => pageHead("Superadmin — Visão geral", "Indicadores da plataforma: oficinas, assinaturas e receita recorrente.", { noindex: true }),
  component: AdminHome,
});

function AdminHome() {
  return (
    <div className="space-y-6">
      <PageHeader title="Visão geral da plataforma" description="Acompanhe oficinas, assinaturas e atividade do sistema." />
      <Notice tone="warning" title="Área restrita">
        Esta área será liberada apenas para administradores da plataforma assim que o controle de acesso for ativado.
      </Notice>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Oficinas ativas" value={null} hint="Sem dados ainda" icon={Building2} />
        <StatCard label="Em período de teste" value={null} hint="Sem dados ainda" icon={FlaskConical} />
        <StatCard label="Assinaturas ativas" value={null} hint="Sem dados ainda" icon={CreditCard} />
        <StatCard label="Receita recorrente mensal" value={null} hint="Sem dados ainda" icon={CircleDollarSign} />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <SectionCard title="Oficinas recentes" actions={<Button variant="ghost" size="sm" asChild><Link to="/admin/oficinas">Ver todas<ChevronRight /></Link></Button>}>
          <EmptyState icon={Building2} title="Nenhuma oficina cadastrada" description="Novos cadastros aparecerão aqui." className="border-0 py-8" />
        </SectionCard>
        <SectionCard title="Atividade recente" actions={<Button variant="ghost" size="sm" asChild><Link to="/admin/auditoria">Auditoria<ChevronRight /></Link></Button>}>
          <EmptyState icon={ScrollText} title="Nenhuma atividade registrada" description="Ações administrativas e financeiras importantes ficam registradas." className="border-0 py-8" />
        </SectionCard>
      </div>
    </div>
  );
}
