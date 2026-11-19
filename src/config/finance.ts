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
  { value: "owner", label: "Proprietário", text: "Responsável pela oficina" },
  { value: "admin", label: "Administrador", text: "Gestão da oficina e do financeiro" },
  { value: "staff", label: "Equipe", text: "Clientes, veículos e ordens de serviço" },
] as const;
