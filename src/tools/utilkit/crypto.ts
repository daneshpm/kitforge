import { fromBase64, toBase64 } from './rand';

const B32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
export function base32Decode(s: string): Uint8Array {
  const t = s.replace(/[\s=-]/g, '').toUpperCase();
  if (!t) throw new Error('Secret is empty');
  let bits = 0, val = 0;
  const out: number[] = [];
  for (const ch of t) {
    const i = B32.indexOf(ch);
    if (i < 0) throw new Error(`Invalid Base32 character "${ch}"`);
    val = (val << 5) | i; bits += 5;
    if (bits >= 8) { out.push((val >>> (bits - 8)) & 255); bits -= 8; }
  }
  return new Uint8Array(out);
}
export function base32Encode(b: Uint8Array): string {
  let bits = 0, val = 0, o = '';
  for (const x of b) { val = (val << 8) | x; bits += 8; while (bits >= 5) { o += B32[(val >>> (bits - 5)) & 31]; bits -= 5; } }
  if (bits > 0) o += B32[(val << (5 - bits)) & 31];
  return o;
}

export type TotpAlgo = 'SHA-1' | 'SHA-256' | 'SHA-512';
export async function hotp(key: Uint8Array, counter: number, digits: number, algo: TotpAlgo): Promise<string> {
  const msg = new ArrayBuffer(8);
  const dv = new DataView(msg);
  dv.setUint32(0, Math.floor(counter / 4294967296));
  dv.setUint32(4, counter >>> 0);
  const k = await crypto.subtle.importKey('raw', key as BufferSource, { name: 'HMAC', hash: algo }, false, ['sign']);
  const h = new Uint8Array(await crypto.subtle.sign('HMAC', k, msg));
  const off = h[h.length - 1] & 15;
  const bin = ((h[off] & 0x7f) << 24) | (h[off + 1] << 16) | (h[off + 2] << 8) | h[off + 3];
  return String(bin % 10 ** digits).padStart(digits, '0');
}
export const totp = (key: Uint8Array, unixSec: number, digits = 6, period = 30, algo: TotpAlgo = 'SHA-1') =>
  hotp(key, Math.floor(unixSec / period), digits, algo);

// ---- AES-256-GCM container: "KFG1" | salt16 | iv12 | ciphertext ----
const MAGIC = new Uint8Array([0x4b, 0x46, 0x47, 0x31]);
const ITER = 250000;
async function deriveKey(pass: string, salt: Uint8Array, usage: KeyUsage[]) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: salt as BufferSource, iterations: ITER, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, usage);
}
export async function encryptBytes(data: Uint8Array, pass: string): Promise<Uint8Array> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(pass, salt, ['encrypt']);
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, data as BufferSource));
  const out = new Uint8Array(MAGIC.length + 28 + ct.length);
  out.set(MAGIC, 0); out.set(salt, 4); out.set(iv, 20); out.set(ct, 32);
  return out;
}
export async function decryptBytes(blob: Uint8Array, pass: string): Promise<Uint8Array> {
  if (blob.length < 48 || MAGIC.some((m, i) => blob[i] !== m)) throw new Error('This is not a KitForge encrypted payload.');
  const key = await deriveKey(pass, blob.slice(4, 20), ['decrypt']);
  try {
    return new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: blob.slice(20, 32) }, key, blob.slice(32)));
  } catch {
    throw new Error('Wrong password or the data was modified.');
  }
}
export const encryptText = async (t: string, p: string) => toBase64(await encryptBytes(new TextEncoder().encode(t), p));
export const decryptText = async (b64: string, p: string) => {
  let bytes: Uint8Array;
  try { bytes = fromBase64(b64.replace(/\s+/g, '')); } catch { throw new Error('Input is not valid Base64.'); }
  return new TextDecoder().decode(await decryptBytes(bytes, p));
};

export function toPem(buf: ArrayBuffer, label: string): string {
  const b64 = toBase64(new Uint8Array(buf));
  return `-----BEGIN ${label}-----\n${b64.match(/.{1,64}/g)?.join('\n') ?? ''}\n-----END ${label}-----\n`;
}
