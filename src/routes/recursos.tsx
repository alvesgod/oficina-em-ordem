import { createFileRoute, Link } from "@tanstack/react-router";
import { BellRing, Building2, Car, ClipboardList, ShieldCheck, Users, Wallet } from "lucide-react";

import { PublicLayout } from "@/components/layout/public-layout";
import { Button } from "@/components/ui/button";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/recursos")({
  head: () =>
    pageHead(
      "Recursos do sistema",
      "Conheça os módulos: ordens de serviço, clientes, veículos, financeiro, CRM com lembretes de revisão e gestão da equipe.",
    ),
  component: Recursos,
});

const modules = [
  { icon: ClipboardList, title: "Ordens de serviço", items: ["Orçamento com peças e mão de obra", "Aprovação do cliente registrada", "Status do pátio em tempo real", "Impressão e envio da OS"] },
  { icon: Users, title: "Clientes", items: ["Pessoa física (CPF) ou jurídica (CNPJ)", "Telefone e WhatsApp", "Histórico de atendimentos", "Observações internas"] },
  { icon: Car, title: "Veículos", items: ["Placa Mercosul ou modelo antigo", "Marca, modelo, ano e cor", "Quilometragem a cada visita", "Serviços já realizados"] },
  { icon: Wallet, title: "Financeiro", items: ["Contas a receber e a pagar", "Formas de pagamento brasileiras", "Fluxo de caixa do mês", "Valores sempre em reais"] },
  { icon: BellRing, title: "CRM e lembretes", items: ["Lembretes de troca de óleo", "Revisões por data ou quilometragem", "Registro de contatos", "Clientes inativos"] },
  { icon: Building2, title: "Gestão da oficina", items: ["Dados da empresa e endereço", "Equipe com níveis de acesso", "Preferências de atendimento", "Assinatura do sistema"] },
];

function Recursos() {
  return (
    <PublicLayout>
      <section className="border-b bg-card">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <h1 className="text-4xl font-extrabold text-foreground">Recursos</h1>
          <p className="mt-3 max-w-2xl text-lg text-muted-foreground">
            Cada módulo foi desenhado para a rotina da oficina: rápido no balcão, claro no pátio e confiável no
            fechamento do caixa.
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
              <p className="text-base text-muted-foreground">Cada oficina acessa somente as próprias informações.</p>
            </div>
          </div>
          <Button asChild><Link to="/cadastro">Criar conta</Link></Button>
        </div>
      </section>
    </PublicLayout>
  );
}
