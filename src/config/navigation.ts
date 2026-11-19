import {
  BellRing,
  Building2,
  Car,
  ClipboardList,
  CreditCard,
  LayoutDashboard,
  Palette,
  ScrollText,
  Settings,
  ShieldCheck,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import type { LinkProps } from "@tanstack/react-router";

export type NavItem = {
  title: string;
  url: NonNullable<LinkProps["to"]>;
  icon: LucideIcon;
  /** Shown in the mobile bottom bar (keep at most 4). */
  mobile?: boolean;
};

export type NavGroup = { label: string; items: NavItem[] };

/** Single source of truth for the shop (tenant) area navigation. */
export const appNavigation: NavGroup[] = [
  {
    label: "Operação",
    items: [
      { title: "Painel", url: "/app", icon: LayoutDashboard, mobile: true },
      { title: "Ordens de serviço", url: "/app/ordens-de-servico", icon: ClipboardList, mobile: true },
      { title: "Clientes", url: "/app/clientes", icon: Users, mobile: true },
      { title: "Veículos", url: "/app/veiculos", icon: Car, mobile: true },
    ],
  },
  {
    label: "Gestão",
    items: [
      { title: "Financeiro", url: "/app/financeiro", icon: Wallet },
      { title: "CRM e lembretes", url: "/app/crm", icon: BellRing },
    ],
  },
  {
    label: "Conta",
    items: [
      { title: "Configurações", url: "/app/configuracoes", icon: Settings },
      { title: "Assinatura", url: "/app/assinatura", icon: CreditCard },
    ],
  },
];

/** Platform operator (superadmin) navigation. */
export const adminNavigation: NavGroup[] = [
  {
    label: "Plataforma",
    items: [
      { title: "Visão geral", url: "/admin", icon: ShieldCheck, mobile: true },
      { title: "Oficinas", url: "/admin/oficinas", icon: Building2, mobile: true },
      { title: "Assinaturas", url: "/admin/assinaturas", icon: CreditCard, mobile: true },
      { title: "Auditoria", url: "/admin/auditoria", icon: ScrollText, mobile: true },
    ],
  },
  {
    label: "Interface",
    items: [{ title: "Guia de interface", url: "/admin/guia-de-interface", icon: Palette }],
  },
];

/** Active when on the item itself or a nested page — except section roots, which match exactly. */
export function isNavItemActive(pathname: string, url: string): boolean {
  const path = pathname.replace(/\/+$/, "") || "/";
  if (url === "/app" || url === "/admin") return path === url;
  return path === url || path.startsWith(`${url}/`);
}
