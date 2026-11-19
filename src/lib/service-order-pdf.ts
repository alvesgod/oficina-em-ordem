import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import type { OrderDetail } from './service-orders.functions';
import { itemLabels, orderLabels, type OrderInput } from './service-orders';
import { formatBRL, formatDate, formatPlate } from './format';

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
  const section = (title: string) => { space(55); y -= 14; page.drawLine({ start: { x: 48, y: y + 8 }, end: { x: 547, y: y + 8 }, thickness: 0.7, color: line }); text(title, 12, true); y -= 5; };
  let headingX = 48;
  if (order.shop.logo_data) {
    const logo = order.shop.logo_data.startsWith('data:image/png') ? await pdf.embedPng(order.shop.logo_data) : await pdf.embedJpg(order.shop.logo_data);
    const scale = Math.min(58 / logo.width, 58 / logo.height);
    page.drawImage(logo, { x: 48, y: y - 42, width: logo.width * scale, height: logo.height * scale });
    headingX = 120;
  }
  text(order.shop.name, 20, true, 547 - headingX, headingX);
  text(order.shop.legal_name || '', 10, false, 547 - headingX, headingX);
  text([order.shop.document, order.shop.phone].filter(Boolean).join(' · '), 10, false, 547 - headingX, headingX);
  const address = order.shop.address as Record<string, unknown>;
  text(['street', 'number', 'neighborhood', 'city', 'uf', 'cep'].map(key => address[key]).filter(Boolean).join(', '));
  section(`ORDEM DE SERVIÇO Nº ${order.number}`);
  text(`Abertura: ${formatDate(order.created_at)} · ${orderLabels[order.status as OrderInput['status']]}`, 11);
  section('Cliente');
  text(order.customer.name, 12, true);
  text([order.customer.document, order.customer.phone, order.customer.email].filter(Boolean).join(' · '));
  section('Veículo');
  text(`${formatPlate(order.vehicle.plate)} · ${order.vehicle.make} ${order.vehicle.model}`, 12, true);
  text(`Ano: ${order.vehicle.year ?? 'Não informado'} · Quilometragem: ${order.vehicle.mileage ?? 'Não informada'}`);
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
  space(120); y -= 22;
  text('Data: _____ / _____ / __________'); y -= 20;
  page.drawLine({ start: { x: 48, y }, end: { x: 275, y }, thickness: 0.7, color: line });
  page.drawLine({ start: { x: 320, y }, end: { x: 547, y }, thickness: 0.7, color: line });
  y -= 18; page.drawText('Assinatura do cliente', { x: 48, y, size: 10, font: regular, color: muted });
  page.drawText('Responsável pela oficina', { x: 320, y, size: 10, font: regular, color: muted });
  const pages = pdf.getPages();
  pages.forEach((p, index) => p.drawText(`OS ${order.number} · ${index + 1} / ${pages.length}`, { x: 48, y: 32, size: 9, font: regular, color: muted }));
  pdf.setTitle(`Ordem de serviço ${order.number} - ${order.shop.name}`);
  return pdf.save();
}
export function pdfFile(bytes: Uint8Array, number: number) { return new File([new Uint8Array(bytes)], `ordem-de-servico-${number}.pdf`, { type: 'application/pdf' }); }
export function downloadFile(file: File) {
  const url = URL.createObjectURL(file); const a = document.createElement('a'); a.href = url; a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(url), 60000);
}