import { PDFArray, PDFDict, PDFDocument, PDFName, PDFNumber, PDFRawStream, PDFStream, degrees, rgb, StandardFonts } from 'pdf-lib';
import type { PDFDocumentProxy } from 'pdfjs-dist';
import JSZip from 'jszip';
import { marked } from 'marked';
import { diffLines, type Change } from 'diff';
import { pdfjsLib, parsePageRange } from '../../../utils/pdfUtils';
import { formatBytes } from '../../../utils/fileUtils';
import {
  MM,
  SIZES,
  Writer,
  bool,
  canvasBlob,
  drawAt,
  extractLines,
  formatDate,
  loadFlat,
  loadPdf,
  makeSafe,
  num,
  parseSequence,
  renderPageToCanvas,
  save,
  stdFont,
  str,
  subsetDoc,
  type Pos,
  type Values,
} from './pdfHelpers';

export interface Field {
  key: string;
  label: string;
  type: 'text' | 'number' | 'select' | 'check' | 'textarea';
  default: string | boolean;
  options?: [string, string][];
  hint?: string;
  rows?: number;
}
export interface Ctx {
  files: File[];
  bytes: Uint8Array[];
  v: Values;
  openPdfjs: (bytes: Uint8Array, name: string) => Promise<PDFDocumentProxy>;
}
export interface Result {
  blob?: Blob;
  filename?: string;
  text?: string;
  textName?: string;
  textMime?: string;
  diff?: Change[];
  info?: string;
}
export interface Op {
  fields: Field[];
  files: 0 | 1 | 2;
  fileLabels?: [string, string];
  pdfjs?: boolean;
  prefill?: (bytes: Uint8Array) => Promise<Values>;
  run: (c: Ctx) => Promise<Result>;
}

const posOptions: [string, string][] = [
  ['bc', 'Bottom center'],
  ['br', 'Bottom right'],
  ['bl', 'Bottom left'],
  ['tc', 'Top center'],
  ['tr', 'Top right'],
  ['tl', 'Top left'],
];
const sizeOptions: [string, string][] = Object.keys(SIZES).map((k) => [k, k]);
const rangeField = (label = 'Pages', def = '1', hint = 'e.g. 1-3, 5, 8-'): Field => ({ key: 'range', label, type: 'text', default: def, hint });
const outName = (f: File, prefix: string) => `${prefix}-${f.name.replace(/\.pdf$/i, '')}.pdf`;
const baseName = (f: File) => f.name.replace(/\.pdf$/i, '');

function pickPages(v: Values, count: number, allowBlankAll = false): number[] {
  const r = str(v, 'range').trim();
  if (!r && allowBlankAll) return Array.from({ length: count }, (_, i) => i + 1);
  const pages = parsePageRange(r, count);
  if (pages.length === 0) throw new Error('Enter valid page numbers or ranges (e.g. 1-3, 5).');
  return pages;
}

async function pageOp(c: Ctx, prefix: string, pick: (n: number, v: Values) => number[]): Promise<Result> {
  const src = await loadPdf(c.bytes[0]);
  const idx = pick(src.getPageCount(), c.v).map((p) => p - 1);
  if (idx.length === 0) throw new Error('No pages left to output.');
  const out = await subsetDoc(src, idx);
  return { blob: await save(out), filename: outName(c.files[0], prefix), info: `${idx.length} page(s) in output (from ${src.getPageCount()}).` };
}

async function stampOp(c: Ctx, prefix: string, draw: (page: import('pdf-lib').PDFPage, i: number, total: number, font: import('pdf-lib').PDFFont, safe: (s: string) => string) => void, fontName = 'Helvetica', skipFirst = false): Promise<Result> {
  const doc = await loadPdf(c.bytes[0]);
  const font = await stdFont(doc, fontName);
  const safe = makeSafe(font);
  const pages = doc.getPages();
  pages.forEach((p, i) => {
    if (skipFirst && i === 0) return;
    draw(p, i, pages.length, font, safe);
  });
  return { blob: await save(doc), filename: outName(c.files[0], prefix), info: `Stamped ${pages.length - (skipFirst ? 1 : 0)} page(s).` };
}

// ---------- rasterize helper (redact / unlock) ----------
async function rasterize(
  pdf: PDFDocumentProxy,
  scale: number,
  perPage?: (pageNo: number, ctx: CanvasRenderingContext2D, viewport: import('pdfjs-dist').PageViewport, page: import('pdfjs-dist').PDFPageProxy) => Promise<boolean> | boolean,
  keepVector?: PDFDocument
): Promise<{ out: PDFDocument; rasterized: number }> {
  const out = await PDFDocument.create();
  let rasterized = 0;
  for (let i = 1; i <= pdf.numPages; i++) {
    const { canvas, ctx, viewport, page } = await renderPageToCanvas(pdf, i, scale);
    const hit = perPage ? await perPage(i, ctx, viewport, page) : true;
    if (!hit && keepVector) {
      const [p] = await out.copyPages(keepVector, [i - 1]);
      out.addPage(p);
    } else {
      const jpg = await out.embedJpg(await (await canvasBlob(canvas, 'image/jpeg', 0.9)).arrayBuffer());
      const base = page.getViewport({ scale: 1 });
      const p = out.addPage([base.width, base.height]);
      p.drawImage(jpg, { x: 0, y: 0, width: base.width, height: base.height });
      rasterized++;
    }
    canvas.width = canvas.height = 0;
  }
  return { out, rasterized };
}

function nupLayout(n: number): { cols: number; rows: number; landscape: boolean } {
  if (n === 2) return { cols: 2, rows: 1, landscape: true };
  if (n === 6) return { cols: 3, rows: 2, landscape: true };
  if (n === 9) return { cols: 3, rows: 3, landscape: false };
  return { cols: 2, rows: 2, landscape: false };
}

async function sheetImpose(out: PDFDocument, src: PDFDocument, groups: (number | null)[][], sw: number, sh: number, cols: number, rows: number, margin: number, gap: number, border: boolean) {
  const idxs = Array.from({ length: src.getPageCount() }, (_, i) => i);
  const emb = await out.embedPdf(src, idxs);
  for (const g of groups) {
    const sheet = out.addPage([sw, sh]);
    const cw = (sw - 2 * margin - (cols - 1) * gap) / cols;
    const ch = (sh - 2 * margin - (rows - 1) * gap) / rows;
    g.forEach((pi, k) => {
      const col = k % cols;
      const row = Math.floor(k / cols);
      const cx = margin + col * (cw + gap);
      const cy = sh - margin - (row + 1) * ch - row * gap;
      if (border) sheet.drawRectangle({ x: cx, y: cy, width: cw, height: ch, borderColor: rgb(0.7, 0.7, 0.7), borderWidth: 0.5 });
      if (pi === null) return;
      const e = emb[pi];
      const s = Math.min(cw / e.width, ch / e.height);
      sheet.drawPage(e, { x: cx + (cw - e.width * s) / 2, y: cy + (ch - e.height * s) / 2, width: e.width * s, height: e.height * s });
    });
  }
}

// ---------- markdown ----------
interface T {
  type: string;
  text?: string;
  raw?: string;
  tokens?: T[];
  depth?: number;
  ordered?: boolean;
  start?: number | '';
  items?: T[];
  header?: { tokens: T[] }[];
  rows?: { tokens: T[] }[][];
}
const decode = (s: string) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
function inline(tokens: T[] | undefined, skipLists = false): string {
  if (!tokens) return '';
  return tokens
    .map((t) => {
      if (skipLists && t.type === 'list') return '';
      if (t.type === 'br') return ' ';
      if (t.type === 'image') return `[image: ${t.text ?? ''}]`;
      if (t.type === 'html') return (t.text ?? t.raw ?? '').replace(/<[^>]+>/g, '');
      if (t.tokens) return inline(t.tokens, skipLists);
      return decode(t.text ?? t.raw ?? '');
    })
    .join('');
}

async function markdownToPdf(md: string, v: Values): Promise<PDFDocument> {
  const [W, H] = SIZES[str(v, 'pageSize')] ?? SIZES.A4;
  const doc = await PDFDocument.create();
  const reg = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const mono = await doc.embedFont(StandardFonts.Courier);
  const base = Math.min(100, Math.max(4, num(v, 'size', 11)));
  const w = new Writer(doc, W, H, num(v, 'margin', 20) * MM);
  const grey = rgb(0.35, 0.35, 0.35);
  const render = (tokens: T[], indent: number, color?: ReturnType<typeof rgb>) => {
    for (const t of tokens) {
      if (t.type === 'heading') {
        const sizes = [2, 1.6, 1.35, 1.2, 1.1, 1];
        const s = base * sizes[Math.min((t.depth ?? 1) - 1, 5)];
        w.gap(s * 0.5);
        w.para(inline(t.tokens), bold, s, { indent, color });
        w.gap(s * 0.2);
      } else if (t.type === 'paragraph' || t.type === 'text') {
        w.para(inline(t.tokens ?? [t]), reg, base, { indent, color });
        w.gap(base * 0.6);
      } else if (t.type === 'list') {
        let n = typeof t.start === 'number' ? t.start : 1;
        for (const it of t.items ?? []) {
          const bullet = t.ordered ? `${n++}.` : '•';
          w.para(`${bullet} ${inline(it.tokens, true).trim()}`, reg, base, { indent: indent + 10, color });
          const nested = (it.tokens ?? []).filter((x) => x.type === 'list');
          render(nested, indent + 18, color);
        }
        w.gap(base * 0.4);
      } else if (t.type === 'code') {
        w.gap(3);
        for (const ln of decode(t.text ?? '').split('\n')) w.para(ln, mono, base * 0.85, { indent: indent + 6, keepLines: false, color: color ?? rgb(0.15, 0.15, 0.3) });
        w.gap(base * 0.6);
      } else if (t.type === 'blockquote') {
        render(t.tokens ?? [], indent + 14, grey);
      } else if (t.type === 'hr') {
        w.gap(4);
        if (w.y < w.margin + 10) w.newPage();
        w.page.drawLine({ start: { x: w.margin, y: w.y }, end: { x: W - w.margin, y: w.y }, thickness: 0.7, color: rgb(0.6, 0.6, 0.6) });
        w.gap(10);
      } else if (t.type === 'table') {
        w.para((t.header ?? []).map((h) => inline(h.tokens)).join('  |  '), bold, base, { indent, color });
        for (const row of t.rows ?? []) w.para(row.map((c) => inline(c.tokens)).join('  |  '), reg, base, { indent, color });
        w.gap(base * 0.6);
      } else if (t.type === 'html') {
        const s = (t.text ?? t.raw ?? '').replace(/<[^>]+>/g, '').trim();
        if (s) w.para(decode(s), reg, base, { indent, color });
      }
    }
  };
  render(marked.lexer(md) as unknown as T[], 0);
  return doc;
}

function printHtml(html: string) {
  const iframe = document.createElement('iframe');
  iframe.setAttribute('sandbox', 'allow-modals allow-same-origin');
  iframe.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0';
  iframe.srcdoc = html;
  document.body.appendChild(iframe);
  iframe.onload = () => {
    iframe.contentWindow?.focus();
    iframe.contentWindow?.print();
    setTimeout(() => iframe.remove(), 60000);
  };
}

// ---------- ops ----------
export const OPS: Record<string, Op> = {
  'pdf-extract-pages': {
    files: 1,
    fields: [rangeField('Pages to extract', '1')],
    run: (c) => pageOp(c, 'extracted', (n, v) => pickPages(v, n)),
  },
  'pdf-delete-pages': {
    files: 1,
    fields: [rangeField('Pages to delete', '1')],
    run: (c) =>
      pageOp(c, 'trimmed', (n, v) => {
        const del = new Set(pickPages(v, n));
        const keep = Array.from({ length: n }, (_, i) => i + 1).filter((p) => !del.has(p));
        if (keep.length === 0) throw new Error('That would delete every page.');
        return keep;
      }),
  },
  'pdf-reorder-pages': {
    files: 1,
    fields: [{ key: 'order', label: 'New page order', type: 'text', default: '', hint: 'Page numbers in the order you want, e.g. 3,1,2 or 5-1 (reverse). Pages you leave out are dropped; repeats are allowed.' }],
    run: (c) =>
      pageOp(c, 'reordered', (n, v) => {
        const seq = parseSequence(str(v, 'order'), n);
        if (seq.length === 0) throw new Error('Enter the new order, e.g. 3,1,2.');
        return seq;
      }),
  },
  'pdf-rotate-pages': {
    files: 1,
    fields: [
      rangeField('Pages (blank = all)', '', 'e.g. 1-3, 5'),
      { key: 'angle', label: 'Rotate', type: 'select', default: '90', options: [['90', '90° clockwise'], ['180', '180°'], ['270', '90° counter-clockwise']] },
    ],
    run: async (c) => {
      const doc = await loadPdf(c.bytes[0]);
      const pages = pickPages(c.v, doc.getPageCount(), true);
      const a = num(c.v, 'angle', 90);
      for (const p of pages) {
        const page = doc.getPage(p - 1);
        page.setRotation(degrees((page.getRotation().angle + a) % 360));
      }
      return { blob: await save(doc), filename: outName(c.files[0], 'rotated'), info: `Rotated ${pages.length} page(s) by ${a}°.` };
    },
  },
  'pdf-duplicate-pages': {
    files: 1,
    fields: [rangeField('Pages to duplicate', '1'), { key: 'copies', label: 'Extra copies of each', type: 'number', default: '1' }],
    run: (c) =>
      pageOp(c, 'duplicated', (n, v) => {
        const dup = new Set(pickPages(v, n));
        const extra = Math.max(1, Math.min(50, Math.floor(num(v, 'copies', 1))));
        const out: number[] = [];
        for (let p = 1; p <= n; p++) for (let k = 0; k <= (dup.has(p) ? extra : 0); k++) out.push(p);
        return out;
      }),
  },
  'pdf-reverse-pages': {
    files: 1,
    fields: [],
    run: (c) => pageOp(c, 'reversed', (n) => Array.from({ length: n }, (_, i) => n - i)),
  },
  'pdf-odd-even-pages': {
    files: 1,
    fields: [{ key: 'which', label: 'Keep', type: 'select', default: 'odd', options: [['odd', 'Odd pages (1, 3, 5...)'], ['even', 'Even pages (2, 4, 6...)']] }],
    run: (c) =>
      pageOp(c, str(c.v, 'which'), (n, v) => {
        const r = Array.from({ length: n }, (_, i) => i + 1).filter((p) => (str(v, 'which') === 'odd' ? p % 2 === 1 : p % 2 === 0));
        if (r.length === 0) throw new Error('This PDF has no even pages.');
        return r;
      }),
  },
  'pdf-page-numbers': {
    files: 1,
    fields: [
      { key: 'format', label: 'Format', type: 'text', default: 'Page {n} of {total}', hint: '{n} = page number, {total} = page count' },
      { key: 'pos', label: 'Position', type: 'select', default: 'bc', options: posOptions },
      { key: 'start', label: 'First number', type: 'number', default: '1' },
      { key: 'size', label: 'Font size', type: 'number', default: '10' },
      { key: 'font', label: 'Font', type: 'select', default: 'Helvetica', options: [['Helvetica', 'Helvetica'], ['Times', 'Times'], ['Courier', 'Courier']] },
      { key: 'skipFirst', label: 'Skip the first page (cover)', type: 'check', default: false },
    ],
    run: (c) => {
      const start = Math.floor(num(c.v, 'start', 1));
      const skip = bool(c.v, 'skipFirst');
      return stampOp(
        c,
        'numbered',
        (p, i, total, f, safe) => {
          const n = start + i - (skip ? 1 : 0);
          const t = safe(str(c.v, 'format').replace(/\{n\}/g, String(n)).replace(/\{total\}/g, String(total)));
          drawAt(p, t, f, num(c.v, 'size', 10), str(c.v, 'pos') as Pos, 28);
        },
        str(c.v, 'font'),
        skip
      );
    },
  },
  'pdf-header-footer': {
    files: 1,
    fields: [
      { key: 'hl', label: 'Header left', type: 'text', default: '', hint: 'Tokens: {n} {total} {date} {file}' },
      { key: 'hc', label: 'Header center', type: 'text', default: '' },
      { key: 'hr', label: 'Header right', type: 'text', default: '' },
      { key: 'fl', label: 'Footer left', type: 'text', default: '' },
      { key: 'fc', label: 'Footer center', type: 'text', default: 'Page {n} of {total}' },
      { key: 'fr', label: 'Footer right', type: 'text', default: '' },
      { key: 'size', label: 'Font size', type: 'number', default: '9' },
    ],
    run: (c) => {
      const date = formatDate(new Date(), 'iso');
      const slots: [string, Pos][] = [['hl', 'tl'], ['hc', 'tc'], ['hr', 'tr'], ['fl', 'bl'], ['fc', 'bc'], ['fr', 'br']];
      if (!slots.some(([k]) => str(c.v, k).trim())) return Promise.reject(new Error('Fill in at least one header or footer field.'));
      return stampOp(c, 'hf', (p, i, total, f, safe) => {
        for (const [k, pos] of slots) {
          const raw = str(c.v, k);
          if (!raw.trim()) continue;
          const t = safe(raw.replace(/\{n\}/g, String(i + 1)).replace(/\{total\}/g, String(total)).replace(/\{date\}/g, date).replace(/\{file\}/g, baseName(c.files[0])));
          drawAt(p, t, f, num(c.v, 'size', 9), pos, 28);
        }
      });
    },
  },
  'pdf-add-date': {
    files: 1,
    fields: [
      { key: 'date', label: 'Date (blank = today)', type: 'text', default: '', hint: 'YYYY-MM-DD, or leave blank' },
      { key: 'fmt', label: 'Format', type: 'select', default: 'iso', options: [['iso', '2026-12-13'], ['long', 'December 13, 2026'], ['dmy', '13/12/2026'], ['mdy', '12/13/2026']] },
      { key: 'label', label: 'Label before the date', type: 'text', default: '' },
      { key: 'pos', label: 'Position', type: 'select', default: 'tr', options: posOptions },
      { key: 'size', label: 'Font size', type: 'number', default: '10' },
      { key: 'first', label: 'First page only', type: 'check', default: false },
    ],
    run: (c) => {
      const raw = str(c.v, 'date').trim();
      const d = raw ? new Date(`${raw}T12:00:00`) : new Date();
      if (Number.isNaN(d.getTime())) return Promise.reject(new Error('Date must look like 2026-12-31.'));
      const text = `${str(c.v, 'label')}${formatDate(d, str(c.v, 'fmt'))}`;
      return stampOp(c, 'dated', (p, i, _t, f, safe) => {
        if (bool(c.v, 'first') && i > 0) return;
        drawAt(p, safe(text), f, num(c.v, 'size', 10), str(c.v, 'pos') as Pos, 28);
      });
    },
  },
  'pdf-bates-numbering': {
    files: 1,
    fields: [
      { key: 'prefix', label: 'Prefix', type: 'text', default: 'ABC-' },
      { key: 'start', label: 'Start number', type: 'number', default: '1' },
      { key: 'digits', label: 'Digits (zero-padded)', type: 'number', default: '6' },
      { key: 'suffix', label: 'Suffix', type: 'text', default: '' },
      { key: 'pos', label: 'Position', type: 'select', default: 'br', options: posOptions },
      { key: 'size', label: 'Font size', type: 'number', default: '10' },
    ],
    run: (c) => {
      const start = Math.floor(num(c.v, 'start', 1));
      const digits = Math.max(1, Math.min(12, Math.floor(num(c.v, 'digits', 6))));
      return stampOp(
        c,
        'bates',
        (p, i, _t, f, safe) => {
          const label = safe(`${str(c.v, 'prefix')}${String(start + i).padStart(digits, '0')}${str(c.v, 'suffix')}`);
          drawAt(p, label, f, num(c.v, 'size', 10), str(c.v, 'pos') as Pos, 24);
        },
        'Courier'
      );
    },
  },
  'pdf-metadata-editor': {
    files: 1,
    fields: [
      { key: 'title', label: 'Title', type: 'text', default: '' },
      { key: 'author', label: 'Author', type: 'text', default: '' },
      { key: 'subject', label: 'Subject', type: 'text', default: '' },
      { key: 'keywords', label: 'Keywords (comma separated)', type: 'text', default: '' },
      { key: 'creator', label: 'Creator', type: 'text', default: '' },
      { key: 'producer', label: 'Producer', type: 'text', default: '' },
    ],
    prefill: async (b) => {
      const d = await loadPdf(b);
      return { title: d.getTitle() ?? '', author: d.getAuthor() ?? '', subject: d.getSubject() ?? '', keywords: d.getKeywords() ?? '', creator: d.getCreator() ?? '', producer: d.getProducer() ?? '' };
    },
    run: async (c) => {
      const d = await loadPdf(c.bytes[0]);
      d.setTitle(str(c.v, 'title'));
      d.setAuthor(str(c.v, 'author'));
      d.setSubject(str(c.v, 'subject'));
      d.setKeywords(str(c.v, 'keywords').split(',').map((s) => s.trim()).filter(Boolean));
      d.setCreator(str(c.v, 'creator'));
      d.setProducer(str(c.v, 'producer'));
      d.setModificationDate(new Date());
      return { blob: await save(d), filename: outName(c.files[0], 'meta'), info: 'Metadata updated.' };
    },
  },
  'pdf-remove-metadata': {
    files: 1,
    fields: [],
    run: async (c) => {
      const d = await loadPdf(c.bytes[0]);
      const before = d.getAuthor() || d.getTitle() || d.getCreator() || d.getProducer() ? 'Document info found and removed' : 'No document info found';
      const infoRef = d.context.trailerInfo.Info;
      const info = infoRef ? d.context.lookup(infoRef, PDFDict) : undefined;
      info?.keys().forEach((k) => info.delete(k));
      d.catalog.delete(PDFName.of('Metadata'));
      return { blob: await save(d), filename: outName(c.files[0], 'clean'), info: `${before}; XMP metadata stream removed. (Page content, including any visible text, is untouched.)` };
    },
  },
  'pdf-page-counter': {
    files: 1,
    fields: [],
    run: async (c) => {
      const d = await loadPdf(c.bytes[0]);
      return { text: `${c.files[0].name}\nPages: ${d.getPageCount()}\nFile size: ${formatBytes(c.files[0].size)}`, textName: 'page-count.txt' };
    },
  },
  'pdf-page-info': {
    files: 1,
    fields: [],
    run: async (c) => {
      const d = await loadPdf(c.bytes[0]);
      const lines = [`${c.files[0].name}: ${d.getPageCount()} page(s), ${formatBytes(c.files[0].size)}`, ''];
      d.getPages().forEach((p, i) => {
        const { width: w, height: h } = p.getSize();
        const rot = p.getRotation().angle;
        const [ew, eh] = rot % 180 === 0 ? [w, h] : [h, w];
        const std = Object.entries(SIZES).find(([, [a, b]]) => (Math.abs(a - Math.min(ew, eh)) < 3 && Math.abs(b - Math.max(ew, eh)) < 3));
        lines.push(`Page ${i + 1}: ${ew.toFixed(1)} x ${eh.toFixed(1)} pt | ${(ew / 72).toFixed(2)} x ${(eh / 72).toFixed(2)} in | ${(ew / MM).toFixed(1)} x ${(eh / MM).toFixed(1)} mm | ${ew === eh ? 'square' : ew > eh ? 'landscape' : 'portrait'}${std ? ` | ${std[0]}` : ''}${rot ? ` | rotated ${rot}°` : ''}`);
      });
      return { text: lines.join('\n'), textName: 'page-info.txt' };
    },
  },
  'text-to-pdf': {
    files: 0,
    fields: [
      { key: 'text', label: 'Text', type: 'textarea', default: '', rows: 10, hint: 'Type or paste your text; line breaks are kept and long lines wrap.' },
      { key: 'font', label: 'Font', type: 'select', default: 'Helvetica', options: [['Helvetica', 'Helvetica'], ['Times', 'Times'], ['Courier', 'Courier (monospace)']] },
      { key: 'size', label: 'Font size', type: 'number', default: '12' },
      { key: 'pageSize', label: 'Page size', type: 'select', default: 'A4', options: sizeOptions },
      { key: 'margin', label: 'Margin (mm)', type: 'number', default: '20' },
    ],
    run: async (c) => {
      const text = str(c.v, 'text');
      if (!text.trim()) throw new Error('Type or paste some text first.');
      const [W, H] = SIZES[str(c.v, 'pageSize')] ?? SIZES.A4;
      const doc = await PDFDocument.create();
      const font = await stdFont(doc, str(c.v, 'font'));
      const size = Math.min(200, Math.max(4, num(c.v, 'size', 12)));
      const w = new Writer(doc, W, H, Math.max(5, num(c.v, 'margin', 20)) * MM);
      for (const para of text.replace(/\r\n?/g, '\n').split('\n')) w.para(para, font, size);
      doc.setTitle('Text document');
      return { blob: await save(doc), filename: 'text.pdf', info: `${doc.getPageCount()} page(s). Characters outside Latin-1 are replaced with "?".` };
    },
  },
  'markdown-to-pdf': {
    files: 0,
    fields: [
      { key: 'text', label: 'Markdown', type: 'textarea', default: '# Title\n\nSome **bold** text and a list:\n\n- one\n- two\n\n> a quote\n', rows: 12 },
      { key: 'size', label: 'Base font size', type: 'number', default: '11' },
      { key: 'pageSize', label: 'Page size', type: 'select', default: 'A4', options: sizeOptions },
      { key: 'margin', label: 'Margin (mm)', type: 'number', default: '20' },
    ],
    run: async (c) => {
      if (!str(c.v, 'text').trim()) throw new Error('Type or paste some Markdown first.');
      const doc = await markdownToPdf(str(c.v, 'text'), c.v);
      return { blob: await save(doc), filename: 'markdown.pdf', info: `${doc.getPageCount()} page(s). Headings, paragraphs, lists, quotes, code and tables are laid out as text; bold/italic/links/images are flattened to plain text.` };
    },
  },
  'html-to-pdf': {
    files: 0,
    fields: [{ key: 'html', label: 'HTML', type: 'textarea', default: '<h1>Hello</h1>\n<p>Edit this HTML, then print it to PDF.</p>', rows: 12 }],
    run: async (c) => {
      if (!str(c.v, 'html').trim()) throw new Error('Paste some HTML first.');
      printHtml(str(c.v, 'html'));
      return { info: 'The browser print dialog opened. Choose "Save as PDF" as the destination. (Scripts in the HTML are disabled; the PDF is produced by your browser, so fidelity matches what it would print.)' };
    },
  },
  'pdf-crop': {
    files: 1,
    fields: [
      { key: 'top', label: 'Crop top (mm)', type: 'number', default: '10' },
      { key: 'bottom', label: 'Crop bottom (mm)', type: 'number', default: '10' },
      { key: 'left', label: 'Crop left (mm)', type: 'number', default: '10' },
      { key: 'right', label: 'Crop right (mm)', type: 'number', default: '10' },
      rangeField('Pages (blank = all)', ''),
    ],
    run: async (c) => {
      const d = await loadPdf(c.bytes[0]);
      const t = Math.max(0, num(c.v, 'top')) * MM, b = Math.max(0, num(c.v, 'bottom')) * MM, l = Math.max(0, num(c.v, 'left')) * MM, r = Math.max(0, num(c.v, 'right')) * MM;
      const pages = pickPages(c.v, d.getPageCount(), true);
      for (const p of pages) {
        const page = d.getPage(p - 1);
        const mb = page.getMediaBox();
        // crop values are as displayed; map them to the unrotated page space
        const rot = (((page.getRotation().angle % 360) + 360) % 360);
        const [cl, cb, cr, ct] = rot === 90 ? [t, l, b, r] : rot === 180 ? [r, t, l, b] : rot === 270 ? [b, r, t, l] : [l, b, r, t];
        const w = mb.width - cl - cr, h = mb.height - ct - cb;
        if (w < 10 || h < 10) throw new Error('Crop values leave nothing of the page.');
        page.setCropBox(mb.x + cl, mb.y + cb, w, h);
        page.setMediaBox(mb.x + cl, mb.y + cb, w, h);
      }
      return { blob: await save(d), filename: outName(c.files[0], 'cropped'), info: `Cropped ${pages.length} page(s). Content outside the box is hidden but not deleted.` };
    },
  },
  'pdf-resize-pages': {
    files: 1,
    fields: [
      { key: 'size', label: 'Target size', type: 'select', default: 'A4', options: sizeOptions },
      { key: 'keepOrient', label: 'Keep each page’s portrait/landscape orientation', type: 'check', default: true },
    ],
    run: async (c) => {
      const src = await loadFlat(c.bytes[0]);
      const out = await PDFDocument.create();
      const [tw0, th0] = SIZES[str(c.v, 'size')] ?? SIZES.A4;
      const emb = await out.embedPdf(src, src.getPageIndices());
      emb.forEach((e) => {
        const land = e.width > e.height;
        const [tw, th] = bool(c.v, 'keepOrient') && land ? [th0, tw0] : [tw0, th0];
        const s = Math.min(tw / e.width, th / e.height);
        const p = out.addPage([tw, th]);
        p.drawPage(e, { x: (tw - e.width * s) / 2, y: (th - e.height * s) / 2, width: e.width * s, height: e.height * s });
      });
      return { blob: await save(out), filename: outName(c.files[0], 'resized'), info: `Scaled to fit ${str(c.v, 'size')}. Links and form fields are not carried over.` };
    },
  },
  'pdf-add-margins': {
    files: 1,
    fields: [
      { key: 'top', label: 'Top (mm)', type: 'number', default: '15' },
      { key: 'bottom', label: 'Bottom (mm)', type: 'number', default: '15' },
      { key: 'left', label: 'Left (mm)', type: 'number', default: '15' },
      { key: 'right', label: 'Right (mm)', type: 'number', default: '15' },
      { key: 'shrink', label: 'Keep page size (shrink content to make room)', type: 'check', default: false },
    ],
    run: async (c) => {
      const src = await loadFlat(c.bytes[0]);
      const out = await PDFDocument.create();
      const t = Math.max(0, num(c.v, 'top')) * MM, b = Math.max(0, num(c.v, 'bottom')) * MM, l = Math.max(0, num(c.v, 'left')) * MM, r = Math.max(0, num(c.v, 'right')) * MM;
      const emb = await out.embedPdf(src, src.getPageIndices());
      emb.forEach((e) => {
        if (bool(c.v, 'shrink')) {
          const aw = e.width - l - r, ah = e.height - t - b;
          if (aw <= 10 || ah <= 10) throw new Error('Margins are larger than the page.');
          const s = Math.min(aw / e.width, ah / e.height);
          const p = out.addPage([e.width, e.height]);
          p.drawPage(e, { x: l + (aw - e.width * s) / 2, y: b + (ah - e.height * s) / 2, width: e.width * s, height: e.height * s });
        } else {
          const p = out.addPage([e.width + l + r, e.height + t + b]);
          p.drawPage(e, { x: l, y: b });
        }
      });
      return { blob: await save(out), filename: outName(c.files[0], 'margins'), info: 'Margins added. Links and form fields are not carried over.' };
    },
  },
  'pdf-nup': {
    files: 1,
    fields: [
      { key: 'n', label: 'Pages per sheet', type: 'select', default: '4', options: [['2', '2'], ['4', '4'], ['6', '6'], ['9', '9']] },
      { key: 'size', label: 'Sheet size', type: 'select', default: 'A4', options: sizeOptions },
      { key: 'border', label: 'Draw borders', type: 'check', default: true },
    ],
    run: async (c) => {
      const src = await loadFlat(c.bytes[0]);
      const n = num(c.v, 'n', 4);
      const { cols, rows, landscape } = nupLayout(n);
      const [a, b] = SIZES[str(c.v, 'size')] ?? SIZES.A4;
      const [sw, sh] = landscape ? [b, a] : [a, b];
      const total = src.getPageCount();
      const groups: (number | null)[][] = [];
      for (let i = 0; i < total; i += n) groups.push(Array.from({ length: n }, (_, k) => (i + k < total ? i + k : null)));
      const out = await PDFDocument.create();
      await sheetImpose(out, src, groups, sw, sh, cols, rows, 18, 8, bool(c.v, 'border'));
      return { blob: await save(out), filename: outName(c.files[0], `${n}up`), info: `${total} page(s) on ${groups.length} sheet(s).` };
    },
  },
  'pdf-booklet': {
    files: 1,
    fields: [{ key: 'border', label: 'Draw fold guide', type: 'check', default: false }],
    run: async (c) => {
      const src = await loadFlat(c.bytes[0]);
      const total = src.getPageCount();
      const N = Math.ceil(total / 4) * 4;
      const at = (i: number) => (i < total ? i : null);
      const groups: (number | null)[][] = [];
      for (let k = 0; k < N / 4; k++) {
        groups.push([at(N - 1 - 2 * k), at(2 * k)]);
        groups.push([at(2 * k + 1), at(N - 2 - 2 * k)]);
      }
      const { width: w0, height: h0 } = src.getPage(0).getSize();
      const out = await PDFDocument.create();
      await sheetImpose(out, src, groups, w0 * 2, h0, 2, 1, 0, 0, bool(c.v, 'border'));
      return { blob: await save(out), filename: outName(c.files[0], 'booklet'), info: `${groups.length} sheet side(s). Print double-sided (flip on short edge), then fold in half. ${N - total} blank page(s) added to fill the last sheet.` };
    },
  },
  'pdf-interleave': {
    files: 2,
    fileLabels: ['Front sides (odd pages) PDF', 'Back sides PDF'],
    fields: [{ key: 'reverseBack', label: 'Back-side scan is in reverse order', type: 'check', default: true }],
    run: async (c) => {
      const a = await loadPdf(c.bytes[0]);
      const b = await loadPdf(c.bytes[1]);
      const na = a.getPageCount(), nb = b.getPageCount();
      const out = await PDFDocument.create();
      const pa = await out.copyPages(a, a.getPageIndices());
      const pb = await out.copyPages(b, b.getPageIndices());
      if (bool(c.v, 'reverseBack')) pb.reverse();
      const m = Math.max(na, nb);
      for (let i = 0; i < m; i++) {
        if (i < na) out.addPage(pa[i]);
        if (i < nb) out.addPage(pb[i]);
      }
      return { blob: await save(out), filename: 'interleaved.pdf', info: `${na} front + ${nb} back pages${na !== nb ? ' (counts differ; extra pages were appended at the end)' : ''}.` };
    },
  },
  'pdf-extract-images': {
    files: 1,
    pdfjs: true,
    fields: [{ key: 'min', label: 'Skip images smaller than (px)', type: 'number', default: '16' }],
    run: async (c) => {
      const pdf = await c.openPdfjs(c.bytes[0], c.files[0].name);
      const zip = new JSZip();
      const seen = new Set<string>();
      let count = 0;
      const min = num(c.v, 'min', 16);
      const getObj = (page: import('pdfjs-dist').PDFPageProxy, name: string) =>
        new Promise<Record<string, unknown> | null>((res) => {
          const store = name.startsWith('g_') ? page.commonObjs : page.objs;
          const t = setTimeout(() => res(null), 5000);
          store.get(name, (o: unknown) => {
            clearTimeout(t);
            res(o as Record<string, unknown>);
          });
        });
      for (let p = 1; p <= pdf.numPages; p++) {
        const page = await pdf.getPage(p);
        const ops = await page.getOperatorList();
        for (let i = 0; i < ops.fnArray.length; i++) {
          const fn = ops.fnArray[i];
          if (fn !== pdfjsLib.OPS.paintImageXObject && fn !== pdfjsLib.OPS.paintInlineImageXObject) continue;
          const arg = ops.argsArray[i][0];
          let img: Record<string, unknown> | null;
          if (typeof arg === 'string') {
            if (seen.has(arg)) continue;
            seen.add(arg);
            img = await getObj(page, arg);
          } else img = arg as Record<string, unknown>;
          if (!img) continue;
          const w = img.width as number, h = img.height as number;
          if (!w || !h || w < min || h < min) continue;
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d')!;
          if (img.bitmap) ctx.drawImage(img.bitmap as ImageBitmap, 0, 0);
          else if (img.data) {
            const data = img.data as Uint8Array | Uint8ClampedArray;
            const rgba = new Uint8ClampedArray(w * h * 4);
            const kind = img.kind as number;
            if (kind === 3) rgba.set(data.subarray(0, w * h * 4));
            else if (kind === 2) for (let k = 0, j = 0; k < w * h; k++, j += 3) { rgba[k * 4] = data[j]; rgba[k * 4 + 1] = data[j + 1]; rgba[k * 4 + 2] = data[j + 2]; rgba[k * 4 + 3] = 255; }
            else {
              const rowBytes = Math.ceil(w / 8);
              for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
                const bit = (data[y * rowBytes + (x >> 3)] >> (7 - (x & 7))) & 1;
                const k = (y * w + x) * 4;
                rgba[k] = rgba[k + 1] = rgba[k + 2] = bit ? 255 : 0;
                rgba[k + 3] = 255;
              }
            }
            ctx.putImageData(new ImageData(rgba, w, h), 0, 0);
          } else continue;
          zip.file(`page${p}-image${++count}.png`, await canvasBlob(canvas));
        }
      }
      if (count === 0) throw new Error('No extractable images found (pages that are scans may be a single large image; vector graphics are not images).');
      return { blob: await zip.generateAsync({ type: 'blob' }), filename: `${baseName(c.files[0])}-images.zip`, info: `Extracted ${count} image(s) as PNG.` };
    },
  },
  'pdf-compare': {
    files: 2,
    pdfjs: true,
    fileLabels: ['Original PDF', 'Changed PDF'],
    fields: [{ key: 'ignoreSpace', label: 'Ignore whitespace-only differences', type: 'check', default: true }],
    run: async (c) => {
      const [da, db] = await Promise.all([c.openPdfjs(c.bytes[0], c.files[0].name), c.openPdfjs(c.bytes[1], c.files[1].name)]);
      const norm = (pages: string[][]) => pages.flat().map((l) => (bool(c.v, 'ignoreSpace') ? l.replace(/\s+/g, ' ').trim() : l)).filter((l) => !bool(c.v, 'ignoreSpace') || l).join('\n') + '\n';
      const [ta, tb] = [norm(await extractLines(da)), norm(await extractLines(db))];
      const diff = diffLines(ta, tb);
      const added = diff.filter((d) => d.added).reduce((s, d) => s + (d.count ?? 0), 0);
      const removed = diff.filter((d) => d.removed).reduce((s, d) => s + (d.count ?? 0), 0);
      return { diff, info: added + removed === 0 ? 'The text of the two PDFs is identical.' : `${removed} line(s) removed, ${added} line(s) added.` };
    },
  },
  'pdf-redact': {
    files: 1,
    pdfjs: true,
    fields: [
      { key: 'terms', label: 'Text to redact (one per line)', type: 'textarea', default: '', rows: 4, hint: 'Case-insensitive; every match is blacked out.' },
      { key: 'areas', label: 'Manual areas (optional)', type: 'textarea', default: '', rows: 3, hint: 'One per line: page x% y% w% h% measured from the top-left, e.g. "1 10 5 30 4". Use "all" for every page.' },
      { key: 'dpi', label: 'Quality of redacted pages', type: 'select', default: '150', options: [['110', '110 dpi (smaller)'], ['150', '150 dpi'], ['220', '220 dpi (sharper)']] },
    ],
    run: async (c) => {
      const pdf = await c.openPdfjs(c.bytes[0], c.files[0].name);
      const terms = str(c.v, 'terms').split('\n').map((s) => s.trim().toLowerCase()).filter(Boolean);
      const areas = str(c.v, 'areas').split('\n').map((l) => l.trim()).filter(Boolean).map((l) => {
        const [pg, ...rest] = l.split(/[\s,]+/);
        const nums = rest.map(Number);
        if (nums.length !== 4 || nums.some((n) => !Number.isFinite(n))) throw new Error(`Bad area line: "${l}"`);
        return { page: pg.toLowerCase() === 'all' ? 0 : parseInt(pg, 10), nums };
      });
      if (terms.length === 0 && areas.length === 0) throw new Error('Enter text to redact or a manual area.');
      let keep: PDFDocument | undefined;
      try { keep = await loadPdf(c.bytes[0]); } catch { keep = undefined; }
      let boxes = 0;
      const scale = num(c.v, 'dpi', 150) / 72;
      const { out, rasterized } = await rasterize(
        pdf,
        scale,
        async (pageNo, ctx, viewport, page) => {
          const rects: [number, number, number, number][] = [];
          for (const a of areas) if (a.page === 0 || a.page === pageNo) rects.push([(a.nums[0] / 100) * viewport.width, (a.nums[1] / 100) * viewport.height, (a.nums[2] / 100) * viewport.width, (a.nums[3] / 100) * viewport.height]);
          if (terms.length) {
            const tc = await page.getTextContent();
            for (const raw of tc.items) {
              if (!('str' in raw) || !raw.str) continue;
              const it = raw as { str: string; transform: number[]; width: number; height: number };
              const low = it.str.toLowerCase();
              const [a, b, , , e, f] = it.transform;
              const hyp = Math.hypot(a, b) || 1;
              const h = it.height || hyp;
              for (const term of terms) {
                let at = low.indexOf(term);
                while (at !== -1) {
                  const x0 = (it.width * at) / low.length, x1 = (it.width * (at + term.length)) / low.length;
                  const pts = [[x0, -0.25 * h], [x1, -0.25 * h], [x0, 1.05 * h], [x1, 1.05 * h]].map(([dx, dy]) => {
                    const ux = e + (dx * a) / hyp + (dy * -b) / hyp;
                    const uy = f + (dx * b) / hyp + (dy * a) / hyp;
                    return viewport.convertToViewportPoint(ux, uy);
                  });
                  const xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]);
                  rects.push([Math.min(...xs) - 1, Math.min(...ys) - 1, Math.max(...xs) - Math.min(...xs) + 2, Math.max(...ys) - Math.min(...ys) + 2]);
                  at = low.indexOf(term, at + term.length);
                }
              }
            }
          }
          if (rects.length === 0) return false;
          ctx.fillStyle = '#000';
          for (const [x, y, w, h] of rects) ctx.fillRect(x, y, w, h);
          boxes += rects.length;
          return true;
        },
        keep
      );
      if (boxes === 0) throw new Error('No matches found, so nothing was redacted.');
      return { blob: await save(out), filename: outName(c.files[0], 'redacted'), info: `${boxes} area(s) blacked out on ${rasterized} page(s). Those pages were rasterized to images, so the covered text is permanently gone (and no longer selectable). Other pages are unchanged.` };
    },
  },
  'pdf-flatten-form': {
    files: 1,
    fields: [],
    run: async (c) => {
      const d = await loadPdf(c.bytes[0]);
      const form = d.getForm();
      const n = form.getFields().length;
      if (n === 0) throw new Error('This PDF has no fillable form fields.');
      form.flatten();
      return { blob: await save(d), filename: outName(c.files[0], 'flat'), info: `Flattened ${n} form field(s) into static page content.` };
    },
  },
  'pdf-size-analyzer': {
    files: 1,
    fields: [],
    run: async (c) => {
      const d = await loadPdf(c.bytes[0]);
      const cats: Record<string, { n: number; bytes: number }> = {};
      const imgs: { desc: string; bytes: number }[] = [];
      let nonStream = 0;
      const nm = (o: PDFDict, k: string) => o.get(PDFName.of(k))?.toString();
      for (const [, obj] of d.context.enumerateIndirectObjects()) {
        if (!(obj instanceof PDFRawStream) && !(obj instanceof PDFStream)) { nonStream++; continue; }
        const dict = obj.dict;
        const bytes = obj instanceof PDFRawStream ? obj.contents.length : obj.getContentsSize();
        const sub = nm(dict, 'Subtype'), type = nm(dict, 'Type');
        let cat = 'Page content & other streams';
        if (sub === '/Image') {
          cat = 'Images';
          const w = dict.get(PDFName.of('Width')), h = dict.get(PDFName.of('Height'));
          imgs.push({ desc: `${w instanceof PDFNumber ? w.asNumber() : '?'} x ${h instanceof PDFNumber ? h.asNumber() : '?'} ${nm(dict, 'Filter') ?? (dict.get(PDFName.of('Filter')) instanceof PDFArray ? 'multi-filter' : 'raw')}`, bytes });
        } else if (dict.has(PDFName.of('Length1')) || ['/Type1C', '/CIDFontType0C', '/OpenType'].includes(sub ?? '')) cat = 'Embedded fonts';
        else if (type === '/XObject') cat = 'Form XObjects';
        else if (type === '/ObjStm' || type === '/XRef') cat = 'Structure streams';
        else if (type === '/Metadata') cat = 'Metadata';
        (cats[cat] ??= { n: 0, bytes: 0 }).n++;
        cats[cat].bytes += bytes;
      }
      const total = c.files[0].size;
      const streams = Object.values(cats).reduce((s, x) => s + x.bytes, 0);
      const lines = [`${c.files[0].name} - ${formatBytes(total)} total, ${d.getPageCount()} page(s)`, '(approximate; compressed stream sizes as stored)', ''];
      Object.entries(cats).sort((a, b) => b[1].bytes - a[1].bytes).forEach(([k, x]) => lines.push(`${k.padEnd(32)} ${String(x.n).padStart(4)} object(s)  ${formatBytes(x.bytes).padStart(10)}  ${((x.bytes / total) * 100).toFixed(1)}%`));
      lines.push(`${'Structure / dictionaries / other'.padEnd(32)} ${String(nonStream).padStart(4)} object(s)  ${formatBytes(Math.max(0, total - streams)).padStart(10)}  ${((Math.max(0, total - streams) / total) * 100).toFixed(1)}%`);
      if (imgs.length) {
        lines.push('', 'Largest images:');
        imgs.sort((a, b) => b.bytes - a.bytes).slice(0, 10).forEach((i) => lines.push(`  ${formatBytes(i.bytes).padStart(10)}  ${i.desc}`));
      }
      return { text: lines.join('\n'), textName: 'size-analysis.txt' };
    },
  },
  'pdf-word-counter': {
    files: 1,
    pdfjs: true,
    fields: [],
    run: async (c) => {
      const pdf = await c.openPdfjs(c.bytes[0], c.files[0].name);
      const pages = await extractLines(pdf);
      const texts = pages.map((p) => p.join(' '));
      const all = texts.join(' ');
      const words = (all.match(/\S+/g) ?? []).length;
      if (words === 0) throw new Error('No text found. This PDF may be scanned images (no OCR here).');
      const sentences = (all.match(/[^.!?]+[.!?]+/g) ?? []).length;
      const lines = [
        `Pages: ${pdf.numPages}`,
        `Words: ${words}`,
        `Characters: ${all.length}`,
        `Characters (no spaces): ${all.replace(/\s/g, '').length}`,
        `Sentences (approx.): ${sentences}`,
        `Reading time: ~${Math.max(1, Math.round(words / 230))} min`,
        '',
        'Per page:',
        ...texts.map((t, i) => `  Page ${i + 1}: ${(t.match(/\S+/g) ?? []).length} words`),
      ];
      return { text: lines.join('\n'), textName: 'word-count.txt' };
    },
  },
  'pdf-to-html': {
    files: 1,
    pdfjs: true,
    fields: [],
    run: async (c) => {
      const pdf = await c.openPdfjs(c.bytes[0], c.files[0].name);
      const pages = await extractLines(pdf);
      if (pages.every((p) => p.length === 0)) throw new Error('No text found. This PDF may be scanned images (no OCR here).');
      const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      const body = pages
        .map((lines, i) => {
          const paras: string[] = [];
          let cur: string[] = [];
          lines.forEach((l, k) => {
            if (!l.trim()) return;
            cur.push(esc(l.trim()));
            const next = lines[k + 1];
            if (/[.!?:]$/.test(l.trim()) && (!next || next.length > 0 && l.length < 60)) {
              paras.push(cur.join(' '));
              cur = [];
            }
          });
          if (cur.length) paras.push(cur.join(' '));
          return `<section>\n<h2>Page ${i + 1}</h2>\n${paras.map((p) => `<p>${p}</p>`).join('\n')}\n</section>`;
        })
        .join('\n');
      const html = `<!DOCTYPE html>\n<html lang="en"><head><meta charset="utf-8"><title>${esc(baseName(c.files[0]))}</title><style>body{font-family:system-ui,sans-serif;max-width:46rem;margin:2rem auto;padding:0 1rem;line-height:1.6}</style></head>\n<body>\n${body}\n</body></html>\n`;
      return { text: html, textName: `${baseName(c.files[0])}.html`, textMime: 'text/html;charset=utf-8', info: 'Text-only conversion: paragraphs are guessed from line breaks; layout, images and fonts are not kept.' };
    },
  },
  'pdf-unlock': {
    files: 1,
    pdfjs: true,
    fields: [{ key: 'dpi', label: 'Output quality', type: 'select', default: '150', options: [['110', '110 dpi (smaller)'], ['150', '150 dpi'], ['220', '220 dpi (sharper)']] }],
    run: async (c) => {
      const pdf = await c.openPdfjs(c.bytes[0], c.files[0].name);
      const { out, rasterized } = await rasterize(pdf, num(c.v, 'dpi', 150) / 72);
      return { blob: await save(out), filename: outName(c.files[0], 'unlocked'), info: `Opened with your password and re-rendered ${rasterized} page(s) as images into a new, unprotected PDF. Text is no longer selectable/searchable and the file may be larger.` };
    },
  },
};
