import { z } from 'zod';

export const orderStatuses = ['draft', 'awaiting_approval', 'approved', 'in_progress', 'completed', 'delivered', 'cancelled'] as const;
export const orderLabels: Record<(typeof orderStatuses)[number], string> = {
  draft: 'Rascunho', awaiting_approval: 'Aguardando aprovação', approved: 'Aprovada', in_progress: 'Em execução', completed: 'Concluída', delivered: 'Entregue', cancelled: 'Cancelada',
};
export const itemLabels = { service: 'Serviço', labor: 'Mão de obra', part: 'Peça' };
export const customerSchema = z.object({
  name: z.string().trim().min(2, 'Informe o nome completo').max(120),
  document: z.string().trim().regex(/^$|^\d{11}$|^\d{14}$/, 'Informe CPF/CNPJ completo'),
  phone: z.string().trim().regex(/^$|^\d{10,11}$/, 'Informe telefone com DDD'),
  email: z.union([z.literal(''), z.string().email('E-mail inválido').max(255)]),
});
export const vehicleSchema = z.object({
  plate: z.string().trim().toUpperCase().regex(/^[A-Z]{3}\d[A-Z0-9]\d{2}$/, 'Informe uma placa válida'),
  make: z.string().trim().max(120), model: z.string().trim().max(120),
  year: z.number().int().min(1900).max(2200).nullable(), mileage: z.number().int().min(0).max(10000000).nullable(),
});
export const itemSchema = z.object({ category: z.enum(['service', 'labor', 'part']), description: z.string().trim().min(1, 'Descreva o item').max(500), quantity: z.number().positive('Quantidade deve ser positiva').max(100000).multipleOf(0.001), unit_price: z.number().min(0).max(10000000).multipleOf(0.01) });
export function calculateOrder(items: { quantity: number; unit_price: number }[], discount: number) {
  const lines = items.map(item => Math.round((item.quantity * item.unit_price + Number.EPSILON) * 100));
  const subtotalCents = lines.reduce((sum, line) => sum + line, 0);
  const discountCents = Math.round(discount * 100);
  return { lines: lines.map(line => line / 100), subtotal: subtotalCents / 100, discount: discountCents / 100, total: (subtotalCents - discountCents) / 100 };
}
export const saveOrderSchema = z.object({
  id: z.string().uuid().optional(), revision: z.number().int().positive().optional(),
  customer_id: z.string().uuid().nullable(), vehicle_id: z.string().uuid().nullable(),
  customer: customerSchema, vehicle: vehicleSchema,
  complaint: z.string().trim().max(5000), diagnosis: z.string().trim().max(5000), notes: z.string().trim().max(5000),
  status: z.enum(orderStatuses), discount: z.number().min(0).max(100000000).multipleOf(0.01), items: z.array(itemSchema).max(100),
}).superRefine((data, ctx) => {
  if (data.discount > calculateOrder(data.items, 0).subtotal) ctx.addIssue({ code: 'custom', path: ['discount'], message: 'O desconto não pode exceder o subtotal' });
  if (data.id && !data.revision) ctx.addIssue({ code: 'custom', path: ['revision'], message: 'Atualize a ordem antes de editar' });
});
export type OrderInput = z.infer<typeof saveOrderSchema>;
export const orderSearchSchema = z.object({ q: z.string().max(120).catch('').default(''), status: z.enum(['all', ...orderStatuses]).catch('all').default('all'), from: z.string().regex(/^$|^\d{4}-\d{2}-\d{2}$/).catch('').default(''), until: z.string().regex(/^$|^\d{4}-\d{2}-\d{2}$/).catch('').default(''), page: z.coerce.number().int().min(1).max(100000).catch(1).default(1) });
export type OrderSearch = z.infer<typeof orderSearchSchema>;
export type CustomerSnapshot = z.infer<typeof customerSchema>;
export type VehicleSnapshot = z.infer<typeof vehicleSchema>;
export function blankOrder(): OrderInput {
  return { customer_id: null, vehicle_id: null, customer: { name: '', document: '', phone: '', email: '' }, vehicle: { plate: '', make: '', model: '', year: null, mileage: null }, complaint: '', diagnosis: '', notes: '', status: 'draft', discount: 0, items: [] };
}
export function whatsappMessage(number: number, shop: string, customer: string, total: number) {
  return `Olá, ${customer.slice(0, 120)}! Segue a ordem de serviço nº ${number} da ${shop.slice(0, 120)}, no valor de ${new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(total)}. Encaminho o PDF com os serviços, peças e observações. Qualquer dúvida, estamos à disposição.`;
}
export function whatsappUrl(phone: string, text: string) {
  const digits = phone.replace(/\D/g, '');
  if (!/^\d{10,11}$/.test(digits)) throw new Error('Informe um telefone com DDD para compartilhar');
  return `https://wa.me/55${digits}?text=${encodeURIComponent(text.slice(0, 2000))}`;
}