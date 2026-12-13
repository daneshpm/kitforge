/** Unbiased random integer in [0, max) using Web Crypto rejection sampling. */
export function randInt(max: number): number {
  if (!Number.isInteger(max) || max <= 0) throw new Error('max must be a positive integer');
  if (max === 1) return 0;
  const buf = new Uint32Array(1);
  const lim = Math.floor(4294967296 / max) * max;
  let x: number;
  do { crypto.getRandomValues(buf); x = buf[0]; } while (x >= lim);
  return x % max;
}
export function pick<T>(arr: readonly T[]): T { return arr[randInt(arr.length)]; }
export function shuffle<T>(arr: readonly T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = randInt(i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
export function randomString(len: number, charset: string): string {
  const cs = Array.from(new Set(Array.from(charset)));
  if (cs.length === 0) throw new Error('Character set is empty');
  let o = '';
  for (let i = 0; i < len; i++) o += cs[randInt(cs.length)];
  return o;
}
export const toHex = (b: Uint8Array) => Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
export function toBase64(b: Uint8Array): string {
  let s = '';
  for (const x of b) s += String.fromCharCode(x);
  return btoa(s);
}
export function fromBase64(s: string): Uint8Array {
  const bin = atob(s);
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}
