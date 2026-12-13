import { useEffect, useRef, useState } from 'react';
import { Download } from 'lucide-react';
import type { ToolDefinition } from '../../types/tool';
import { FileDropzone } from '../../components/ui/FileDropzone';
import { useStagedFiles } from '../../hooks/useStagedFiles';
import { downloadBlob } from '../../utils/fileUtils';
import { decodeFile, durationOf, fmtTime, peak, stemName, type PCM } from './mediaLib';

function fft(re: Float64Array, im: Float64Array) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      [re[i], re[j]] = [re[j], re[i]];
      [im[i], im[j]] = [im[j], im[i]];
    }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = (-2 * Math.PI) / len;
    const wr = Math.cos(ang);
    const wi = Math.sin(ang);
    for (let i = 0; i < n; i += len) {
      let cr = 1;
      let ci = 0;
      for (let k = 0; k < len / 2; k++) {
        const a = i + k;
        const b = a + len / 2;
        const tr = re[b] * cr - im[b] * ci;
        const ti = re[b] * ci + im[b] * cr;
        re[b] = re[a] - tr;
        im[b] = im[a] - ti;
        re[a] += tr;
        im[a] += ti;
        const nr = cr * wr - ci * wi;
        ci = cr * wi + ci * wr;
        cr = nr;
      }
    }
  }
}

function color(t: number): [number, number, number] {
  const s = [[0, 0, 4], [60, 15, 110], [180, 55, 90], [250, 140, 20], [252, 255, 164]];
  const x = Math.max(0, Math.min(1, t)) * 4;
  const i = Math.min(3, Math.floor(x));
  const f = x - i;
  return [0, 1, 2].map((c) => Math.round(s[i][c] * (1 - f) + s[i + 1][c] * f)) as [number, number, number];
}

export default function AudioVisualTool({ tool, mode }: { tool: ToolDefinition; mode: 'waveform' | 'spectrogram' }) {
  const [file, setFile] = useState<File | null>(null);
  const [pcm, setPcm] = useState<PCM | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [fftSize, setFftSize] = useState(1024);
  const canvas = useRef<HTMLCanvasElement>(null);

  const load = async (fs: File[]) => {
    if (!fs[0]) return;
    setBusy(true);
    setError(null);
    try {
      setPcm(await decodeFile(fs[0]));
      setFile(fs[0]);
    } catch {
      setError('Could not decode this file.');
    }
    setBusy(false);
  };
  useStagedFiles(load);

  useEffect(() => {
    const c = canvas.current;
    if (!pcm || !c) return;
    const ctx = c.getContext('2d')!;
    const W = c.width;
    const H = c.height;
    ctx.fillStyle = '#0b1020';
    ctx.fillRect(0, 0, W, H);
    if (mode === 'waveform') {
      const nc = pcm.channels.length;
      const lane = H / nc;
      pcm.channels.forEach((d, ch) => {
        const mid = lane * ch + lane / 2;
        ctx.strokeStyle = '#1f2a4a';
        ctx.beginPath();
        ctx.moveTo(0, mid);
        ctx.lineTo(W, mid);
        ctx.stroke();
        ctx.fillStyle = '#818cf8';
        const step = d.length / W;
        for (let x = 0; x < W; x++) {
          let mn = 1;
          let mx = -1;
          const a = Math.floor(x * step);
          const b = Math.max(a + 1, Math.floor((x + 1) * step));
          for (let i = a; i < b; i++) {
            if (d[i] < mn) mn = d[i];
            if (d[i] > mx) mx = d[i];
          }
          ctx.fillRect(x, mid - mx * (lane / 2 - 2), 1, Math.max(1, (mx - mn) * (lane / 2 - 2)));
        }
      });
    } else {
      const d = pcm.channels[0];
      const n = fftSize;
      const win = new Float64Array(n).map((_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / n));
      const img = ctx.createImageData(W, H);
      const re = new Float64Array(n);
      const im = new Float64Array(n);
      const bins = n / 2;
      const mags = new Float32Array(W * bins);
      let maxDb = -Infinity;
      for (let x = 0; x < W; x++) {
        const start = Math.floor((x / W) * Math.max(0, d.length - n));
        for (let i = 0; i < n; i++) {
          re[i] = (d[start + i] ?? 0) * win[i];
          im[i] = 0;
        }
        fft(re, im);
        for (let k = 0; k < bins; k++) {
          const db = 20 * Math.log10(Math.hypot(re[k], im[k]) / n + 1e-9);
          mags[x * bins + k] = db;
          if (db > maxDb) maxDb = db;
        }
      }
      const range = 90;
      for (let x = 0; x < W; x++)
        for (let y = 0; y < H; y++) {
          const k = Math.min(bins - 1, Math.floor(((H - 1 - y) / H) * bins));
          const [r, g, b] = color((mags[x * bins + k] - (maxDb - range)) / range);
          const p = (y * W + x) * 4;
          img.data[p] = r;
          img.data[p + 1] = g;
          img.data[p + 2] = b;
          img.data[p + 3] = 255;
        }
      ctx.putImageData(img, 0, 0);
      ctx.fillStyle = '#fff';
      ctx.font = '11px sans-serif';
      for (let i = 0; i <= 4; i++) {
        const hz = (pcm.sampleRate / 2) * (i / 4);
        ctx.fillText(`${(hz / 1000).toFixed(1)}k`, 3, H - (i / 4) * (H - 12) - 2);
      }
    }
  }, [pcm, mode, fftSize]);

  const save = () => canvas.current?.toBlob((b) => b && downloadBlob(b, `${stemName(file?.name ?? 'audio')}-${mode}.png`));

  return (
    <div className="space-y-4">
      <FileDropzone onFiles={load} accept="audio/*,.mp3,.wav,.ogg,.m4a,.aac,.flac,.webm" acceptedMimeTypes={['audio/*', 'video/webm']} label="Drop an audio file" sublabel={tool.name} />
      {busy && <p className="text-sm text-gray-500">Decoding…</p>}
      {error && <div className="rounded-lg bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 text-sm p-3">{error}</div>}
      {pcm && file && (
        <>
          <div className="text-sm text-gray-600 dark:text-gray-300">
            {file.name} — {fmtTime(durationOf(pcm))} · {pcm.sampleRate} Hz · {pcm.channels.length} ch · peak {(20 * Math.log10(peak(pcm) || 1e-9)).toFixed(1)} dBFS
          </div>
          {mode === 'spectrogram' && (
            <label className="text-sm text-gray-700 dark:text-gray-300">
              FFT size{' '}
              <select className="rounded border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-2 py-1" value={fftSize} onChange={(e) => setFftSize(Number(e.target.value))}>
                {[512, 1024, 2048, 4096].map((n) => (
                  <option key={n}>{n}</option>
                ))}
              </select>
            </label>
          )}
          <canvas ref={canvas} width={1000} height={mode === 'waveform' ? 160 * pcm.channels.length : 400} className="w-full rounded-lg border border-gray-200 dark:border-gray-800" />
          <button onClick={save} className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">
            <Download size={16} /> Download PNG
          </button>
        </>
      )}
    </div>
  );
}
