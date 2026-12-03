import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import type { OrderDetail } from './service-orders.functions';
import { itemLabels, orderLabels, type OrderInput } from './service-orders';
import { formatBRL, formatDate, formatDocument, formatPhone, formatPlate } from './format';

export async function generateOrderPdf(order: OrderDetail): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  const regular = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const ink = rgb(0.13, 0.17, 0.2), muted = rgb(0.35, 0.4, 0.44), line = rgb(0.82, 0.85, 0.87);
  let page = pdf.addPage([595.28, 841.89]);
  let y = 795;
  const safe = (text: string) => Array.from(text.replace(/\s+/g, ' ')).map(char => { try { regular.encodeText(char); return char; } catch { return '?'; } }).join('');
  const newPage = () => { page = pdf.addPage([595.28, 841.89]); y = 795; };
  const space = (height: number) => { if (y - height < 65) newPage(); };
  const text = (value: string, size = 10, strong = false, width = 499, x = 48) => {
    const font = strong ? bold : regular;
    const words = safe(value || '—').split(' ');
    const lines: string[] = []; let current = '';
    for (const word of words) {
      if (font.widthOfTextAtSize(word, size) > width) {
        if (current) { lines.push(current); current = ''; }
        let part = '';
        for (const char of word) { if (font.widthOfTextAtSize(part + char, size) > width) { lines.push(part); part = ''; } part += char; }
        current = part;
      } else if (font.widthOfTextAtSize(`${current} ${word}`.trim(), size) > width) { lines.push(current); current = word; }
      else current = `${current} ${word}`.trim();
    }
    if (current) lines.push(current);
    for (const row of lines) { space(size + 6); page.drawText(row, { x, y, size, font, color: strong ? ink : muted }); y -= size + 5; }
  };
  const section = (title: string) => { space(55); y -= 14; page.drawLine({ start: { x: 48, y: y + 8 }, end: { x: 547, y: y + 8 }, thickness: 0.7, color: line }); y -= 8; text(title, 12, true); y -= 5; };
  const accent = rgb(0.11, 0.31, 0.55);
  const isQuote = ['draft', 'awaiting_approval'].includes(order.status);
  const docTitle = isQuote ? 'ORÇAMENTO' : 'ORDEM DE SERVIÇO';
  const quote = order.quote;
  // Faixa de cor no topo: dá cara de documento de oficina grande.
  page.drawRectangle({ x: 0, y: 830, width: 595.28, height: 12, color: accent });
  let headingX = 48;
  let logoBottom = y;
  if (order.shop.logo_data) {
    const logo = order.shop.logo_data.startsWith('data:image/png') ? await pdf.embedPng(order.shop.logo_data) : await pdf.embedJpg(order.shop.logo_data);
    const scale = Math.min(58 / logo.width, 58 / logo.height);
    page.drawImage(logo, { x: 48, y: y - 42, width: logo.width * scale, height: logo.height * scale });
    headingX = 120;
    logoBottom = y - 42;
  }
  text(order.shop.name, 20, true, 547 - headingX, headingX);
  if (order.shop.legal_name) text(order.shop.legal_name, 10, false, 547 - headingX, headingX);
  text([order.shop.document && formatDocument(order.shop.document), order.shop.phone && formatPhone(order.shop.phone)].filter(Boolean).join(' · '), 10, false, 547 - headingX, headingX);
  const address = order.shop.address as Record<string, unknown>;
  text(['street', 'number', 'neighborhood', 'city', 'uf', 'cep'].map(key => address[key]).filter(Boolean).join(', '), 10, false, 547 - headingX, headingX);
  if (headingX > 48) y = Math.min(y, logoBottom - 6);
  section(`${docTitle} Nº ${order.number}`);
  text(`Emissão: ${formatDate(order.created_at)} · Situação: ${orderLabels[order.status as OrderInput['status']]}`, 11);
  if (isQuote && quote.quote_validity_days > 0) {
    const until = new Date(new Date(order.created_at).getTime() + quote.quote_validity_days * 86400000);
    text(`Orçamento válido por ${quote.quote_validity_days} dias (até ${formatDate(until)}).`, 11, true);
  }
  section('Cliente');
  text(order.customer.name, 12, true);
  text([order.customer.document && formatDocument(order.customer.document), order.customer.phone && formatPhone(order.customer.phone), order.customer.email].filter(Boolean).join(' · '));
  section('Veículo');
  text(`${formatPlate(order.vehicle.plate)} · ${order.vehicle.make} ${order.vehicle.model}`, 12, true);
  text(`Ano: ${order.vehicle.year ?? 'Não informado'} · Quilometragem: ${order.vehicle.mileage === null ? 'Não informada' : `${new Intl.NumberFormat('pt-BR').format(order.vehicle.mileage)} km`}`);
  section('Relato do cliente'); text(order.complaint);
  section('Diagnóstico técnico'); text(order.diagnosis);
  section('Serviços, mão de obra e peças');
  const tableHeader = () => { space(25); text('Descrição', 10, true); const baseline = y + 15; for (const [label, x] of [['Qtd.', 335], ['Unitário', 385], ['Total', 475]] as const) page.drawText(label, { x, y: baseline, size: 10, font: bold, color: ink }); y -= 4; };
  tableHeader();
  for (let i = 0; i < order.items.length; i++) {
    const item = order.items[i]; if (!item) continue;
    if (y < 115) { newPage(); tableHeader(); }
    const baseline = y;
    text(`${itemLabels[item.category as keyof typeof itemLabels]} · ${item.description}`, 10, false, 265);
    page.drawText(String(item.quantity), { x: 335, y: baseline, size: 9, font: regular, color: ink });
    page.drawText(formatBRL(item.unit_price).replace(/\u00a0/g, ' '), { x: 385, y: baseline, size: 9, font: regular, color: ink });
    page.drawText(formatBRL(order.totals.lines[i] ?? 0).replace(/\u00a0/g, ' '), { x: 475, y: baseline, size: 9, font: regular, color: ink });
    y -= 8;
  }
  section('Valores');
  text(`Subtotal: ${formatBRL(order.totals.subtotal)}`, 11);
  text(`Desconto: ${formatBRL(order.totals.discount)}`, 11);
  text(`VALOR FINAL: ${formatBRL(order.totals.total)}`, 15, true);
  section('Observações'); text(order.notes || 'Sem observações adicionais.');
  if (quote.warranty_days > 0) { section('Garantia'); text(`Serviços executados com garantia de ${quote.warranty_days} dias a partir da entrega do veículo, conforme o Código de Defesa do Consumidor. Peças conforme garantia do fabricante.`); }
  if (quote.quote_footer) { y -= 6; text(quote.quote_footer, 10); }
  if (quote.show_signature) {
    space(120); y -= 22;
    text(isQuote ? 'Aprovo o orçamento acima. Data: _____ / _____ / __________' : 'Data: _____ / _____ / __________'); y -= 20;
    page.drawLine({ start: { x: 48, y }, end: { x: 275, y }, thickness: 0.7, color: line });
    page.drawLine({ start: { x: 320, y }, end: { x: 547, y }, thickness: 0.7, color: line });
    y -= 18; page.drawText('Assinatura do cliente', { x: 48, y, size: 10, font: regular, color: muted });
    page.drawText('Responsável pela oficina', { x: 320, y, size: 10, font: regular, color: muted });
  }
  const pages = pdf.getPages();
  pages.forEach((p, index) => p.drawText(`${isQuote ? 'Orçamento' : 'OS'} ${order.number} · ${order.shop.name.slice(0, 60)} · ${index + 1} / ${pages.length}`, { x: 48, y: 32, size: 9, font: regular, color: muted }));
  pdf.setTitle(`${isQuote ? 'Orçamento' : 'Ordem de serviço'} ${order.number} - ${order.shop.name}`);
  return pdf.save();
}
export function pdfFile(bytes: Uint8Array, number: number) { return new File([new Uint8Array(bytes)], `orcamento-${number}.pdf`, { type: 'application/pdf' }); }
export async function orderPdf(order: OrderDetail) { return pdfFile(await generateOrderPdf(order), order.number); }
export function downloadFile(file: File) {
  const url = URL.createObjectURL(file); const a = document.createElement('a'); a.href = url; a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(url), 60000);
}