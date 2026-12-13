import { PDFDocument, PDFFont, PDFPage, degrees, rgb, StandardFonts, type PDFEmbeddedPage } from 'pdf-lib';
import type { PDFDocumentProxy } from 'pdfjs-dist';

export type Values = Record<string, string | boolean>;
export const str = (v: Values, k: string) => String(v[k] ?? '');
export const num = (v: Values, k: string, d = 0) => {
  const n = parseFloat(String(v[k] ?? ''));
  return Number.isFinite(n) ? n : d;
};
export const bool = (v: Values, k: string) => v[k] === true;

export const MM = 72 / 25.4;
export const SIZES: Record<string, [number, number]> = {
  A3: [841.89, 1190.55],
  A4: [595.28, 841.89],
  A5: [419.53, 595.28],
  Letter: [612, 792],
  Legal: [612, 1008],
  Tabloid: [792, 1224],
};

export function loadPdf(bytes: Uint8Array) {
  return PDFDocument.load(bytes, { updateMetadata: false });
}

/** Load a PDF and bake any page /Rotate into the content, so embedding the pages keeps their visual orientation. */
export async function loadFlat(bytes: Uint8Array): Promise<PDFDocument> {
  const src = await loadPdf(bytes);
  if (src.getPages().every((p) => p.getRotation().angle % 360 === 0)) return src;
  const out = await PDFDocument.create();
  const emb = await out.embedPdf(src, src.getPageIndices());
  emb.forEach((e, i) => {
    const rot = (((src.getPage(i).getRotation().angle % 360) + 360) % 360) as number;
    const { width: w, height: h } = e;
    if (rot === 90) out.addPage([h, w]).drawPage(e, { x: 0, y: w, rotate: degrees(-90) });
    else if (rot === 180) out.addPage([w, h]).drawPage(e, { x: w, y: h, rotate: degrees(180) });
    else if (rot === 270) out.addPage([h, w]).drawPage(e, { x: h, y: 0, rotate: degrees(90) });
    else out.addPage([w, h]).drawPage(e);
  });
  return out;
}

export async function save(doc: PDFDocument): Promise<Blob> {
  const out = await doc.save();
  return new Blob([new Uint8Array(out)], { type: 'application/pdf' });
}

/** Parse "3,1,5-7" keeping the order given (repeats allowed, ranges may descend). 1-based, clamped. */
export function parseSequence(input: string, max: number): number[] {
  const out: number[] = [];
  for (const part of input.split(/[,\s]+/).filter(Boolean)) {
    const m = part.match(/^(\d*)-(\d*)$/);
    if (m) {
      const a = m[1] === '' ? 1 : parseInt(m[1], 10);
      const b = m[2] === '' ? max : parseInt(m[2], 10);
      if (a < 1 || b < 1 || a > max) continue;
      const hi = Math.min(b, max);
      if (a <= hi) for (let i = a; i <= hi; i++) out.push(i);
      else for (let i = Math.min(a, max); i >= Math.max(hi, 1); i--) out.push(i);
    } else {
      const n = parseInt(part, 10);
      if (n >= 1 && n <= max) out.push(n);
    }
  }
  return out;
}

export async function subsetDoc(src: PDFDocument, indices: number[]): Promise<PDFDocument> {
  const out = await PDFDocument.create();
  const pages = await out.copyPages(src, indices);
  pages.forEach((p) => out.addPage(p));
  return out;
}

export function formatDate(d: Date, fmt: string): string {
  const p = (n: number) => String(n).padStart(2, '0');
  if (fmt === 'long') return d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  if (fmt === 'dmy') return `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()}`;
  if (fmt === 'mdy') return `${p(d.getMonth() + 1)}/${p(d.getDate())}/${d.getFullYear()}`;
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/** Replace characters the standard (WinAnsi) fonts cannot encode. */
export function makeSafe(font: PDFFont) {
  const set = new Set(font.getCharacterSet());
  return (s: string) =>
    Array.from(s.replace(/\t/g, '    ').replace(/[\r\n]/g, ' '))
      .map((c) => (set.has(c.codePointAt(0)!) ? c : c === ' ' ? ' ' : '?'))
      .join('');
}

export type Pos = 'tl' | 'tc' | 'tr' | 'bl' | 'bc' | 'br';
export function drawAt(page: PDFPage, text: string, font: PDFFont, size0: number, pos: Pos, margin: number, color = rgb(0.1, 0.1, 0.1)) {
  const size = Math.min(200, Math.max(1, size0));
  const { width, height } = page.getSize();
  const w = font.widthOfTextAtSize(text, size);
  const x = pos[1] === 'l' ? margin : pos[1] === 'c' ? (width - w) / 2 : width - margin - w;
  const y = pos[0] === 't' ? height - margin - size : margin;
  page.drawText(text, { x, y, size, font, color });
}

export async function stdFont(doc: PDFDocument, name: string): Promise<PDFFont> {
  const map: Record<string, StandardFonts> = {
    Helvetica: StandardFonts.Helvetica,
    Times: StandardFonts.TimesRoman,
    Courier: StandardFonts.Courier,
  };
  return doc.embedFont(map[name] ?? StandardFonts.Helvetica);
}

export function wrapText(text: string, font: PDFFont, size: number, maxW: number): string[] {
  const lines: string[] = [];
  const words = text.split(/\s+/).filter(Boolean);
  let cur = '';
  const push = () => {
    if (cur) lines.push(cur);
    cur = '';
  };
  for (const word of words) {
    let w = word;
    while (w.length > 1 && font.widthOfTextAtSize(w, size) > maxW) {
      // hard-break a word that is wider than the line
      let n = w.length - 1;
      while (n > 1 && font.widthOfTextAtSize(w.slice(0, n), size) > maxW) n--;
      push();
      lines.push(w.slice(0, n));
      w = w.slice(n);
    }
    const t = cur ? `${cur} ${w}` : w;
    if (font.widthOfTextAtSize(t, size) <= maxW) cur = t;
    else {
      push();
      cur = w;
    }
  }
  push();
  return lines;
}

/** Simple top-to-bottom text layout across pages. */
export class Writer {
  page!: PDFPage;
  y = 0;
  doc: PDFDocument;
  W: number;
  H: number;
  margin: number;
  constructor(doc: PDFDocument, W: number, H: number, margin: number) {
    this.doc = doc;
    this.W = W;
    this.H = H;
    this.margin = Math.max(0, Math.min(margin, Math.min(W, H) / 2 - 20));
    this.newPage();
  }
  newPage() {
    this.page = this.doc.addPage([this.W, this.H]);
    this.y = this.H - this.margin;
  }
  gap(h: number) {
    this.y -= h;
  }
  /** Writes a paragraph; blank text just advances. */
  para(text: string, font: PDFFont, size: number, opts: { indent?: number; color?: ReturnType<typeof rgb>; leading?: number; keepLines?: boolean } = {}) {
    const indent = opts.indent ?? 0;
    const leading = opts.leading ?? size * 1.35;
    const safe = makeSafe(font)(text);
    const lines = opts.keepLines ? [safe] : wrapText(safe, font, size, this.W - 2 * this.margin - indent);
    if (lines.length === 0) this.gap(leading);
    for (const ln of lines) {
      if (this.y - size < this.margin) this.newPage();
      this.page.drawText(ln, { x: this.margin + indent, y: this.y - size, size, font, color: opts.color ?? rgb(0.1, 0.1, 0.1) });
      this.y -= leading;
    }
  }
}

export type Embedded = PDFEmbeddedPage;

/** Extract text lines per page with pdfjs. */
export async function extractLines(doc: PDFDocumentProxy): Promise<string[][]> {
  const result: string[][] = [];
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i);
    const tc = await page.getTextContent();
    const lines: string[] = [];
    let cur = '';
    let lastY: number | null = null;
    let lastEnd = 0;
    for (const raw of tc.items) {
      if (!('str' in raw)) continue;
      const it = raw as { str: string; transform: number[]; width: number; height: number; hasEOL: boolean };
      const y = it.transform[5];
      const x = it.transform[4];
      const h = it.height || 10;
      if (lastY !== null && Math.abs(y - lastY) > h * 0.5) {
        lines.push(cur);
        cur = '';
      } else if (cur && x - lastEnd > h * 0.15 && !cur.endsWith(' ') && !it.str.startsWith(' ')) cur += ' ';
      cur += it.str;
      lastY = y;
      lastEnd = x + it.width;
      if (it.hasEOL) {
        lines.push(cur);
        cur = '';
        lastY = null;
      }
    }
    if (cur) lines.push(cur);
    result.push(lines.map((l) => l.trimEnd()));
  }
  return result;
}

export async function renderPageToCanvas(doc: PDFDocumentProxy, pageNo: number, scale: number) {
  const page = await doc.getPage(pageNo);
  const viewport = page.getViewport({ scale });
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(viewport.width);
  canvas.height = Math.ceil(viewport.height);
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  await page.render({ canvasContext: ctx, viewport, canvas }).promise;
  return { canvas, ctx, viewport, page };
}

export function canvasBlob(canvas: HTMLCanvasElement, type = 'image/png', q?: number): Promise<Blob> {
  return new Promise((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error('Canvas export failed'))), type, q));
}
