import { useState, type FormEvent } from 'react';
import { useSuspenseQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { Plus, Save, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { FormField } from '@/components/system/form-field';
import { PageHeader } from '@/components/system/page-header';
import { catalogOptions } from '@/lib/service-orders.queries';
import { saveOrder, type OrderDetail } from '@/lib/service-orders.functions';
import { blankOrder, calculateOrder, itemLabels, orderLabels, orderStatuses, saveOrderSchema, type OrderInput } from '@/lib/service-orders';
import { formatBRL } from '@/lib/format';

export function OrderForm({ existing, preset }: { existing?: OrderDetail; preset?: { customer?: string; vehicle?: string } }) {
  const catalog = useSuspenseQuery(catalogOptions()).data;
  const [value, setValue] = useState<OrderInput>(() => existing ? fromExisting(existing) : fromPreset(catalog, preset));
  function fromExisting(existing: OrderDetail): OrderInput { return { id: existing.id, revision: existing.revision, customer_id: existing.customer_id, vehicle_id: existing.vehicle_id, customer: existing.customer, vehicle: existing.vehicle, complaint: existing.complaint, diagnosis: existing.diagnosis, notes: existing.notes ?? '', status: existing.status as OrderInput['status'], discount: existing.discount, items: existing.items.map(item => ({ category: item.category as keyof typeof itemLabels, description: item.description, quantity: item.quantity, unit_price: item.unit_price })) }; }
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate(); const queryClient = useQueryClient(); const save = useServerFn(saveOrder);
  const totals = calculateOrder(value.items, value.discount);
  const queryKeys = [['service-orders'], ['service-order'], ['dashboard'], ['customer'], ['vehicle'], ['quick-search']];
  const patch = (update: Partial<OrderInput>) => setValue(old => ({ ...old, ...update }));
  async function submit(event: FormEvent) {
    event.preventDefault();
    const parsed = saveOrderSchema.safeParse(value);
    if (!parsed.success) { setErrors(Object.fromEntries(parsed.error.issues.map(issue => [issue.path.join('.'), issue.message]))); toast.error('Confira os campos destacados'); return; }
    setErrors({}); setSaving(true);
    try { const result = await save({ data: parsed.data }); await Promise.all(queryKeys.map(queryKey => queryClient.invalidateQueries({ queryKey }))); toast.success(existing ? 'Orçamento atualizado' : 'Orçamento criado'); await navigate({ to: '/app/ordens-de-servico/$id', params: { id: result.id } }); }
    catch (error) { const message = error instanceof Error ? error.message : 'Não foi possível salvar'; setErrors({ general: message }); toast.error(message); }
    finally { setSaving(false); }
  }
  function chooseCustomer(id: string) {
    const row = catalog.customers.find(customer => customer.id === id);
    patch({ customer_id: row?.id ?? null, vehicle_id: null, customer: row ? { name: row.name, document: row.document ?? '', phone: row.phone ?? '', email: row.email ?? '' } : blankOrder().customer, vehicle: blankOrder().vehicle });
  }
  function chooseVehicle(id: string) {
    const row = catalog.vehicles.find(vehicle => vehicle.id === id);
    patch({ vehicle_id: row?.id ?? null, vehicle: row ? { plate: row.plate, make: row.make ?? '', model: row.model ?? '', year: row.year, mileage: row.mileage } : blankOrder().vehicle });
  }
  return <form onSubmit={submit} noValidate className="space-y-8">
    <PageHeader title={existing ? `Editar OS #${existing.number}` : 'Nova ordem de serviço'} description={existing ? value.customer.name : 'Entrada do veículo'} actions={<Button type="submit" loading={saving}><Save />Salvar ordem</Button>} />
    {errors['general'] && <p role="alert" className="text-destructive">{errors['general']}</p>}
    <section className="space-y-4"><h2 className="font-display text-lg font-semibold">Cliente e veículo</h2>
      {!existing && <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Cliente cadastrado"><Select value={value.customer_id ?? 'new'} onValueChange={chooseCustomer}><SelectTrigger aria-label="Cliente cadastrado"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="new">Cadastrar cliente nesta ordem</SelectItem>{catalog.customers.map(customer => <SelectItem key={customer.id} value={customer.id}>{customer.name}</SelectItem>)}</SelectContent></Select></FormField>
        <FormField label="Veículo cadastrado"><Select value={value.vehicle_id ?? 'new'} onValueChange={chooseVehicle}><SelectTrigger aria-label="Veículo cadastrado"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="new">Cadastrar veículo nesta ordem</SelectItem>{catalog.vehicles.filter(vehicle => vehicle.customer_id === value.customer_id).map(vehicle => <SelectItem key={vehicle.id} value={vehicle.id}>{vehicle.plate} · {vehicle.model}</SelectItem>)}</SelectContent></Select></FormField>
      </div>}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {(['name', 'document', 'phone', 'email'] as const).map(key => <FormField key={key} label={{ name: 'Nome do cliente', document: 'CPF/CNPJ', phone: 'Telefone com DDD', email: 'E-mail' }[key]} required={key === 'name'} error={errors[`customer.${key}`]}><Input value={value.customer[key]} maxLength={key === 'email' ? 255 : 120} disabled={Boolean(existing || value.customer_id)} onChange={e => patch({ customer: { ...value.customer, [key]: ['phone', 'document'].includes(key) ? e.target.value.replace(/\D/g, '') : e.target.value } })} /></FormField>)}
        {(['plate', 'make', 'model'] as const).map(key => <FormField key={key} label={{ plate: 'Placa', make: 'Marca', model: 'Modelo' }[key]} required={key === 'plate'} error={errors[`vehicle.${key}`]}><Input value={value.vehicle[key]} maxLength={key === 'plate' ? 7 : 120} disabled={Boolean(existing || value.vehicle_id)} onChange={e => patch({ vehicle: { ...value.vehicle, [key]: key === 'plate' ? e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '') : e.target.value } })} /></FormField>)}
        <FormField label="Ano" error={errors['vehicle.year']}><Input type="number" value={value.vehicle.year ?? ''} disabled={Boolean(existing || value.vehicle_id)} onChange={e => patch({ vehicle: { ...value.vehicle, year: e.target.value ? Number(e.target.value) : null } })} /></FormField>
        <FormField label="Quilometragem" error={errors['vehicle.mileage']}><Input type="number" value={value.vehicle.mileage ?? ''} disabled={Boolean(existing || value.vehicle_id)} onChange={e => patch({ vehicle: { ...value.vehicle, mileage: e.target.value ? Number(e.target.value) : null } })} /></FormField>
        <FormField label="Status"><Select value={value.status} onValueChange={status => patch({ status: status as OrderInput['status'] })}><SelectTrigger aria-label="Status da ordem"><SelectValue /></SelectTrigger><SelectContent>{orderStatuses.map(status => <SelectItem key={status} value={status}>{orderLabels[status]}</SelectItem>)}</SelectContent></Select></FormField>
      </div>
    </section>
    <section className="grid gap-5 sm:grid-cols-2">
      <FormField label="Relato do cliente" error={errors['complaint']}><Textarea value={value.complaint} maxLength={5000} rows={4} onChange={e => patch({ complaint: e.target.value })} /></FormField>
      <FormField label="Diagnóstico técnico" error={errors['diagnosis']}><Textarea value={value.diagnosis} maxLength={5000} rows={4} onChange={e => patch({ diagnosis: e.target.value })} /></FormField>
    </section>
    <section className="space-y-4"><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="font-display text-lg font-semibold">Serviços e peças</h2><Button type="button" variant="outline" disabled={value.items.length >= 100} onClick={() => patch({ items: [...value.items, { category: 'service', description: '', quantity: 1, unit_price: 0 }] })}><Plus />Adicionar item</Button></div>
      {value.items.length === 0 && <p className="text-sm text-muted-foreground">Nenhum item registrado.</p>}
      {value.items.map((item, index) => {
        const update = (change: Partial<OrderInput['items'][number]>) => patch({ items: value.items.map((row, i) => i === index ? { ...row, ...change } : row) });
        return <div key={index} className="grid items-end gap-3 rounded-lg border bg-card p-4 sm:grid-cols-2 lg:grid-cols-[140px_minmax(160px,1fr)_90px_130px_110px_40px]">
          <FormField label="Tipo"><Select value={item.category} onValueChange={category => update({ category: category as keyof typeof itemLabels })}><SelectTrigger aria-label={`Tipo do item ${index + 1}`}><SelectValue /></SelectTrigger><SelectContent>{Object.entries(itemLabels).map(([key, label]) => <SelectItem key={key} value={key}>{label}</SelectItem>)}</SelectContent></Select></FormField>
          <FormField label="Descrição" error={errors[`items.${index}.description`]}><Input aria-label={`Descrição do item ${index + 1}`} value={item.description} maxLength={500} onChange={e => update({ description: e.target.value })} /></FormField>
          <FormField label="Quantidade" error={errors[`items.${index}.quantity`]}><Input aria-label={`Quantidade do item ${index + 1}`} type="number" step="0.001" min="0.001" value={item.quantity} onChange={e => update({ quantity: Number(e.target.value) })} /></FormField>
          <FormField label="Preço unitário" error={errors[`items.${index}.unit_price`]}><Input aria-label={`Preço do item ${index + 1}`} type="number" step="0.01" min="0" value={item.unit_price} onChange={e => update({ unit_price: Number(e.target.value) })} /></FormField>
          <div className="flex h-10 items-center font-semibold tabular">{formatBRL(totals.lines[index] ?? 0)}</div>
          <Button type="button" variant="ghost" size="icon" aria-label={`Remover item ${index + 1}`} title="Remover item" onClick={() => patch({ items: value.items.filter((_, i) => i !== index) })}><Trash2 /></Button>
        </div>;
      })}
      <div className="ml-auto max-w-sm space-y-3"><div className="flex justify-between"><span>Subtotal</span><strong>{formatBRL(totals.subtotal)}</strong></div><FormField label="Desconto (R$)" error={errors['discount']}><Input type="number" step="0.01" min="0" max={totals.subtotal} value={value.discount} onChange={e => patch({ discount: Number(e.target.value) })} /></FormField><div className="flex justify-between border-t pt-3 text-xl font-semibold"><span>Total</span><span>{formatBRL(totals.total)}</span></div></div>
    </section>
    <FormField label="Observações adicionais" error={errors['notes']}><Textarea value={value.notes} maxLength={5000} rows={3} onChange={e => patch({ notes: e.target.value })} /></FormField>
    <div className="flex justify-end gap-3 border-t pt-5"><Button type="button" variant="outline" onClick={() => navigate({ to: '/app/ordens-de-servico' })}>Cancelar</Button><Button type="submit" loading={saving}><Save />Salvar ordem</Button></div>
  </form>;
}
type Catalog = { customers: { id: string; name: string; document: string | null; phone: string | null; email: string | null }[]; vehicles: { id: string; customer_id: string; plate: string; make: string | null; model: string | null; year: number | null; mileage: number | null }[] };
/** Pre-fills customer/vehicle when opened from a customer, vehicle or appointment page. */
function fromPreset(catalog: Catalog, preset?: { customer?: string; vehicle?: string }): OrderInput {
  const order = blankOrder();
  const customer = catalog.customers.find(c => c.id === preset?.customer);
  if (!customer) return order;
  order.customer_id = customer.id;
  order.customer = { name: customer.name, document: customer.document ?? '', phone: customer.phone ?? '', email: customer.email ?? '' };
  const vehicle = catalog.vehicles.find(v => v.id === preset?.vehicle && v.customer_id === customer.id);
  if (vehicle) { order.vehicle_id = vehicle.id; order.vehicle = { plate: vehicle.plate, make: vehicle.make ?? '', model: vehicle.model ?? '', year: vehicle.year, mileage: vehicle.mileage }; }
  return order;
}
