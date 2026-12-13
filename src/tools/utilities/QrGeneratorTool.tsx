import { useMemo, useState } from 'react';
import QRCode from 'qrcode';
import { Download } from 'lucide-react';
import { downloadBlob, downloadText } from '../../utils/fileUtils';

type Ecc = 'L' | 'M' | 'Q' | 'H';

interface QrData {
  count: number;
  isDark: (x: number, y: number) => boolean;
}

function buildSvg(qr: QrData, size: number, margin: number, dark: string, light: string): string {
  const total = qr.count + margin * 2;
  let path = '';
  for (let y = 0; y < qr.count; y++) {
    for (let x = 0; x < qr.count; x++) {
      if (qr.isDark(x, y)) path += `M${x + margin} ${y + margin}h1v1h-1z`;
    }
  }
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${total} ${total}" shape-rendering="crispEdges">` +
    `<rect width="${total}" height="${total}" fill="${light}"/><path d="${path}" fill="${dark}"/></svg>`
  );
}

export default function QrGeneratorTool() {
  const [text, setText] = useState('https://kitforge.local');
  const [size, setSize] = useState(280);
  const [darkColor, setDarkColor] = useState('#18181b');
  const [lightColor, setLightColor] = useState('#ffffff');
  const [ecc, setEcc] = useState<Ecc>('M');
  const [margin, setMargin] = useState(2);

  const { qr, error } = useMemo<{ qr: QrData | null; error: string | null }>(() => {
    if (!text) return { qr: null, error: null };
    try {
      const code = QRCode.create(text, { errorCorrectionLevel: ecc });
      const { size: count, data } = code.modules;
      return { qr: { count, isDark: (x, y) => Boolean(data[y * count + x]) }, error: null };
    } catch (err) {
      return {
        qr: null,
        error: err instanceof Error ? `${err.message}. Try shorter text or a lower error correction level.` : 'Could not generate QR code.',
      };
    }
  }, [text, ecc]);

  const svgStr = useMemo(() => (qr ? buildSvg(qr, size, margin, darkColor, lightColor) : ''), [qr, size, margin, darkColor, lightColor]);
  const dataUrl = svgStr ? `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgStr)}` : '';

  const downloadPng = () => {
    if (!qr) return;
    const total = qr.count + margin * 2;
    const scale = Math.max(1, Math.round(size / total));
    const canvas = document.createElement('canvas');
    canvas.width = total * scale;
    canvas.height = total * scale;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = lightColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = darkColor;
    for (let y = 0; y < qr.count; y++) {
      for (let x = 0; x < qr.count; x++) {
        if (qr.isDark(x, y)) ctx.fillRect((x + margin) * scale, (y + margin) * scale, scale, scale);
      }
    }
    canvas.toBlob((b) => b && downloadBlob(b, 'qrcode.png'), 'image/png');
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <div className="space-y-4 rounded-xl border border-zinc-200 bg-white p-5 lg:col-span-2 dark:border-zinc-800 dark:bg-zinc-900/70">
        <div>
          <label className="text-xs font-medium text-zinc-500">URL, Text, or Wi-Fi Payload</label>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={4}
            placeholder="Enter URL or text..."
            className="mt-1 w-full rounded-xl border border-zinc-200 bg-zinc-50 p-3 text-sm outline-none focus:border-indigo-500 dark:border-zinc-700 dark:bg-zinc-800"
          />
        </div>

        {error && <p className="text-xs text-red-600">{error}</p>}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="text-xs text-zinc-500">Error Correction</label>
            <select
              value={ecc}
              onChange={(e) => setEcc(e.target.value as Ecc)}
              className="mt-1 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-800"
            >
              <option value="L">L (7%)</option>
              <option value="M">M (15%)</option>
              <option value="Q">Q (25%)</option>
              <option value="H">H (30%)</option>
            </select>
          </div>
          <div>
            <label className="flex justify-between text-xs text-zinc-500">
              <span>Margin (modules)</span>
              <span>{margin}</span>
            </label>
            <input
              type="range"
              min="0"
              max="8"
              value={margin}
              onChange={(e) => setMargin(Number(e.target.value))}
              className="mt-2 w-full accent-indigo-600"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="flex justify-between text-xs text-zinc-500">
              <span>Size</span>
              <span>{size}px</span>
            </label>
            <input
              type="range"
              min="128"
              max="512"
              step="16"
              value={size}
              onChange={(e) => setSize(Number(e.target.value))}
              className="mt-2 w-full accent-indigo-600"
            />
          </div>
          <div>
            <label className="text-xs text-zinc-500">Foreground</label>
            <input
              type="color"
              value={darkColor}
              onChange={(e) => setDarkColor(e.target.value)}
              className="mt-1 block h-9 w-full cursor-pointer rounded border border-zinc-200"
            />
          </div>
          <div>
            <label className="text-xs text-zinc-500">Background</label>
            <input
              type="color"
              value={lightColor}
              onChange={(e) => setLightColor(e.target.value)}
              className="mt-1 block h-9 w-full cursor-pointer rounded border border-zinc-200"
            />
          </div>
        </div>
      </div>

      <div className="flex flex-col items-center justify-center gap-4 rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900/70">
        {dataUrl ? (
          <img src={dataUrl} alt="Generated QR Code" width={size} height={size} className="max-w-full rounded-lg border border-zinc-100" />
        ) : (
          <div className="py-12 text-xs text-zinc-400">error ? 'Cannot generate a code for this input' : 'Enter text to generate QR code'</div>
        )}
        <div className="flex w-full gap-2">
          <button
            type="button"
            disabled={!qr}
            onClick={downloadPng}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-2 text-xs font-medium text-white hover:bg-indigo-700 disabled:opacity-40"
          >
            <Download className="h-3.5 w-3.5" />
            PNG
          </button>
          <button
            type="button"
            disabled={!svgStr}
            onClick={() => downloadText(svgStr, 'qrcode.svg', 'image/svg+xml')}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-zinc-200 px-3 py-2 text-xs font-medium disabled:opacity-40 dark:border-zinc-700"
          >
            <Download className="h-3.5 w-3.5" />
            SVG
          </button>
        </div>
      </div>
    </div>
  );
}
