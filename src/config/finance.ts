export const PAYMENT_METHODS = [
  { value: "pix", label: "Pix" },
  { value: "dinheiro", label: "Dinheiro" },
  { value: "debito", label: "Cartão de débito" },
  { value: "credito", label: "Cartão de crédito" },
  { value: "boleto", label: "Boleto" },
  { value: "transferencia", label: "Transferência bancária" },
] as const;

export const REMINDER_TYPES = [
  "Troca de óleo",
  "Revisão periódica",
  "Alinhamento e balanceamento",
  "Troca de pastilhas de freio",
  "Higienização do ar-condicionado",
  "Troca da correia dentada",
] as const;

export const TEAM_ROLES = [
  { value: "proprietario", label: "Proprietário", text: "Acesso total, incluindo assinatura" },
  { value: "gerente", label: "Gerente", text: "Gestão da oficina e do financeiro" },
  { value: "atendente", label: "Atendente", text: "Clientes, veículos e ordens de serviço" },
  { value: "mecanico", label: "Mecânico", text: "Consulta e atualização das ordens atribuídas" },
  { value: "financeiro", label: "Financeiro", text: "Lançamentos, contas e relatórios" },
] as const;
