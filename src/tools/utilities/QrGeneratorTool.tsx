import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Download } from 'lucide-react';
import { downloadBlob, downloadText } from '../../utils/fileUtils';

export default function QrGeneratorTool() {
  const [text, setText] = useState('https://kitforge.local');
  const [size, setSize] = useState(280);
  const [darkColor, setDarkColor] = useState('#18181b');
  const [lightColor, setLightColor] = useState('#ffffff');
  const [dataUrl, setDataUrl] = useState('');
  const [svgStr, setSvgStr] = useState('');

  useEffect(() => {
    if (!text.trim()) {
      setDataUrl('');
      setSvgStr('');
      return;
    }
    const opts = { width: size, margin: 2, color: { dark: darkColor, light: lightColor } };
    QRCode.toDataURL(text, opts).then(setDataUrl).catch(() => {});
    QRCode.toString(text, { ...opts, type: 'svg' }).then(setSvgStr).catch(() => {});
  }, [text, size, darkColor, lightColor]);

  const downloadPng = async () => {
    if (!dataUrl) return;
    const blob = await fetch(dataUrl).then((r) => r.blob());
    downloadBlob(blob, 'qrcode.png');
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
          <img src={dataUrl} alt="Generated QR Code" className="max-w-full rounded-lg border border-zinc-100" />
        ) : (
          <div className="py-12 text-xs text-zinc-400">Enter text to generate QR code</div>
        )}
        <div className="flex w-full gap-2">
          <button
            type="button"
            disabled={!dataUrl}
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
