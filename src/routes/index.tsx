import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  CalendarDays,
  Car,
  Check,
  CheckCheck,
  FileText,
  History,
  MessageCircle,
  Search,
  Smartphone,
  X,
} from "lucide-react";

import { PublicLayout } from "@/components/layout/public-layout";
import { Button } from "@/components/ui/button";
import { APP_NAME } from "@/config/app";
import { PLAN_FEATURES, PLANS, planTotal } from "@/config/plans";
import { formatBRL } from "@/lib/format";
import { pageHead } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  head: () =>
    pageHead(
      "Orçamento de oficina em PDF com a sua logo",
      "Monte o orçamento pelo celular em 2 minutos e mande em PDF no WhatsApp do cliente. Clientes, veículos, histórico pela placa e agenda. Teste grátis por 15 dias.",
    ),
  component: Home,
});

const pains = [
  "Orçamento no papel some, rasga e ninguém entende a letra",
  "Cliente desconfia do preço quando recebe um rabisco",
  "Você não lembra o que fez no carro da última vez",
];

const steps = [
  {
    icon: Search,
    title: "Digite a placa",
    text: "O cliente e o carro aparecem. Primeira vez? Cadastra ali mesmo.",
  },
  {
    icon: FileText,
    title: "Lance peças e mão de obra",
    text: "O total é calculado sozinho. Sem calculadora, sem erro.",
  },
  {
    icon: MessageCircle,
    title: "Mande no WhatsApp",
    text: "PDF com a sua logo, validade, garantia e espaço para assinatura.",
  },
];

const features = [
  {
    icon: FileText,
    title: "Orçamento em PDF com a sua logo",
    text: "Documento de oficina grande: dados da oficina, validade e garantia.",
  },
  {
    icon: Search,
    title: "Busca por nome ou placa",
    text: "Achou o carro, achou tudo. Direto na tela inicial.",
  },
  {
    icon: History,
    title: "Histórico de cada carro",
    text: "Tudo o que já foi feito, com data, quilometragem e valor.",
  },
  {
    icon: CalendarDays,
    title: "Agenda de visitas",
    text: "Cliente ligou? Marque em 10 segundos e confirme pelo WhatsApp.",
  },
  {
    icon: Car,
    title: "Clientes e veículos",
    text: "Telefone, CPF ou CNPJ e todos os carros de cada cliente.",
  },
  {
    icon: Smartphone,
    title: "Feito para o celular",
    text: "Funciona no navegador. Nada para instalar, nada para configurar.",
  },
];

const faq = [
  {
    q: "Preciso de computador?",
    a: "Não. Tudo funciona no celular, pelo navegador. Se tiver computador, funciona nele também.",
  },
  {
    q: "Precisa de cartão para testar?",
    a: "Não. Você cria a conta e usa tudo por 15 dias. Só assina se gostar.",
  },
  {
    q: "Meu cliente precisa instalar alguma coisa?",
    a: "Não. Ele recebe um PDF comum no WhatsApp, que abre em qualquer celular.",
  },
  {
    q: "Meus dados ficam seguros?",
    a: "Cada oficina vê somente os próprios dados, com acesso protegido por senha.",
  },
];

function PdfMock() {
  return (
    <div className="relative mx-auto w-full max-w-sm">
      <div className="overflow-hidden rounded-[2rem] border-8 border-foreground bg-card shadow-raised">
        <img
          src="/landing/orcamento-pdf.webp"
          alt="Exemplo de orçamento em PDF com a logo da oficina"
          className="aspect-[3/4] w-full object-cover object-top"
          width={900}
          height={1600}
        />
      </div>
      <div className="absolute -bottom-6 -left-4 flex items-center gap-3 rounded-2xl rounded-bl-sm bg-[#DCF8C6] px-4 py-3 text-sm text-neutral-900 shadow-raised sm:-left-10">
        <span className="grid h-10 w-8 place-items-center rounded bg-red-600 text-[10px] font-bold text-white">
          PDF
        </span>
        <span>
          <span className="block font-semibold">orcamento-128.pdf</span>
          <span className="flex items-center gap-1 text-xs text-neutral-500">
            Enviado agora <CheckCheck className="size-4 text-sky-500" aria-hidden />
          </span>
        </span>
      </div>
    </div>
  );
}

function Home() {
  return (
    <PublicLayout>
      <section className="border-b bg-card">
        <div className="mx-auto grid max-w-6xl gap-14 px-4 py-14 sm:px-6 lg:grid-cols-[1.15fr_1fr] lg:items-center lg:py-20">
          <div className="space-y-6">
            <p className="text-sm font-semibold uppercase tracking-wider text-primary">
              Para oficinas mecânicas
            </p>
            <h1 className="text-4xl font-extrabold leading-[1.08] text-foreground sm:text-5xl">
              Orçamento de oficina em PDF com a <span className="text-brand">sua logo</span>, em 2
              minutos.
            </h1>
            <p className="max-w-xl text-lg text-muted-foreground">
              Monte pelo celular, mande no WhatsApp do cliente e guarde o histórico de cada carro.
              Simples como o papel, com cara de oficina grande.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button size="lg" variant="brand" asChild>
                <Link to="/cadastro">
                  Testar grátis por 15 dias <ArrowRight />
                </Link>
              </Button>
              <p className="text-sm text-muted-foreground">
                Sem cartão. A partir de {formatBRL(49.9)}/mês.
              </p>
            </div>
          </div>
          <PdfMock />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <h2 className="max-w-2xl text-3xl font-bold text-foreground">
          Seu orçamento ainda é no papel?
        </h2>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {pains.map((p) => (
            <div key={p} className="flex gap-3 rounded-lg border bg-card p-5 shadow-card">
              <X className="mt-0.5 size-5 shrink-0 text-destructive" aria-hidden />
              <p className="text-base text-foreground">{p}</p>
            </div>
          ))}
        </div>
        <p className="mt-6 text-lg font-semibold text-foreground">
          Cliente que recebe um orçamento profissional confia mais e aprova mais serviço.
        </p>
      </section>

      <section className="border-y bg-card">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <h2 className="text-3xl font-bold text-foreground">Como funciona</h2>
          <ol className="mt-8 grid gap-6 md:grid-cols-3">
            {steps.map((s, i) => (
              <li key={s.title} className="space-y-3">
                <span className="flex items-center gap-3">
                  <span className="grid size-10 place-items-center rounded-full bg-brand font-bold text-brand-foreground">
                    {i + 1}
                  </span>
                  <s.icon className="size-6 text-primary" aria-hidden />
                </span>
                <h3 className="text-xl font-semibold text-foreground">{s.title}</h3>
                <p className="text-base text-muted-foreground">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <h2 className="text-3xl font-bold text-foreground">
          Só o que a oficina usa. Nada de sistema complicado.
        </h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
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

      <section id="planos" className="border-y bg-card">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <h2 className="text-3xl font-bold text-foreground">Planos</h2>
          <p className="mt-2 text-lg text-muted-foreground">
            Todos os planos com tudo incluso. 15 dias grátis para testar.
          </p>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {PLANS.map((p) => (
              <div
                key={p.code}
                className={cn(
                  "relative flex flex-col rounded-xl border bg-background p-6 shadow-card",
                  p.highlight && "border-2 border-brand shadow-raised",
                )}
              >
                {p.highlight && (
                  <span className="absolute -top-3 left-6 rounded-full bg-brand px-3 py-0.5 text-xs font-bold text-brand-foreground">
                    Mais escolhido
                  </span>
                )}
                <h3 className="text-lg font-semibold text-foreground">{p.name}</h3>
                <p className="mt-3">
                  <span className="text-4xl font-extrabold text-foreground tabular">
                    {formatBRL(p.monthly)}
                  </span>
                  <span className="text-muted-foreground">/mês</span>
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {p.months === 1
                    ? "Cobrado todo mês"
                    : `${formatBRL(planTotal(p))} a cada ${p.months} meses`}
                </p>
                <p className="mt-3 text-sm font-medium text-foreground">{p.note}</p>
                <Button className="mt-6" variant={p.highlight ? "brand" : "outline"} asChild>
                  <Link to="/cadastro">Começar teste grátis</Link>
                </Button>
              </div>
            ))}
          </div>
          <ul className="mt-8 grid gap-2 sm:grid-cols-2">
            {PLAN_FEATURES.map((f) => (
              <li key={f} className="flex gap-2 text-base text-foreground">
                <Check className="mt-0.5 size-5 shrink-0 text-success" aria-hidden />
                {f}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <h2 className="text-3xl font-bold text-foreground">Perguntas frequentes</h2>
        <dl className="mt-8 divide-y rounded-lg border bg-card">
          {faq.map((f) => (
            <div key={f.q} className="p-5">
              <dt className="font-semibold text-foreground">{f.q}</dt>
              <dd className="mt-1 text-muted-foreground">{f.a}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="bg-sidebar text-sidebar-foreground">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-14 sm:px-6 md:flex-row md:items-center md:justify-between">
          <div className="space-y-2">
            <h2 className="text-2xl font-bold sm:text-3xl">
              Faça o próximo orçamento no {APP_NAME}.
            </h2>
            <p className="text-base text-sidebar-foreground/80">
              15 dias grátis, sem cartão. Pronto em 2 minutos.
            </p>
          </div>
          <Button size="lg" variant="brand" asChild>
            <Link to="/cadastro">
              Testar grátis <ArrowRight />
            </Link>
          </Button>
        </div>
      </section>
    </PublicLayout>
  );
}
