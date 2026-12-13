export type RGB = { r: number; g: number; b: number };

export function hslToRgb(h: number, s: number, l: number): RGB {
  s /= 100;
  l /= 100;
  const k = (n: number) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return { r: Math.round(f(0) * 255), g: Math.round(f(8) * 255), b: Math.round(f(4) * 255) };
}

// Accepts #rgb, #rrggbb (with or without #), rgb(r, g, b) and hsl(h, s%, l%)
export function parseColor(input: string): RGB | null {
  const v = input.trim();
  const fn = /^(rgb|hsl)a?\(\s*([-\d.]+)(?:deg)?[\s,]+([-\d.]+)%?[\s,]+([-\d.]+)%?\s*(?:[,/]\s*[\d.]+%?\s*)?\)$/i.exec(v);
  if (fn) {
    const [a, b, c] = [Number(fn[2]), Number(fn[3]), Number(fn[4])];
    if ([a, b, c].some((n) => !Number.isFinite(n))) return null;
    if (fn[1].toLowerCase() === 'rgb') {
      if ([a, b, c].some((n) => n < 0 || n > 255)) return null;
      return { r: Math.round(a), g: Math.round(b), b: Math.round(c) };
    }
    if (b < 0 || b > 100 || c < 0 || c > 100) return null;
    return hslToRgb(((a % 360) + 360) % 360, b, c);
  }
  const clean = v.replace(/^#/, '');
  const full = clean.length === 3 ? clean.split('').map((ch) => ch + ch).join('') : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return null;
  const num = parseInt(full, 16);
  return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
}

export const toHex = (c: RGB) => `#${[c.r, c.g, c.b].map((n) => n.toString(16).padStart(2, '0')).join('')}`;

export function rgbToHsl(r: number, g: number, b: number): { h: number; s: number; l: number } {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
    }
    h /= 6;
  }
  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
}

export function rgbToCmyk(r: number, g: number, b: number) {
  const rp = r / 255;
  const gp = g / 255;
  const bp = b / 255;
  const k = 1 - Math.max(rp, gp, bp);
  if (k === 1) return { c: 0, m: 0, y: 0, k: 100 };
  return {
    c: Math.round(((1 - rp - k) / (1 - k)) * 100),
    m: Math.round(((1 - gp - k) / (1 - k)) * 100),
    y: Math.round(((1 - bp - k) / (1 - k)) * 100),
    k: Math.round(k * 100),
  };
}
