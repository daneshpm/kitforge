import { useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import { ArrowDown, ArrowUp, Download, Loader2, Trash2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useStagedFiles } from '../../hooks/useStagedFiles';
import { downloadBlob, formatBytes, readFileAsArrayBuffer } from '../../utils/fileUtils';
import { FileDropzone } from '../../components/ui/FileDropzone';

export default function ImageToPdfTool() {
  const { recordProcessedFile } = useApp();
  const [files, setFiles] = useState<File[]>([]);
  const [pageSize, setPageSize] = useState<'fit' | 'a4' | 'letter'>('a4');
  const [margin, setMargin] = useState(24);
  const [building, setBuilding] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const addFiles = (incoming: File[]) => {
    setFiles((prev) => [...prev, ...incoming]);
    setError(null);
  };

  useStagedFiles(addFiles);

  const move = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= files.length) return;
    const next = [...files];
    [next[idx], next[target]] = [next[target], next[idx]];
    setFiles(next);
  };

  const sniff = (file: File): 'jpg' | 'png' | 'other' => {
    const name = file.name.toLowerCase();
    if (file.type === 'image/jpeg' || /\.jpe?g$/.test(name)) return 'jpg';
    if (file.type === 'image/png' || name.endsWith('.png')) return 'png';
    return 'other';
  };

  const rasterToPng = async (file: File): Promise<ArrayBuffer> => {
    const url = URL.createObjectURL(file);
    try {
      const img = new Image();
      await new Promise<void>((res, rej) => {
        img.onload = () => res();
        img.onerror = () => rej(new Error(`Could not decode ${file.name}`));
        img.src = url;
      });
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      canvas.getContext('2d')!.drawImage(img, 0, 0);
      const pngBlob = await new Promise<Blob>((res, rej) =>
        canvas.toBlob((b) => (b ? res(b) : rej(new Error(`Could not convert ${file.name}`))), 'image/png')
      );
      return await pngBlob.arrayBuffer();
    } finally {
      URL.revokeObjectURL(url);
    }
  };

  const buildPdf = async () => {
    if (files.length === 0) return;
    setBuilding(true);
    setError(null);
    try {
      const pdf = await PDFDocument.create();
      const m = Math.max(0, margin);
      for (const file of files) {
        const kind = sniff(file);
        const bytes = await readFileAsArrayBuffer(file);
        let embedded;
        try {
          if (kind === 'jpg') embedded = await pdf.embedJpg(bytes);
          else if (kind === 'png') embedded = await pdf.embedPng(bytes);
          else embedded = await pdf.embedPng(await rasterToPng(file));
        } catch (embedErr) {
          // Unusual JPEG/PNG variants: fall back to a canvas re-encode.
          if (kind === 'other') throw embedErr;
          embedded = await pdf.embedPng(await rasterToPng(file));
        }

        const iw = embedded.width;
        const ih = embedded.height;

        if (pageSize === 'fit') {
          const page = pdf.addPage([iw + m * 2, ih + m * 2]);
          page.drawImage(embedded, { x: m, y: m, width: iw, height: ih });
        } else {
          const [bw, bh] = pageSize === 'a4' ? [595.28, 841.89] : [612, 792];
          // Use landscape pages for landscape images so they are not shrunk needlessly.
          const [pw, ph] = iw > ih ? [bh, bw] : [bw, bh];
          const page = pdf.addPage([pw, ph]);
          const maxW = Math.max(1, pw - m * 2);
          const maxH = Math.max(1, ph - m * 2);
          const ratio = Math.min(maxW / iw, maxH / ih);
          const dw = iw * ratio;
          const dh = ih * ratio;
          page.drawImage(embedded, {
            x: (pw - dw) / 2,
            y: (ph - dh) / 2,
            width: dw,
            height: dh,
          });
        }
      }

      const out = await pdf.save();
      files.forEach((f) => recordProcessedFile(f, 'image-to-pdf'));
      downloadBlob(new Blob([new Uint8Array(out)], { type: 'application/pdf' }), 'images-combined.pdf');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create PDF.');
    } finally {
      setBuilding(false);
    }
  };

  return (
    <div className="space-y-6">
      <FileDropzone
        multiple
        accept="image/png,image/jpeg,image/webp"
        acceptedExtensions={['.png', '.jpg', '.jpeg', '.webp']}
        acceptedMimeTypes={['image/png', 'image/jpeg', 'image/webp']}
        onFiles={addFiles}
        label="Drop images to combine into a PDF"
      />

      {files.length > 0 && (
        <div className="space-y-4 rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/70">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-sm font-semibold">{files.length} Image(s) Queued</h2>
            <div className="flex items-center gap-3">
              <select
                value={pageSize}
                onChange={(e) => setPageSize(e.target.value as typeof pageSize)}
                className="rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-800"
              >
                <option value="a4">A4 Page</option>
                <option value="letter">US Letter</option>
                <option value="fit">Fit to Image</option>
              </select>
              <input
                type="number"
                min={0}
                max={100}
                value={margin}
                onChange={(e) => setMargin(Math.min(100, Math.max(0, Number(e.target.value) || 0)))}
                aria-label="Margin in points"
                className="w-20 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-800"
                title="Margin (pt)"
              />
            </div>
          </div>

          <ul className="space-y-1.5">
            {files.map((f, i) => (
              <li
                key={i}
                className="flex items-center justify-between rounded-lg bg-zinc-50 px-3 py-2 text-xs dark:bg-zinc-800/60"
              >
                <span className="truncate font-medium">
                  {i + 1}. {f.name} ({formatBytes(f.size)})
                </span>
                <div className="ml-2 flex shrink-0 items-center gap-1 text-zinc-400">
                  <button
                    type="button"
                    disabled={i === 0}
                    onClick={() => move(i, -1)}
                    aria-label="Move up"
                    className="rounded p-1 hover:bg-zinc-200 disabled:opacity-30 dark:hover:bg-zinc-700"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={i === files.length - 1}
                    onClick={() => move(i, 1)}
                    aria-label="Move down"
                    className="rounded p-1 hover:bg-zinc-200 disabled:opacity-30 dark:hover:bg-zinc-700"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setFiles(files.filter((_, idx) => idx !== i))}
                    aria-label="Remove"
                    className="rounded p-1 hover:text-red-500"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </li>
            ))}
          </ul>

          {error && <p className="text-xs text-red-600">{error}</p>}

          <button
            type="button"
            onClick={buildPdf}
            disabled={building || files.length === 0}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {building ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
            {building ? 'Generating...' : 'Generate PDF'}
          </button>
        </div>
      )}
    </div>
  );
}
