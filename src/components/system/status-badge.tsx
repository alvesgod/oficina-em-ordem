import { Badge, type BadgeProps } from "@/components/ui/badge";

type Variant = NonNullable<BadgeProps["variant"]>;
type StatusMap<K extends string> = Record<K, { label: string; variant: Variant }>;

/** Service order lifecycle, in the order a car moves through the shop. */
export const serviceOrderStatus = {
  orcamento: { label: "Orçamento", variant: "neutral" },
  aguardando_aprovacao: { label: "Aguardando aprovação", variant: "warning" },
  aprovada: { label: "Aprovada", variant: "info" },
  em_execucao: { label: "Em execução", variant: "primary" },
  aguardando_pecas: { label: "Aguardando peças", variant: "warning" },
  concluida: { label: "Concluída", variant: "success" },
  entregue: { label: "Entregue", variant: "secondary" },
  cancelada: { label: "Cancelada", variant: "danger" },
} as const satisfies StatusMap<string>;

export const paymentStatus = {
  pendente: { label: "Pendente", variant: "warning" },
  pago: { label: "Pago", variant: "success" },
  vencido: { label: "Vencido", variant: "danger" },
  cancelado: { label: "Cancelado", variant: "neutral" },
} as const satisfies StatusMap<string>;

export const subscriptionStatus = {
  teste: { label: "Período de teste", variant: "info" },
  ativa: { label: "Ativa", variant: "success" },
  inadimplente: { label: "Pagamento pendente", variant: "warning" },
  cancelada: { label: "Cancelada", variant: "neutral" },
  suspensa: { label: "Suspensa", variant: "danger" },
} as const satisfies StatusMap<string>;

export type ServiceOrderStatus = keyof typeof serviceOrderStatus;
export type PaymentStatus = keyof typeof paymentStatus;
export type SubscriptionStatus = keyof typeof subscriptionStatus;

function Dot() {
  return <span aria-hidden className="size-1.5 rounded-full bg-current" />;
}

export function ServiceOrderBadge({ status }: { status: ServiceOrderStatus }) {
  const s = serviceOrderStatus[status];
  return <Badge variant={s.variant}><Dot />{s.label}</Badge>;
}

export function PaymentBadge({ status }: { status: PaymentStatus }) {
  const s = paymentStatus[status];
  return <Badge variant={s.variant}><Dot />{s.label}</Badge>;
}

export function SubscriptionBadge({ status }: { status: SubscriptionStatus }) {
  const s = subscriptionStatus[status];
  return <Badge variant={s.variant}><Dot />{s.label}</Badge>;
}
