import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BellRing, Car, ClipboardList, Smartphone, Users, Wallet } from "lucide-react";

import { PublicLayout } from "@/components/layout/public-layout";
import { ServiceOrderBadge, type ServiceOrderStatus } from "@/components/system/status-badge";
import { Button } from "@/components/ui/button";
import { APP_NAME } from "@/config/app";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/")({
  head: () =>
    pageHead(
      "Sistema de gestão para oficinas mecânicas",
      "Ordens de serviço, clientes, veículos, financeiro e lembretes de revisão em um só lugar. Feito para oficinas brasileiras.",
    ),
  component: Home,
});

const flow: { status: ServiceOrderStatus; text: string }[] = [
  { status: "orcamento", text: "Monte o orçamento com peças e mão de obra" },
  { status: "aprovada", text: "Registre a aprovação do cliente" },
  { status: "em_execucao", text: "Acompanhe o serviço no pátio" },
  { status: "concluida", text: "Finalize e gere a cobrança" },
  { status: "entregue", text: "Entregue o veículo e agende a próxima revisão" },
];

const features = [
  { icon: ClipboardList, title: "Ordens de serviço", text: "Do orçamento à entrega, com status claros para toda a equipe." },
  { icon: Users, title: "Clientes", text: "Cadastro com CPF ou CNPJ, telefone e histórico de atendimentos." },
  { icon: Car, title: "Veículos", text: "Placa, modelo, quilometragem e todos os serviços já realizados." },
  { icon: Wallet, title: "Financeiro", text: "Contas a pagar e a receber, entradas e saídas em reais." },
  { icon: BellRing, title: "CRM e lembretes", text: "Lembretes de troca de óleo e revisão para o cliente voltar." },
  { icon: Smartphone, title: "No celular ou no computador", text: "Use no balcão, no pátio ou em casa, em qualquer tela." },
];

function Home() {
  return (
    <PublicLayout>
      <section className="border-b bg-card">
        <div className="mx-auto grid max-w-6xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:py-24">
          <div className="space-y-6">
            <p className="text-sm font-semibold uppercase tracking-wider text-primary">Gestão para oficinas mecânicas</p>
            <h1 className="text-4xl font-extrabold leading-[1.1] text-foreground sm:text-5xl">
              Sua oficina no controle, do orçamento à entrega.
            </h1>
            <p className="max-w-xl text-lg text-muted-foreground">
              O {APP_NAME} reúne ordens de serviço, clientes, veículos e financeiro em um sistema simples, pensado
              para o dia a dia de oficinas e centros automotivos.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button size="lg" asChild>
                <Link to="/cadastro">Criar conta da oficina <ArrowRight /></Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link to="/recursos">Conhecer os recursos</Link>
              </Button>
            </div>
          </div>

          <div className="rounded-xl border bg-background p-6 shadow-raised">
            <p className="font-display text-base font-semibold text-foreground">Como uma ordem de serviço avança</p>
            <ol className="mt-5 space-y-4">
              {flow.map((step, i) => (
                <li key={step.status} className="flex items-start gap-4">
                  <span className="tabular grid size-8 shrink-0 place-items-center rounded-full border bg-card text-sm font-semibold text-muted-foreground">
                    {i + 1}
                  </span>
                  <div className="space-y-1.5">
                    <ServiceOrderBadge status={step.status} />
                    <p className="text-sm text-foreground">{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
        <div className="max-w-2xl space-y-2">
          <h2 className="text-3xl font-bold text-foreground">Tudo o que a oficina precisa, sem complicação</h2>
          <p className="text-lg text-muted-foreground">Módulos integrados para você parar de depender de cadernos e planilhas.</p>
        </div>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <div key={f.title} className="rounded-lg border bg-card p-6 shadow-card">
              <span className="grid size-10 place-items-center rounded-md bg-primary-soft text-primary">
                <f.icon className="size-5" aria-hidden />
              </span>
              <h3 className="mt-4 text-lg font-semibold text-foreground">{f.title}</h3>
              <p className="mt-1 text-base text-muted-foreground">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-t bg-sidebar text-sidebar-foreground">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-14 sm:px-6 md:flex-row md:items-center md:justify-between">
          <div className="space-y-2">
            <h2 className="text-2xl font-bold sm:text-3xl">Pronto para organizar sua oficina?</h2>
            <p className="text-base text-sidebar-foreground/80">Crie a conta e configure os dados da sua oficina em poucos minutos.</p>
          </div>
          <Button size="lg" variant="brand" asChild>
            <Link to="/cadastro">Começar agora <ArrowRight /></Link>
          </Button>
        </div>
      </section>
    </PublicLayout>
  );
}
