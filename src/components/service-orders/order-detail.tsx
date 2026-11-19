import { useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { Download, History, ImagePlus, MessageCircle, Pencil } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { PageHeader } from '@/components/system/page-header';
import { getOrderAudit, saveOrder, saveOrderLogo, type OrderDetail } from '@/lib/service-orders.functions';
import { itemLabels, orderLabels, orderStatuses, whatsappMessage, whatsappUrl, type OrderInput } from '@/lib/service-orders';
import { formatBRL, formatDateTime, formatPlate } from '@/lib/format';
import { downloadFile, generateOrderPdf, pdfFile } from '@/lib/service-order-pdf';

export function OrderDetailView({ order }: { order: OrderDetail }) {
  const save = useServerFn(saveOrder); const logoSave = useServerFn(saveOrderLogo); const auditRead = useServerFn(getOrderAudit);
  const queryClient = useQueryClient(); const logoInput = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false); const [sharing, setSharing] = useState(false); const [audit, setAudit] = useState<unknown[] | null>(null); const [shareOpen, setShareOpen] = useState(false); const [file, setFile] = useState<File | null>(null);
  const message = whatsappMessage(order.number, order.shop.name, order.customer.name, order.totals.total);
  async function pdf() {
    const result = pdfFile(await generateOrderPdf(order), order.number); setFile(result); return result;
  }
  async function download() { setBusy(true); try { downloadFile(await pdf()); toast.success('PDF gerado'); } catch { toast.error('Não foi possível gerar o PDF. Confira o logotipo.'); } finally { setBusy(false); } }
  async function prepareShare() { setBusy(true); try { await pdf(); setShareOpen(true); } catch { toast.error('Não foi possível preparar o PDF'); } finally { setBusy(false); } }
  async function shareFile() {
    if (!file) return; setSharing(true);
    try {
      if (navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file], text: message, title: `OS #${order.number}` });
      else { downloadFile(file); window.open(whatsappUrl(order.customer.phone, message), '_blank', 'noopener,noreferrer'); toast.info('PDF baixado. Anexe o arquivo à conversa.'); }
    } catch (error) { if (!(error instanceof Error && error.name === 'AbortError')) toast.error(error instanceof Error ? error.message : 'Não foi possível compartilhar'); }
    finally { setSharing(false); }
  }
  async function changeStatus(status: string) {
    setBusy(true);
    try {
      await save({ data: { id: order.id, revision: order.revision, customer_id: order.customer_id, vehicle_id: order.vehicle_id, customer: order.customer, vehicle: order.vehicle, complaint: order.complaint, diagnosis: order.diagnosis, notes: order.notes ?? '', discount: order.discount, status: status as OrderInput['status'], items: order.items.map(item => ({ category: item.category as keyof typeof itemLabels, description: item.description, quantity: item.quantity, unit_price: item.unit_price })) } });
      await queryClient.invalidateQueries(); toast.success('Status atualizado');
    } catch (error) { toast.error(error instanceof Error ? error.message : 'Não foi possível atualizar'); }
    finally { setBusy(false); }
  }
  async function uploadLogo(fileToRead?: File) {
    if (!fileToRead) return;
    if (!['image/png', 'image/jpeg'].includes(fileToRead.type) || fileToRead.size > 500000) { toast.error('Use PNG ou JPEG de até 500 KB'); return; }
    setBusy(true);
    try {
      const data = await new Promise<string>((resolve, reject) => { const reader = new FileReader(); reader.onload = () => typeof reader.result === 'string' ? resolve(reader.result) : reject(new Error('Imagem inválida')); reader.onerror = reject; reader.readAsDataURL(fileToRead); });
      // Decode before persistence; a MIME label alone does not prove a valid image.
      const image = new Image(); image.src = data; await image.decode();
      await logoSave({ data: { logo: data } }); await queryClient.invalidateQueries(); toast.success('Logotipo salvo');
    } catch { toast.error('Não foi possível salvar a imagem'); } finally { setBusy(false); }
  }
  async function showAudit() { setBusy(true); try { const result = await auditRead({ data: { id: order.id } }); setAudit(Array.isArray(result) ? result : []); } catch (error) { toast.error(error instanceof Error ? error.message : 'Histórico indisponível'); } finally { setBusy(false); } }
  return <div className="space-y-7">
    <PageHeader title={`Ordem de serviço #${order.number}`} description={`Aberta em ${formatDateTime(order.created_at)}`} actions={<div className="flex flex-wrap gap-2"><Button variant="outline" asChild><Link to="/app/ordens-de-servico/$id/editar" params={{ id: order.id }}><Pencil />Editar</Link></Button><Button variant="outline" loading={busy} onClick={download}><Download />PDF</Button><Button loading={busy} onClick={prepareShare}><MessageCircle />WhatsApp</Button></div>} />
    <div className="flex flex-wrap items-center gap-4 border-b pb-5">
      {order.shop.logo_data && <img src={order.shop.logo_data} alt={`Logotipo ${order.shop.name}`} className="h-14 w-14 object-contain" />}
      <div className="min-w-0 flex-1"><h2 className="text-lg font-semibold">{order.shop.name}</h2><p className="text-sm text-muted-foreground">{[order.shop.document, order.shop.phone].filter(Boolean).join(' · ')}</p></div>
      <input ref={logoInput} type="file" accept="image/png,image/jpeg" className="hidden" onChange={e => uploadLogo(e.target.files?.[0])} />
      <Button variant="ghost" size="icon" title="Logotipo da oficina" aria-label="Alterar logotipo da oficina" disabled={busy} onClick={() => logoInput.current?.click()}><ImagePlus /></Button>
      <Select value={order.status} onValueChange={changeStatus} disabled={busy}><SelectTrigger className="w-full sm:w-60" aria-label="Alterar status"><SelectValue /></SelectTrigger><SelectContent>{orderStatuses.map(status => <SelectItem key={status} value={status}>{orderLabels[status]}</SelectItem>)}</SelectContent></Select>
    </div>
    <section className="grid gap-6 sm:grid-cols-2"><div className="space-y-2"><h2 className="font-display text-lg font-semibold">Cliente</h2><p className="font-medium">{order.customer.name}</p><p className="break-words text-muted-foreground">{[order.customer.document, order.customer.phone, order.customer.email].filter(Boolean).join(' · ')}</p></div><div className="space-y-2"><h2 className="font-display text-lg font-semibold">Veículo</h2><p className="font-medium">{formatPlate(order.vehicle.plate)} · {order.vehicle.make} {order.vehicle.model}</p><p className="text-muted-foreground">Ano {order.vehicle.year ?? 'não informado'} · {order.vehicle.mileage ?? '—'} km</p></div></section>
    <section className="grid gap-6 border-t pt-6 sm:grid-cols-2"><div><h2 className="mb-2 font-display text-lg font-semibold">Relato do cliente</h2><p className="whitespace-pre-wrap break-words">{order.complaint || 'Não informado'}</p></div><div><h2 className="mb-2 font-display text-lg font-semibold">Diagnóstico técnico</h2><p className="whitespace-pre-wrap break-words">{order.diagnosis || 'Não informado'}</p></div></section>
    <section className="space-y-4 border-t pt-6"><h2 className="font-display text-lg font-semibold">Serviços e peças</h2>{order.items.length === 0 && <p className="text-muted-foreground">Nenhum item registrado.</p>}{order.items.map((item, index) => <div key={item.id} className="flex flex-wrap justify-between gap-3 border-b pb-3"><div className="min-w-0 flex-1"><span className="text-xs font-medium text-muted-foreground">{itemLabels[item.category as keyof typeof itemLabels]}</span><p className="break-words font-medium">{item.description}</p><p className="text-sm text-muted-foreground">{item.quantity} × {formatBRL(item.unit_price)}</p></div><strong className="tabular">{formatBRL(order.totals.lines[index] ?? 0)}</strong></div>)}<dl className="ml-auto max-w-sm space-y-3"><div className="flex justify-between"><dt>Subtotal</dt><dd>{formatBRL(order.totals.subtotal)}</dd></div><div className="flex justify-between"><dt>Desconto</dt><dd>{formatBRL(order.discount)}</dd></div><div className="flex justify-between border-t pt-3 text-xl font-semibold"><dt>Total</dt><dd>{formatBRL(order.totals.total)}</dd></div></dl></section>
    <section className="space-y-2 border-t pt-6"><h2 className="font-display text-lg font-semibold">Observações</h2><p className="whitespace-pre-wrap break-words">{order.notes || 'Sem observações adicionais'}</p></section>
    <section className="space-y-3 border-t pt-6"><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="font-display text-lg font-semibold">Histórico da ordem</h2>{order.advanced && <Button variant="outline" loading={busy} onClick={showAudit}><History />Alterações detalhadas</Button>}</div><p className="text-sm text-muted-foreground">Criada em {formatDateTime(order.created_at)}</p><p className="text-sm text-muted-foreground">Última atualização em {formatDateTime(order.updated_at)} · Revisão {order.revision}</p></section>
    <Button variant="outline" asChild><Link to="/app/ordens-de-servico">Voltar às ordens</Link></Button>
    <Dialog open={shareOpen} onOpenChange={setShareOpen}><DialogContent><DialogHeader><DialogTitle>Compartilhar OS #{order.number}</DialogTitle><DialogDescription>Envio manual ao cliente</DialogDescription></DialogHeader><p className="whitespace-pre-wrap text-sm">{message}</p><p className="text-sm text-muted-foreground">No celular, escolha WhatsApp no menu de compartilhamento. No computador, o PDF será baixado para anexar à conversa.</p><Button loading={sharing} onClick={shareFile}><MessageCircle />Compartilhar mensagem e PDF</Button><Button variant="outline" onClick={() => file && downloadFile(file)}><Download />Baixar PDF</Button></DialogContent></Dialog>
    <Dialog open={audit !== null} onOpenChange={open => !open && setAudit(null)}><DialogContent className="max-h-[85svh] overflow-y-auto sm:max-w-2xl"><DialogHeader><DialogTitle>Alterações detalhadas</DialogTitle><DialogDescription>Histórico registrado pela oficina</DialogDescription></DialogHeader>{audit?.map((entry, index) => {
      const row = entry as Record<string, unknown>; const before = row['before'] as Record<string, unknown> | undefined; const after = row['after'] as Record<string, unknown> | undefined;
      const fields = { complaint: 'Relato', diagnosis: 'Diagnóstico', notes: 'Observações', discount: 'Desconto', status: 'Status' };
      return <div key={index} className="space-y-2 border-b pb-4"><p className="font-semibold">{row['action'] === 'created' ? 'Ordem criada' : 'Ordem atualizada'} · {formatDateTime(String(row['at']))}</p><p className="text-xs text-muted-foreground">Responsável: {String(row['actor'] ?? 'Registro anterior')}</p>{before && after && Object.entries(fields).filter(([key]) => JSON.stringify(before[key]) !== JSON.stringify(after[key])).map(([key, label]) => <div key={key} className="break-words text-sm"><strong>{label}: </strong>{String(before[key] ?? '—')} → {String(after[key] ?? '—')}</div>)}</div>;
    })}</DialogContent></Dialog>
  </div>;
}