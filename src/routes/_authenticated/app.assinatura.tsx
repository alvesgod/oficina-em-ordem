import { createFileRoute } from "@tanstack/react-router";
import { Check } from "lucide-react";

import { Notice } from "@/components/system/notice";
import { PageHeader } from "@/components/system/page-header";
import { SectionCard } from "@/components/system/section-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PLAN_FEATURES, PLANS, planTotal } from "@/config/plans";
import { formatBRL, formatDate } from "@/lib/format";
import { getOrganization } from "@/lib/organization.functions";
import { pageHead } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/app/assinatura")({
  loader: () => getOrganization(),
  head: () => pageHead("Assinatura", "Escolha o plano da sua oficina.", { noindex: true }),
  component: Assinatura,
});

function Assinatura() {
  const { subscription } = Route.useLoaderData();
  const daysLeft = subscription
    ? Math.max(0, Math.ceil((new Date(subscription.trial_end).getTime() - Date.now()) / 86400000))
    : null;
  return (
    <div className="space-y-6">
      <PageHeader
        title="Assinatura"
        description="Um só app para orçamento, clientes, veículos e agenda."
      />
      {subscription && subscription.status === "trialing" && (
        <Notice
          tone={daysLeft ? "info" : "warning"}
          title={
            daysLeft
              ? `Seu teste grátis termina em ${daysLeft} dia(s)`
              : "Seu teste grátis terminou"
          }
        >
          Teste de {formatDate(subscription.trial_start)} a {formatDate(subscription.trial_end)}.
          Escolha um plano para continuar usando sem interrupção.
        </Notice>
      )}
      <div className="grid gap-4 lg:grid-cols-3">
        {PLANS.map((p) => (
          <div
            key={p.code}
            className={cn(
              "relative flex flex-col rounded-lg border bg-card p-6 shadow-card",
              p.highlight && "border-primary ring-2 ring-primary",
            )}
          >
            {p.highlight && <Badge className="absolute -top-3 left-6">Mais escolhido</Badge>}
            <h2 className="font-display text-xl font-semibold">{p.name}</h2>
            <p className="mt-3">
              <span className="text-4xl font-bold tabular">{formatBRL(p.monthly)}</span>
              <span className="text-muted-foreground">/mês</span>
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              {p.months === 1
                ? "Cobrado todo mês"
                : `${formatBRL(planTotal(p))} a cada ${p.months} meses`}
            </p>
            <p className="mt-3 text-sm font-medium text-success">{p.note}</p>
            <Button
              className="mt-6"
              variant={p.highlight ? "default" : "outline"}
              disabled
              title="Pagamento online em breve"
            >
              Assinar {p.name.toLowerCase()}
            </Button>
          </div>
        ))}
      </div>
      <SectionCard title="Todos os planos incluem">
        <ul className="grid gap-3 sm:grid-cols-2">
          {PLAN_FEATURES.map((f) => (
            <li key={f} className="flex items-center gap-2">
              <Check className="size-5 text-success" aria-hidden />
              {f}
            </li>
          ))}
        </ul>
      </SectionCard>
      <p className="text-sm text-muted-foreground">
        O pagamento online (Pix e cartão) está sendo ativado. Nenhuma cobrança é feita durante o
        teste grátis.
      </p>
    </div>
  );
}
