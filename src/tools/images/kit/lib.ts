import { canvasToBlob } from '../../../utils/imageUtils';

export const IMG_EXTS = ['.png', '.jpg', '.jpeg', '.webp', '.gif', '.bmp', '.avif', '.svg', '.ico'];
export const IMG_MIMES = ['image/*'];

export function makeCanvas(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return c;
}

export function ctx2d(c: HTMLCanvasElement): CanvasRenderingContext2D {
  const x = c.getContext('2d', { willReadFrequently: true });
  if (!x) throw new Error('Canvas is not available in this browser.');
  return x;
}

export function imgSize(img: HTMLImageElement): { w: number; h: number } {
  return { w: img.naturalWidth || img.width || 300, h: img.naturalHeight || img.height || 150 };
}

/** High-quality resample using repeated halving. */
export function scaleTo(src: CanvasImageSource, sw: number, sh: number, w: number, h: number): HTMLCanvasElement {
  let cur: CanvasImageSource = src;
  let cw = sw;
  let ch = sh;
  w = Math.max(1, Math.round(w));
  h = Math.max(1, Math.round(h));
  while (cw / 2 >= w && ch / 2 >= h) {
    const nw = Math.max(1, Math.floor(cw / 2));
    const nh = Math.max(1, Math.floor(ch / 2));
    const t = makeCanvas(nw, nh);
    const x = ctx2d(t);
    x.imageSmoothingQuality = 'high';
    x.drawImage(cur, 0, 0, nw, nh);
    cur = t;
    cw = nw;
    ch = nh;
  }
  const out = makeCanvas(w, h);
  const x = ctx2d(out);
  x.imageSmoothingQuality = 'high';
  x.drawImage(cur, 0, 0, w, h);
  return out;
}

export function imageToCanvas(img: HTMLImageElement, maxSide = 0): HTMLCanvasElement {
  const { w, h } = imgSize(img);
  if (maxSide > 0 && Math.max(w, h) > maxSide) {
    const k = maxSide / Math.max(w, h);
    return scaleTo(img, w, h, w * k, h * k);
  }
  const c = makeCanvas(w, h);
  ctx2d(c).drawImage(img, 0, 0, w, h);
  return c;
}

export function roundRectPath(x: CanvasRenderingContext2D, px: number, py: number, w: number, h: number, r: number) {
  const rr = Math.max(0, Math.min(r, w / 2, h / 2));
  x.beginPath();
  x.moveTo(px + rr, py);
  x.arcTo(px + w, py, px + w, py + h, rr);
  x.arcTo(px + w, py + h, px, py + h, rr);
  x.arcTo(px, py + h, px, py, rr);
  x.arcTo(px, py, px + w, py, rr);
  x.closePath();
}

export type OutFmt = 'png' | 'jpg' | 'webp';
export const FMT_MIME: Record<OutFmt, string> = { png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp' };

export async function exportCanvas(c: HTMLCanvasElement, fmt: OutFmt, quality = 0.92, flatten = '#ffffff'): Promise<Blob> {
  let src = c;
  if (fmt === 'jpg') {
    src = makeCanvas(c.width, c.height);
    const x = ctx2d(src);
    x.fillStyle = flatten;
    x.fillRect(0, 0, c.width, c.height);
    x.drawImage(c, 0, 0);
  }
  const b = await canvasToBlob(src, FMT_MIME[fmt], quality);
  if (b.type !== FMT_MIME[fmt]) throw new Error(`This browser cannot encode ${fmt.toUpperCase()}.`);
  return b;
}

export function baseName(name: string): string {
  const i = name.lastIndexOf('.');
  return (i > 0 ? name.slice(0, i) : name) || 'image';
}

export function hexToRgb(hex: string): [number, number, number] {
  let h = hex.replace('#', '');
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  const n = parseInt(h, 16) || 0;
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
export const rgbToHex = (r: number, g: number, b: number) =>
  '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');

/* ---------- median cut ---------- */
export interface Swatch { rgb: [number, number, number]; count: number }

export function medianCut(pixels: Uint8ClampedArray | Uint8Array, n: number, step = 1): Swatch[] {
  const pts: number[] = [];
  for (let i = 0; i < pixels.length; i += 4 * step) {
    if (pixels[i + 3] < 128) continue;
    pts.push(pixels[i], pixels[i + 1], pixels[i + 2]);
  }
  const count = pts.length / 3;
  if (count === 0) return [];
  const idx = new Uint32Array(count);
  for (let i = 0; i < count; i++) idx[i] = i;
  type Box = { lo: number; hi: number };
  const boxes: Box[] = [{ lo: 0, hi: count }];
  const range = (b: Box) => {
    const mn = [255, 255, 255];
    const mx = [0, 0, 0];
    for (let i = b.lo; i < b.hi; i++) {
      const p = idx[i] * 3;
      for (let c = 0; c < 3; c++) {
        const v = pts[p + c];
        if (v < mn[c]) mn[c] = v;
        if (v > mx[c]) mx[c] = v;
      }
    }
    let ch = 0;
    let best = -1;
    for (let c = 0; c < 3; c++) if (mx[c] - mn[c] > best) { best = mx[c] - mn[c]; ch = c; }
    return { ch, r: best };
  };
  while (boxes.length < n) {
    let bi = -1;
    let bs = 0;
    let bch = 0;
    for (let i = 0; i < boxes.length; i++) {
      const b = boxes[i];
      if (b.hi - b.lo < 2) continue;
      const { ch, r } = range(b);
      const score = r * Math.sqrt(b.hi - b.lo);
      if (r > 0 && score > bs) { bs = score; bi = i; bch = ch; }
    }
    if (bi < 0) break;
    const b = boxes[bi];
    const sub = Array.from(idx.subarray(b.lo, b.hi)).sort((a, c) => pts[a * 3 + bch] - pts[c * 3 + bch]);
    idx.set(sub, b.lo);
    const mid = b.lo + (b.hi - b.lo) / 2 | 0;
    boxes.splice(bi, 1, { lo: b.lo, hi: mid }, { lo: mid, hi: b.hi });
  }
  return boxes
    .map((b) => {
      let r = 0, g = 0, bl = 0;
      for (let i = b.lo; i < b.hi; i++) {
        const p = idx[i] * 3;
        r += pts[p]; g += pts[p + 1]; bl += pts[p + 2];
      }
      const k = b.hi - b.lo;
      return { rgb: [Math.round(r / k), Math.round(g / k), Math.round(bl / k)] as [number, number, number], count: k };
    })
    .sort((a, b) => b.count - a.count);
}

/* ---------- GIF encoder ---------- */
function lzw(indices: Uint8Array, minCode: number): number[] {
  const out: number[] = [];
  const clear = 1 << minCode;
  const eoi = clear + 1;
  let codeSize = minCode + 1;
  let next = eoi + 1;
  let dict = new Map<number, number>();
  let cur = 0;
  let bits = 0;
  const emit = (code: number) => {
    cur |= code << bits;
    bits += codeSize;
    while (bits >= 8) { out.push(cur & 255); cur >>>= 8; bits -= 8; }
  };
  emit(clear);
  let prefix = indices[0];
  for (let i = 1; i < indices.length; i++) {
    const k = indices[i];
    const key = prefix * 256 + k;
    const v = dict.get(key);
    if (v !== undefined) { prefix = v; continue; }
    emit(prefix);
    if (next === 4096) {
      emit(clear);
      dict = new Map();
      next = eoi + 1;
      codeSize = minCode + 1;
    } else {
      if (next >= 1 << codeSize) codeSize++;
      dict.set(key, next++);
    }
    prefix = k;
  }
  emit(prefix);
  emit(eoi);
  if (bits > 0) out.push(cur & 255);
  return out;
}

export interface GifFrame { data: Uint8ClampedArray; delayMs?: number }

export function encodeGif(frames: GifFrame[], w: number, h: number, opts: { delayMs: number; loop: number }): Blob {
  // global palette from a sample of all frames
  const sampleParts: number[] = [];
  const perFrame = Math.max(1, Math.floor(40000 / frames.length));
  for (const f of frames) {
    const step = Math.max(1, Math.floor(f.data.length / 4 / perFrame));
    for (let i = 0; i < f.data.length; i += 4 * step) sampleParts.push(f.data[i], f.data[i + 1], f.data[i + 2], 255);
  }
  const palette = medianCut(new Uint8Array(sampleParts), 256).map((s) => s.rgb);
  while (palette.length < 2) palette.push([0, 0, 0]);
  let pbits = 1;
  while (1 << pbits < palette.length) pbits++;
  const psize = 1 << pbits;
  const cache = new Int16Array(32768).fill(-1);
  const nearest = (r: number, g: number, b: number) => {
    const key = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
    const c = cache[key];
    if (c >= 0) return c;
    let best = 0;
    let bd = Infinity;
    for (let i = 0; i < palette.length; i++) {
      const p = palette[i];
      const d = (p[0] - r) ** 2 + (p[1] - g) ** 2 + (p[2] - b) ** 2;
      if (d < bd) { bd = d; best = i; }
    }
    cache[key] = best;
    return best;
  };
  const bytes: number[] = [];
  const w16 = (v: number) => bytes.push(v & 255, (v >> 8) & 255);
  for (const ch of 'GIF89a') bytes.push(ch.charCodeAt(0));
  w16(w); w16(h);
  bytes.push(0x80 | ((pbits - 1) << 4) | (pbits - 1), 0, 0);
  for (let i = 0; i < psize; i++) {
    const p = palette[i] ?? [0, 0, 0];
    bytes.push(p[0], p[1], p[2]);
  }
  if (frames.length > 1) {
    bytes.push(0x21, 0xff, 11);
    for (const ch of 'NETSCAPE2.0') bytes.push(ch.charCodeAt(0));
    bytes.push(3, 1);
    w16(opts.loop);
    bytes.push(0);
  }
  const minCode = Math.max(2, pbits);
  for (const f of frames) {
    bytes.push(0x21, 0xf9, 4, 0x04);
    w16(Math.max(1, Math.round((f.delayMs ?? opts.delayMs) / 10)));
    bytes.push(0, 0);
    bytes.push(0x2c);
    w16(0); w16(0); w16(w); w16(h);
    bytes.push(0);
    const idx = new Uint8Array(w * h);
    for (let i = 0, p = 0; i < idx.length; i++, p += 4) idx[i] = nearest(f.data[p], f.data[p + 1], f.data[p + 2]);
    bytes.push(minCode);
    const lz = lzw(idx, minCode);
    for (let i = 0; i < lz.length; i += 255) {
      const n = Math.min(255, lz.length - i);
      bytes.push(n);
      for (let j = 0; j < n; j++) bytes.push(lz[i + j]);
    }
    bytes.push(0);
  }
  bytes.push(0x3b);
  return new Blob([new Uint8Array(bytes)], { type: 'image/gif' });
}

/* ---------- ICO ---------- */
export async function encodeIco(pngs: { size: number; blob: Blob }[]): Promise<Blob> {
  const bufs = await Promise.all(pngs.map((p) => p.blob.arrayBuffer()));
  const head = new ArrayBuffer(6 + 16 * pngs.length);
  const v = new DataView(head);
  v.setUint16(2, 1, true);
  v.setUint16(4, pngs.length, true);
  let off = head.byteLength;
  pngs.forEach((p, i) => {
    const o = 6 + i * 16;
    v.setUint8(o, p.size >= 256 ? 0 : p.size);
    v.setUint8(o + 1, p.size >= 256 ? 0 : p.size);
    v.setUint16(o + 4, 1, true);
    v.setUint16(o + 6, 32, true);
    v.setUint32(o + 8, bufs[i].byteLength, true);
    v.setUint32(o + 12, off, true);
    off += bufs[i].byteLength;
  });
  return new Blob([head, ...bufs], { type: 'image/x-icon' });
}

/* ---------- pixel filters ---------- */
export type FilterId =
  | 'grayscale' | 'sepia' | 'invert' | 'duotone' | 'posterize' | 'threshold' | 'emboss' | 'edge'
  | 'vignette' | 'grain' | 'blur' | 'sharpen' | 'gamma' | 'hue' | 'solarize';

export interface FilterParams { amount: number; c1: string; c2: string; levels: number; level: number }

export function boxBlur(d: ImageData, radius: number): void {
  const r = Math.round(radius);
  if (r < 1) return;
  const { width: w, height: h, data } = d;
  const tmp = new Uint8ClampedArray(data.length);
  const pass = (src: Uint8ClampedArray, dst: Uint8ClampedArray, horiz: boolean) => {
    const len = horiz ? w : h;
    const lines = horiz ? h : w;
    for (let l = 0; l < lines; l++) {
      for (let c = 0; c < 4; c++) {
        let sum = 0;
        const at = (i: number) => {
          const ci = Math.min(len - 1, Math.max(0, i));
          return src[(horiz ? l * w + ci : ci * w + l) * 4 + c];
        };
        for (let i = -r; i <= r; i++) sum += at(i);
        for (let i = 0; i < len; i++) {
          dst[(horiz ? l * w + i : i * w + l) * 4 + c] = sum / (2 * r + 1);
          sum += at(i + r + 1) - at(i - r);
        }
      }
    }
  };
  for (let k = 0; k < 2; k++) {
    pass(data, tmp, true);
    pass(tmp, data, false);
  }
}

function convolve(d: ImageData, k: number[], bias = 0): Uint8ClampedArray {
  const { width: w, height: h, data } = d;
  const out = new Uint8ClampedArray(data.length);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let r = 0, g = 0, b = 0;
      for (let ky = -1; ky <= 1; ky++) {
        for (let kx = -1; kx <= 1; kx++) {
          const xx = Math.min(w - 1, Math.max(0, x + kx));
          const yy = Math.min(h - 1, Math.max(0, y + ky));
          const p = (yy * w + xx) * 4;
          const kv = k[(ky + 1) * 3 + kx + 1];
          r += data[p] * kv; g += data[p + 1] * kv; b += data[p + 2] * kv;
        }
      }
      const o = (y * w + x) * 4;
      out[o] = r + bias; out[o + 1] = g + bias; out[o + 2] = b + bias; out[o + 3] = data[o + 3];
    }
  }
  return out;
}

function rgb2hsl(r: number, g: number, b: number): [number, number, number] {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
  const l = (mx + mn) / 2;
  let h = 0, s = 0;
  if (mx !== mn) {
    const d = mx - mn;
    s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
    if (mx === r) h = (g - b) / d + (g < b ? 6 : 0);
    else if (mx === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h /= 6;
  }
  return [h, s, l];
}
function hsl2rgb(h: number, s: number, l: number): [number, number, number] {
  if (s === 0) return [l * 255, l * 255, l * 255];
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const f = (t: number) => {
    t = ((t % 1) + 1) % 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };
  return [f(h + 1 / 3) * 255, f(h) * 255, f(h - 1 / 3) * 255];
}

/** Returns new ImageData with the filter applied (amount 0..100 controls strength). */
export function applyFilter(src: ImageData, id: FilterId, p: FilterParams): ImageData {
  const { width: w, height: h } = src;
  const a = p.amount / 100;
  const out = new ImageData(new Uint8ClampedArray(src.data), w, h);
  const o = out.data;
  const s = src.data;
  const mix = (i: number, r: number, g: number, b: number) => {
    o[i] = s[i] + (r - s[i]) * a;
    o[i + 1] = s[i + 1] + (g - s[i + 1]) * a;
    o[i + 2] = s[i + 2] + (b - s[i + 2]) * a;
  };
  const c1 = hexToRgb(p.c1);
  const c2 = hexToRgb(p.c2);
  switch (id) {
    case 'grayscale': case 'sepia': case 'invert': case 'duotone': case 'posterize': case 'threshold': case 'solarize': case 'gamma': case 'hue':
      for (let i = 0; i < s.length; i += 4) {
        const r = s[i], g = s[i + 1], b = s[i + 2];
        const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
        if (id === 'grayscale') mix(i, lum, lum, lum);
        else if (id === 'sepia') mix(i, 0.393 * r + 0.769 * g + 0.189 * b, 0.349 * r + 0.686 * g + 0.168 * b, 0.272 * r + 0.534 * g + 0.131 * b);
        else if (id === 'invert') mix(i, 255 - r, 255 - g, 255 - b);
        else if (id === 'duotone') { const t = lum / 255; mix(i, c1[0] + (c2[0] - c1[0]) * t, c1[1] + (c2[1] - c1[1]) * t, c1[2] + (c2[2] - c1[2]) * t); }
        else if (id === 'posterize') { const n = Math.max(2, p.levels) - 1; const q = (v: number) => Math.round((v / 255) * n) * (255 / n); mix(i, q(r), q(g), q(b)); }
        else if (id === 'threshold') { const v = lum >= p.level ? 255 : 0; mix(i, v, v, v); }
        else if (id === 'solarize') { const t = p.level; mix(i, r < t ? r : 255 - r, g < t ? g : 255 - g, b < t ? b : 255 - b); }
        else if (id === 'gamma') { const gm = 0.2 + (p.level / 255) * 3.8; const q = (v: number) => 255 * Math.pow(v / 255, 1 / gm); mix(i, q(r), q(g), q(b)); }
        else { const [hh, ss, ll] = rgb2hsl(r, g, b); const [nr, ng, nb] = hsl2rgb(hh + (p.level / 255) * (a > 0 ? 1 : 0), ss, ll); o[i] = nr; o[i + 1] = ng; o[i + 2] = nb; }
      }
      break;
    case 'emboss': case 'edge': case 'sharpen': {
      const k = id === 'emboss' ? [-2, -1, 0, -1, 1, 1, 0, 1, 2] : id === 'edge' ? [-1, -1, -1, -1, 8, -1, -1, -1, -1] : [0, -1, 0, -1, 5, -1, 0, -1, 0];
      const c = convolve(src, k, id === 'emboss' ? 128 : 0);
      for (let i = 0; i < s.length; i += 4) {
        if (id === 'emboss') { const g = 0.3 * c[i] + 0.59 * c[i + 1] + 0.11 * c[i + 2]; mix(i, g, g, g); }
        else mix(i, c[i], c[i + 1], c[i + 2]);
      }
      break;
    }
    case 'vignette': {
      const cx = w / 2, cy = h / 2, md = Math.hypot(cx, cy);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const d = Math.hypot(x - cx, y - cy) / md;
        const f = 1 - a * Math.pow(Math.max(0, d - 0.3) / 0.7, 1.6) * 0.9;
        const i = (y * w + x) * 4;
        o[i] = s[i] * f; o[i + 1] = s[i + 1] * f; o[i + 2] = s[i + 2] * f;
      }
      break;
    }
    case 'grain':
      for (let i = 0; i < s.length; i += 4) {
        const n = (Math.random() - 0.5) * 120 * a;
        o[i] = s[i] + n; o[i + 1] = s[i + 1] + n; o[i + 2] = s[i + 2] + n;
      }
      break;
    case 'blur':
      boxBlur(out, (a * Math.min(w, h)) / 40);
      break;
  }
  return out;
}

export const FILTER_LIST: { id: FilterId; label: string }[] = [
  { id: 'grayscale', label: 'Grayscale' }, { id: 'sepia', label: 'Sepia' }, { id: 'invert', label: 'Invert' },
  { id: 'duotone', label: 'Duotone' }, { id: 'posterize', label: 'Posterize' }, { id: 'threshold', label: 'Black & white (threshold)' },
  { id: 'emboss', label: 'Emboss' }, { id: 'edge', label: 'Edge detect' }, { id: 'vignette', label: 'Vignette' },
  { id: 'grain', label: 'Film grain' }, { id: 'blur', label: 'Blur' }, { id: 'sharpen', label: 'Sharpen' },
  { id: 'gamma', label: 'Gamma' }, { id: 'hue', label: 'Hue shift' }, { id: 'solarize', label: 'Solarize' },
];

/* ---------- misc ---------- */
export function gcd(a: number, b: number): number { return b ? gcd(b, a % b) : a; }
export function uniqueName(name: string, used: Set<string>): string {
  let n = name;
  let i = 1;
  const dot = name.lastIndexOf('.');
  const stem = dot > 0 ? name.slice(0, dot) : name;
  const ext = dot > 0 ? name.slice(dot) : '';
  while (used.has(n)) n = `${stem}-${i++}${ext}`;
  used.add(n);
  return n;
}
