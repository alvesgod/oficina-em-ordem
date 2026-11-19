import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { CheckCircle2 } from "lucide-react";

import { Brand } from "@/components/system/brand";

type AuthLayoutProps = { title: string; description?: string; children: ReactNode; footer?: ReactNode };

const highlights = [
  "Ordens de serviço organizadas do orçamento à entrega",
  "Histórico completo de clientes e veículos",
  "Controle financeiro com contas a pagar e a receber",
  "Lembretes de revisão para trazer o cliente de volta",
];

export function AuthLayout({ title, description, children, footer }: AuthLayoutProps) {
  return (
    <div className="grid min-h-svh bg-background lg:grid-cols-[1fr_minmax(0,520px)]">
      <div className="flex flex-col px-4 py-6 sm:px-8">
        <Link to="/" className="self-start" aria-label="Voltar para o início"><Brand /></Link>
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
          <div className="mb-8 space-y-2">
            <h1 className="text-3xl font-bold text-foreground">{title}</h1>
            {description && <p className="text-base text-muted-foreground">{description}</p>}
          </div>
          {children}
          {footer && <div className="mt-8 text-center text-sm text-muted-foreground">{footer}</div>}
        </div>
      </div>
      <aside className="hidden flex-col justify-center bg-sidebar px-12 py-16 text-sidebar-foreground lg:flex">
        <p className="text-sm font-semibold uppercase tracking-wider text-sidebar-primary">Feito para oficinas brasileiras</p>
        <h2 className="mt-3 text-3xl font-bold leading-tight">Sua oficina organizada, do primeiro orçamento ao pós-venda.</h2>
        <ul className="mt-8 space-y-4">
          {highlights.map((h) => (
            <li key={h} className="flex gap-3 text-base text-sidebar-foreground/90">
              <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-sidebar-primary" aria-hidden />
              {h}
            </li>
          ))}
        </ul>
      </aside>
    </div>
  );
}
