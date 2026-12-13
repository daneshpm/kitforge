export interface PCM {
  sampleRate: number;
  channels: Float32Array[];
}

export function pcmFromBuffer(b: AudioBuffer): PCM {
  return { sampleRate: b.sampleRate, channels: Array.from({ length: b.numberOfChannels }, (_, i) => b.getChannelData(i).slice()) };
}

export async function decodeFile(f: File | Blob): Promise<PCM> {
  const buf = await f.arrayBuffer();
  const ctx = new AudioContext();
  try {
    return pcmFromBuffer(await ctx.decodeAudioData(buf));
  } finally {
    void ctx.close();
  }
}

export const durationOf = (p: PCM) => (p.channels[0]?.length ?? 0) / p.sampleRate;

export function encodeWav(p: PCM): Blob {
  const n = p.channels[0]?.length ?? 0;
  const nc = p.channels.length;
  const dataSize = n * nc * 2;
  const buffer = new ArrayBuffer(44 + dataSize);
  const v = new DataView(buffer);
  const ws = (o: number, s: string) => {
    for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i));
  };
  ws(0, 'RIFF');
  v.setUint32(4, 36 + dataSize, true);
  ws(8, 'WAVE');
  ws(12, 'fmt ');
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);
  v.setUint16(22, nc, true);
  v.setUint32(24, p.sampleRate, true);
  v.setUint32(28, p.sampleRate * nc * 2, true);
  v.setUint16(32, nc * 2, true);
  v.setUint16(34, 16, true);
  ws(36, 'data');
  v.setUint32(40, dataSize, true);
  let o = 44;
  for (let i = 0; i < n; i++)
    for (let c = 0; c < nc; c++) {
      const s = Math.max(-1, Math.min(1, p.channels[c][i]));
      v.setInt16(o, s < 0 ? s * 0x8000 : s * 0x7fff, true);
      o += 2;
    }
  return new Blob([buffer], { type: 'audio/wav' });
}

export function peak(p: PCM): number {
  let m = 0;
  for (const ch of p.channels) for (let i = 0; i < ch.length; i++) m = Math.max(m, Math.abs(ch[i]));
  return m;
}

export function mapCh(p: PCM, fn: (d: Float32Array, c: number) => Float32Array): PCM {
  return { sampleRate: p.sampleRate, channels: p.channels.map(fn) };
}

/** Linear-interpolation resample by playback ratio (ratio 2 = twice as fast, half as long, octave up). */
export function resampleRatio(d: Float32Array, ratio: number): Float32Array {
  const n = Math.max(1, Math.floor(d.length / ratio));
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const x = i * ratio;
    const i0 = Math.floor(x);
    const f = x - i0;
    out[i] = (d[i0] ?? 0) * (1 - f) + (d[Math.min(i0 + 1, d.length - 1)] ?? 0) * f;
  }
  return out;
}

/** Waveform-similarity overlap-add time stretch. rate 2 = twice as fast, pitch preserved. */
export function timeStretch(d: Float32Array, rate: number, sr: number): Float32Array {
  const grain = Math.max(512, Math.round(sr * 0.05));
  const hs = grain >> 1;
  const ha = hs * rate;
  const outLen = Math.max(1, Math.floor(d.length / rate));
  const out = new Float32Array(outLen + grain);
  const norm = new Float32Array(outLen + grain);
  const win = new Float32Array(grain);
  for (let i = 0; i < grain; i++) win[i] = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / grain);
  const seek = Math.floor(grain / 4);
  let prevTail = -1; // start of the natural continuation in the source
  for (let k = 0, o = 0; o < outLen; k++, o += hs) {
    let a = Math.round(k * ha);
    if (prevTail >= 0 && k > 0) {
      // search near nominal position for best cross-correlation with natural continuation
      let best = a;
      let bestScore = -Infinity;
      const lo = Math.max(0, a - seek);
      const hi = Math.min(d.length - grain, a + seek);
      const step = 4;
      for (let c = lo; c <= hi; c += step) {
        let s = 0;
        for (let j = 0; j < hs; j += 4) s += (d[c + j] ?? 0) * (d[prevTail + j] ?? 0);
        if (s > bestScore) {
          bestScore = s;
          best = c;
        }
      }
      a = best;
    }
    prevTail = a + hs;
    for (let j = 0; j < grain; j++) {
      out[o + j] += (d[a + j] ?? 0) * win[j];
      norm[o + j] += win[j];
    }
  }
  const res = new Float32Array(outLen);
  for (let i = 0; i < outLen; i++) res[i] = norm[i] > 1e-3 ? out[i] / norm[i] : 0;
  return res;
}

// ---------- GIF encoder (private) ----------
function lzw(indices: Uint8Array, minCode: number): number[] {
  const clear = 1 << minCode;
  const eoi = clear + 1;
  const out: number[] = [];
  let cur = 0;
  let nbits = 0;
  let codeSize = minCode + 1;
  let dict = new Map<number, number>();
  let next = eoi + 1;
  const emit = (c: number) => {
    cur |= c << nbits;
    nbits += codeSize;
    while (nbits >= 8) {
      out.push(cur & 255);
      cur >>= 8;
      nbits -= 8;
    }
  };
  emit(clear);
  let prefix = indices[0];
  for (let i = 1; i < indices.length; i++) {
    const k = indices[i];
    const key = (prefix << 8) | k;
    const hit = dict.get(key);
    if (hit !== undefined) {
      prefix = hit;
    } else {
      emit(prefix);
      if (next < 4096) {
        dict.set(key, next++);
        if (next - 1 === 1 << codeSize && codeSize < 12) codeSize++;
      } else {
        emit(clear);
        dict = new Map();
        next = eoi + 1;
        codeSize = minCode + 1;
      }
      prefix = k;
    }
  }
  emit(prefix);
  emit(eoi);
  if (nbits > 0) out.push(cur & 255);
  return out;
}

/** Encode RGBA frames to an animated GIF using a fixed 6x7x6 colour cube (216 colours, ordered dither). */
export function encodeGif(frames: ImageData[], width: number, height: number, delayMs: number): Blob {
  const bytes: number[] = [];
  const w16 = (n: number) => bytes.push(n & 255, (n >> 8) & 255);
  for (const c of 'GIF89a') bytes.push(c.charCodeAt(0));
  w16(width);
  w16(height);
  bytes.push(0xf7, 0, 0); // global table 256 entries
  const pal: number[] = [];
  for (let r = 0; r < 6; r++) for (let g = 0; g < 7; g++) for (let b = 0; b < 6; b++) pal.push(Math.round((r * 255) / 5), Math.round((g * 255) / 6), Math.round((b * 255) / 5));
  while (pal.length < 768) pal.push(0);
  bytes.push(...pal);
  bytes.push(0x21, 0xff, 0x0b);
  for (const c of 'NETSCAPE2.0') bytes.push(c.charCodeAt(0));
  bytes.push(3, 1, 0, 0, 0);
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  for (const fr of frames) {
    bytes.push(0x21, 0xf9, 4, 0);
    w16(Math.max(2, Math.round(delayMs / 10)));
    bytes.push(0, 0);
    bytes.push(0x2c);
    w16(0);
    w16(0);
    w16(width);
    w16(height);
    bytes.push(0, 8);
    const idx = new Uint8Array(width * height);
    for (let y = 0; y < height; y++)
      for (let x = 0; x < width; x++) {
        const p = (y * width + x) * 4;
        const t = (bayer[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * 0.9;
        const q = (v: number, lv: number) => Math.max(0, Math.min(lv, Math.round((v / 255) * lv + t)));
        idx[y * width + x] = q(fr.data[p], 5) * 42 + q(fr.data[p + 1], 6) * 6 + q(fr.data[p + 2], 5);
      }
    const data = lzw(idx, 8);
    for (let i = 0; i < data.length; i += 255) {
      const chunk = data.slice(i, i + 255);
      bytes.push(chunk.length, ...chunk);
    }
    bytes.push(0);
  }
  bytes.push(0x3b);
  return new Blob([new Uint8Array(bytes)], { type: 'image/gif' });
}

export function fmtTime(s: number): string {
  if (!isFinite(s)) return '0:00';
  const m = Math.floor(s / 60);
  return `${m}:${(s % 60).toFixed(1).padStart(4, '0')}`;
}

export function stemName(name: string): string {
  return name.replace(/\.[^.]+$/, '');
}
