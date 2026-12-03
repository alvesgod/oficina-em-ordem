import { createFileRoute, Link } from "@tanstack/react-router";
import { Building2, CalendarDays, Car, FileText, History, ShieldCheck, Users } from "lucide-react";

import { PublicLayout } from "@/components/layout/public-layout";
import { Button } from "@/components/ui/button";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/recursos")({
  head: () =>
    pageHead(
      "Recursos do sistema",
      "Orçamento em PDF com a sua logo, clientes, veículos, histórico pela placa e agenda de visitas.",
    ),
  component: Recursos,
});

const modules = [
  {
    icon: FileText,
    title: "Orçamento em PDF",
    items: [
      "Peças e mão de obra com total automático",
      "Logo e dados da sua oficina",
      "Validade, garantia e assinatura do cliente",
      "Envio pelo WhatsApp",
    ],
  },
  {
    icon: Users,
    title: "Clientes",
    items: [
      "Pessoa física (CPF) ou jurídica (CNPJ)",
      "Telefone e WhatsApp",
      "Todos os carros do cliente",
      "Orçamentos já feitos",
    ],
  },
  {
    icon: Car,
    title: "Veículos",
    items: [
      "Placa Mercosul ou modelo antigo",
      "Marca, modelo, ano e cor",
      "Quilometragem a cada visita",
      "Busca pela placa na tela inicial",
    ],
  },
  {
    icon: History,
    title: "Histórico do carro",
    items: [
      "Tudo o que já foi feito",
      "Data, quilometragem e valor",
      "Novo orçamento a partir do histórico",
      "Fim do “quanto cobrei da última vez?”",
    ],
  },
  {
    icon: CalendarDays,
    title: "Agenda",
    items: [
      "Visitas da semana",
      "Marcação em 10 segundos",
      "Confirmação pelo WhatsApp",
      "Atendido, não veio ou cancelado",
    ],
  },
  {
    icon: Building2,
    title: "Sua oficina",
    items: [
      "Dados e endereço no orçamento",
      "Mensagem no rodapé",
      "Funciona no celular e no computador",
      "Assinatura mensal, semestral ou anual",
    ],
  },
];

function Recursos() {
  return (
    <PublicLayout>
      <section className="border-b bg-card">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <h1 className="text-4xl font-extrabold text-foreground">Recursos</h1>
          <p className="mt-3 max-w-2xl text-lg text-muted-foreground">
            Só o que a oficina usa no dia a dia: rápido no balcão, claro para o cliente.
          </p>
        </div>
      </section>
      <section className="mx-auto grid max-w-6xl gap-4 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-3">
        {modules.map((m) => (
          <article key={m.title} className="rounded-lg border bg-card p-6 shadow-card">
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-md bg-primary-soft text-primary">
                <m.icon className="size-5" aria-hidden />
              </span>
              <h2 className="text-lg font-semibold text-foreground">{m.title}</h2>
            </div>
            <ul className="mt-4 space-y-2">
              {m.items.map((i) => (
                <li key={i} className="flex gap-2 text-base text-muted-foreground">
                  <span aria-hidden className="mt-2.5 size-1.5 shrink-0 rounded-full bg-primary" />
                  {i}
                </li>
              ))}
            </ul>
          </article>
        ))}
      </section>
      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <div className="flex flex-col gap-4 rounded-lg border bg-card p-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 size-6 shrink-0 text-success" aria-hidden />
            <div>
              <h2 className="text-lg font-semibold">Seus dados separados e protegidos</h2>
              <p className="text-base text-muted-foreground">
                Cada oficina acessa somente as próprias informações.
              </p>
            </div>
          </div>
          <Button asChild>
            <Link to="/cadastro">Testar grátis por 15 dias</Link>
          </Button>
        </div>
      </section>
    </PublicLayout>
  );
}
