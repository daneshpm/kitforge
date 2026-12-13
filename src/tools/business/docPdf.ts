import { PDFDocument, StandardFonts, rgb, type PDFFont } from 'pdf-lib';

export interface DocItem { desc: string; qty: number; price: number }
export interface DocData {
  title: string;
  number: string;
  date: string;
  extraLabel: string;
  extraValue: string;
  fromLabel: string;
  from: string;
  toLabel: string;
  to: string;
  items: DocItem[];
  currency: string;
  taxRate: number;
  discount: number;
  showPrices: boolean;
  totalLabel: string;
  notes: string;
  creditNegative: boolean;
}

export function docTotals(d: Pick<DocData, 'items' | 'taxRate' | 'discount' | 'creditNegative'>) {
  const subtotal = d.items.reduce((s, i) => s + (i.qty || 0) * (i.price || 0), 0);
  const disc = Math.min(Math.max(0, d.discount || 0), subtotal);
  const taxable = subtotal - disc;
  const tax = (taxable * (d.taxRate || 0)) / 100;
  const sign = d.creditNegative ? -1 : 1;
  return { subtotal, disc, tax, total: sign * (taxable + tax), sign };
}

const money = (n: number, cur: string) => `${n < 0 ? '-' : ''}${cur}${Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

function safe(font: PDFFont, s: string): string {
  return Array.from(s.replace(/\t/g, ' ').replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"'), (ch) => {
    try {
      font.encodeText(ch);
      return ch;
    } catch {
      return '?';
    }
  }).join('');
}

function wrap(font: PDFFont, text: string, size: number, maxW: number): string[] {
  const out: string[] = [];
  for (const para of text.split('\n')) {
    let line = '';
    for (const w of para.split(/\s+/).filter(Boolean)) {
      const t = line ? `${line} ${w}` : w;
      if (font.widthOfTextAtSize(t, size) <= maxW) line = t;
      else { if (line) out.push(line); line = w; }
    }
    out.push(line);
  }
  return out;
}

export async function buildDocPdf(src: DocData): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const sf = (t: string) => safe(font, t);
  const d: DocData = {
    ...src,
    number: sf(src.number), date: sf(src.date), extraValue: sf(src.extraValue), from: sf(src.from), to: sf(src.to),
    currency: sf(src.currency), notes: sf(src.notes), items: src.items.map((i) => ({ ...i, desc: sf(i.desc) })),
  };
  pdf.setTitle(`${d.title} ${d.number}`);
  const W = 595.28, H = 841.89, M = 48;
  let page = pdf.addPage([W, H]);
  let y = H - M;
  const text = (s: string, x: number, yy: number, size = 10, f = font, color = rgb(0.1, 0.1, 0.12)) =>
    page.drawText(safe(f, s), { x, y: yy, size, font: f, color });
  const right = (s: string, xr: number, yy: number, size = 10, f = font) => {
    const t = safe(f, s);
    page.drawText(t, { x: xr - f.widthOfTextAtSize(t, size), y: yy, size, font: f, color: rgb(0.1, 0.1, 0.12) });
  };

  text(d.title.toUpperCase(), M, y - 20, 24, bold, rgb(0.31, 0.27, 0.9));
  right(`No. ${d.number}`, W - M, y - 8, 11, bold);
  right(`Date: ${d.date}`, W - M, y - 24, 10);
  if (d.extraLabel && d.extraValue) right(`${d.extraLabel}: ${d.extraValue}`, W - M, y - 38, 10);
  y -= 70;

  const colW = (W - 2 * M - 20) / 2;
  let yl = y, yr = y;
  text(d.fromLabel, M, yl, 9, bold, rgb(0.45, 0.45, 0.5)); yl -= 14;
  for (const l of wrap(font, d.from, 10, colW)) { text(l, M, yl); yl -= 13; }
  text(d.toLabel, M + colW + 20, yr, 9, bold, rgb(0.45, 0.45, 0.5)); yr -= 14;
  for (const l of wrap(font, d.to, 10, colW)) { text(l, M + colW + 20, yr); yr -= 13; }
  y = Math.min(yl, yr) - 20;

  const xQty = d.showPrices ? W - M - 170 : W - M - 60;
  const xPrice = W - M - 90;
  const header = () => {
    page.drawRectangle({ x: M, y: y - 6, width: W - 2 * M, height: 22, color: rgb(0.94, 0.94, 0.97) });
    text('Description', M + 6, y, 9.5, bold);
    right('Qty', xQty + 40, y, 9.5, bold);
    if (d.showPrices) { right('Price', xPrice + 30, y, 9.5, bold); right('Amount', W - M - 6, y, 9.5, bold); }
    y -= 24;
  };
  header();
  for (const it of d.items) {
    const lines = wrap(font, it.desc || '-', 10, xQty - M - 50);
    if (y - lines.length * 13 < M + 120) { page = pdf.addPage([W, H]); y = H - M; header(); }
    lines.forEach((l, i) => text(l, M + 6, y - i * 13));
    right(String(it.qty), xQty + 40, y);
    if (d.showPrices) { right(money(it.price, d.currency), xPrice + 30, y); right(money(it.qty * it.price, d.currency), W - M - 6, y); }
    y -= lines.length * 13 + 5;
    page.drawLine({ start: { x: M, y: y + 7 }, end: { x: W - M, y: y + 7 }, thickness: 0.4, color: rgb(0.85, 0.85, 0.88) });
  }
  y -= 8;
  if (d.showPrices) {
    const t = docTotals(d);
    if (y < M + 110) { page = pdf.addPage([W, H]); y = H - M; }
    const row = (l: string, v: string, f = font) => { text(l, W - M - 210, y, 10, f); right(v, W - M - 6, y, 10, f); y -= 16; };
    row('Subtotal', money(t.sign * t.subtotal, d.currency));
    if (t.disc > 0) row('Discount', money(-t.sign * t.disc, d.currency));
    if (d.taxRate > 0) row(`Tax (${d.taxRate}%)`, money(t.sign * t.tax, d.currency));
    page.drawLine({ start: { x: W - M - 210, y: y + 12 }, end: { x: W - M, y: y + 12 }, thickness: 0.8, color: rgb(0.3, 0.3, 0.35) });
    y -= 4;
    row(d.totalLabel, money(t.total, d.currency), bold);
  }
  if (d.notes.trim()) {
    y -= 14;
    if (y < M + 40) { page = pdf.addPage([W, H]); y = H - M; }
    text('Notes', M, y, 9, bold, rgb(0.45, 0.45, 0.5)); y -= 14;
    for (const l of wrap(font, d.notes, 10, W - 2 * M)) { if (y < M) { page = pdf.addPage([W, H]); y = H - M; } text(l, M, y); y -= 13; }
  }
  return pdf.save();
}
