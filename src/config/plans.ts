/** Planos de assinatura. Preço mensal equivalente; o total é cobrado no início de cada período. */
export const PLANS = [
  {
    code: "monthly",
    name: "Mensal",
    months: 1,
    monthly: 79.9,
    highlight: false,
    note: "Sem fidelidade. Cancele quando quiser.",
  },
  {
    code: "semiannual",
    name: "Semestral",
    months: 6,
    monthly: 64.9,
    highlight: false,
    note: "Economize 19% em relação ao mensal.",
  },
  {
    code: "annual",
    name: "Anual",
    months: 12,
    monthly: 49.9,
    highlight: true,
    note: "Melhor preço: economize 37%. Menos de R$ 1,70 por dia.",
  },
] as const;
export const planTotal = (p: (typeof PLANS)[number]) =>
  Math.round(p.monthly * p.months * 100) / 100;
export const PLAN_FEATURES = [
  "Orçamentos ilimitados em PDF com a sua logo",
  "Envio do PDF pelo WhatsApp, direto do celular",
  "Clientes, veículos e histórico de cada carro",
  "Agenda de visitas",
  "Funciona no celular, sem instalar nada",
] as const;
