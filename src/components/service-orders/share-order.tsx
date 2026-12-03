import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Download, MessageCircle } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import type { OrderDetail } from '@/lib/service-orders.functions';
import { orderOptions } from '@/lib/service-orders.queries';
import { whatsappMessage, whatsappUrl } from '@/lib/service-orders';
import { downloadFile, orderPdf } from '@/lib/service-order-pdf';

/** Manual WhatsApp send: native share sheet on phones (message + PDF), wa.me + PDF download elsewhere. */
export function ShareOrderDialog({ order, file, open, onOpenChange }: { order: OrderDetail | null; file: File | null; open: boolean; onOpenChange: (open: boolean) => void }) {
  const [sharing, setSharing] = useState(false);
  if (!order) return null;
  const message = whatsappMessage(order.number, order.shop.name, order.customer.name, order.totals.total);
  async function shareFile() {
    if (!file || !order) return; setSharing(true);
    try {
      if (navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file], text: message, title: `OS #${order.number}` });
      else { downloadFile(file); window.open(whatsappUrl(order.customer.phone, message), '_blank', 'noopener,noreferrer'); toast.info('PDF baixado. Anexe o arquivo à conversa.'); }
    } catch (error) { if (!(error instanceof Error && error.name === 'AbortError')) toast.error(error instanceof Error ? error.message : 'Não foi possível compartilhar'); }
    finally { setSharing(false); }
  }
  return <Dialog open={open} onOpenChange={onOpenChange}><DialogContent><DialogHeader><DialogTitle>Compartilhar OS #{order.number}</DialogTitle><DialogDescription>Envio manual ao cliente</DialogDescription></DialogHeader><p className="whitespace-pre-wrap text-sm">{message}</p><p className="text-sm text-muted-foreground">No celular, escolha WhatsApp no menu de compartilhamento. No computador, o PDF será baixado para anexar à conversa.</p><Button loading={sharing} onClick={shareFile}><MessageCircle />Compartilhar mensagem e PDF</Button><Button variant="outline" onClick={() => file && downloadFile(file)}><Download />Baixar PDF</Button></DialogContent></Dialog>;
}

/** List-row shortcut: loads the order (same server function as the detail page), builds the PDF and opens the share dialog. */
export function ResendWhatsAppButton({ id, number }: { id: string; number: number }) {
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState(false); const [open, setOpen] = useState(false);
  const [order, setOrder] = useState<OrderDetail | null>(null); const [file, setFile] = useState<File | null>(null);
  async function prepare() {
    setBusy(true);
    try { const detail = await queryClient.fetchQuery(orderOptions(id)); setFile(await orderPdf(detail)); setOrder(detail); setOpen(true); }
    catch { toast.error('Não foi possível preparar o PDF'); }
    finally { setBusy(false); }
  }
  return <>
    <Button variant="outline" size="sm" loading={busy} onClick={prepare} aria-label={`Reenviar OS #${number} no WhatsApp`} title="Reenviar no WhatsApp"><MessageCircle /><span className="hidden lg:inline">Reenviar no WhatsApp</span></Button>
    <ShareOrderDialog order={order} file={file} open={open} onOpenChange={setOpen} />
  </>;
}
