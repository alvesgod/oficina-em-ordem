import { describe, expect, it } from 'vitest';
import { blankOrder, calculateOrder, orderStatuses, saveOrderSchema, whatsappUrl } from './service-orders';
describe('Service order business rules', () => {
  it('calculates quantities, cent-rounded lines, subtotal, discount and final amount', () => {
    expect(calculateOrder([{ quantity: 2, unit_price: 80 }, { quantity: 1, unit_price: 45 }], 15)).toEqual({ lines: [160, 45], subtotal: 205, discount: 15, total: 190 });
    expect(calculateOrder([{ quantity: 0.333, unit_price: 10 }, { quantity: 0.1, unit_price: 0.2 }], 0).total).toBe(3.35);
  });
  it('rejects discounts exceeding the subtotal', () => {
    const data = blankOrder(); data.customer.name = 'Cliente'; data.vehicle.plate = 'ABC1D23'; data.discount = 1;
    expect(saveOrderSchema.safeParse(data).success).toBe(false);
  });
  it('accepts exactly the seven database statuses', () => {
    expect(orderStatuses).toEqual(['draft', 'awaiting_approval', 'approved', 'in_progress', 'completed', 'delivered', 'cancelled']);
    const data = blankOrder(); data.customer.name = 'Cliente'; data.vehicle.plate = 'ABC1D23';
    for (const status of orderStatuses) expect(saveOrderSchema.safeParse({ ...data, status }).success).toBe(true);
    expect(saveOrderSchema.safeParse({ ...data, status: 'orcamento' }).success).toBe(false);
  });
  it('encodes manual WhatsApp sharing and rejects incomplete phone numbers', () => {
    expect(whatsappUrl('(11) 98765-4321', 'Olá & João')).toBe('https://wa.me/5511987654321?text=Ol%C3%A1%20%26%20Jo%C3%A3o');
    expect(() => whatsappUrl('123', 'Olá')).toThrow();
  });
});