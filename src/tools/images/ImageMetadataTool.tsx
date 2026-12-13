import { useState } from 'react';
import { Download, RotateCcw, ShieldCheck } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useStagedFiles } from '../../hooks/useStagedFiles';
import { downloadBlob, formatBytes, readFileAsArrayBuffer } from '../../utils/fileUtils';
import { canvasToBlob, loadImageFromFile } from '../../utils/imageUtils';
import { FileDropzone } from '../../components/ui/FileDropzone';

interface MetaInfo {
  name: string;
  size: number;
  type: string;
  width: number;
  height: number;
  aspectRatio: string;
  megapixels: string;
  hasExifMarker: boolean;
  hasXmp: boolean;
  hasGps: boolean;
  fields: [string, string][];
}


interface MetadataScan {
  hasExif: boolean;
  hasXmp: boolean;
  hasGps: boolean;
  fields: [string, string][];
}

const TAG_NAMES: Record<number, string> = {
  0x010f: 'Camera Make',
  0x0110: 'Camera Model',
  0x0112: 'Orientation',
  0x0131: 'Software',
  0x0132: 'Modified Date',
  0x013b: 'Artist',
  0x8298: 'Copyright',
  0x9003: 'Date Taken',
  0xa434: 'Lens Model',
};

function parseTiff(view: DataView, base: number, scan: MetadataScan) {
  if (base + 8 > view.byteLength) return;
  const little = view.getUint16(base) === 0x4949;
  const readIfd = (offset: number, depth: number) => {
    if (depth > 2) return;
    const p = base + offset;
    if (p + 2 > view.byteLength) return;
    const count = view.getUint16(p, little);
    for (let i = 0; i < Math.min(count, 200); i++) {
      const e = p + 2 + i * 12;
      if (e + 12 > view.byteLength) return;
      const tag = view.getUint16(e, little);
      const type = view.getUint16(e + 2, little);
      const n = view.getUint32(e + 4, little);
      if (tag === 0x8825) scan.hasGps = true;
      if (tag === 0x8769) {
        readIfd(view.getUint32(e + 8, little), depth + 1);
        continue;
      }
      const name = TAG_NAMES[tag];
      if (!name) continue;
      if (type === 2) {
        const off = n <= 4 ? e + 8 : base + view.getUint32(e + 8, little);
        let str = '';
        for (let k = 0; k < n && off + k < view.byteLength; k++) {
          const c = view.getUint8(off + k);
          if (c === 0) break;
          str += String.fromCharCode(c);
        }
        if (str.trim()) scan.fields.push([name, str.trim()]);
      } else if (type === 3 && n === 1) {
        scan.fields.push([name, String(view.getUint16(e + 8, little))]);
      }
    }
  };
  readIfd(view.getUint32(base + 4, little), 0);
}

function scanMetadata(buf: ArrayBuffer): MetadataScan {
  const scan: MetadataScan = { hasExif: false, hasXmp: false, hasGps: false, fields: [] };
  const view = new DataView(buf);
  const bytes = new Uint8Array(buf);
  const ascii = (o: number, len: number) => String.fromCharCode(...bytes.slice(o, o + len));
  try {
    if (view.getUint16(0) === 0xffd8) {
      // JPEG: walk segments looking for APP1 Exif / XMP
      let o = 2;
      while (o + 4 < bytes.length && bytes[o] === 0xff) {
        const marker = bytes[o + 1];
        if (marker === 0xda || marker === 0xd9) break;
        const len = view.getUint16(o + 2);
        if (marker === 0xe1) {
          if (ascii(o + 4, 6) === 'Exif\0\0') {
            scan.hasExif = true;
            parseTiff(view, o + 10, scan);
          } else if (ascii(o + 4, 28).startsWith('http://ns.adobe.com/xap/1.0/')) {
            scan.hasXmp = true;
          }
        }
        o += 2 + len;
      }
    } else if (ascii(0, 8) === '\x89PNG\r\n\x1a\n') {
      let o = 8;
      while (o + 12 <= bytes.length) {
        const len = view.getUint32(o);
        const type = ascii(o + 4, 4);
        if (type === 'eXIf') {
          scan.hasExif = true;
          parseTiff(view, o + 8, scan);
        } else if (type === 'iTXt' && ascii(o + 8, 17) === 'XML:com.adobe.xmp') scan.hasXmp = true;
        if (type === 'IDAT' || type === 'IEND') break;
        o += 12 + len;
      }
    } else if (ascii(0, 4) === 'RIFF' && ascii(8, 4) === 'WEBP') {
      let o = 12;
      while (o + 8 <= bytes.length) {
        const type = ascii(o, 4);
        const len = view.getUint32(o + 4, true);
        if (type === 'EXIF') {
          scan.hasExif = true;
          const start = ascii(o + 8, 6) === 'Exif\0\0' ? o + 14 : o + 8;
          parseTiff(view, start, scan);
        } else if (type === 'XMP ') scan.hasXmp = true;
        o += 8 + len + (len % 2);
      }
    }
  } catch {
    // truncated / malformed metadata: report what was found so far
  }
  return scan;
}

export default function ImageMetadataTool() {
  const { recordProcessedFile } = useApp();
  const [file, setFile] = useState<File | null>(null);
  const [meta, setMeta] = useState<MetaInfo | null>(null);
  const [cleanedBlob, setCleanedBlob] = useState<Blob | null>(null);

  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const inspectFile = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    setError(null);
    setCleanedBlob(null);

    let img: HTMLImageElement;
    let buf: ArrayBuffer;
    try {
      const [loaded, b] = await Promise.all([loadImageFromFile(f), readFileAsArrayBuffer(f)]);
      URL.revokeObjectURL(loaded.url);
      img = loaded.img;
      buf = b;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not read image.');
      return;
    }
    setFile(f);
    const scan = scanMetadata(buf);

    const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
    const g = gcd(img.naturalWidth, img.naturalHeight) || 1;

    setMeta({
      name: f.name,
      size: f.size,
      type: f.type || 'unknown',
      width: img.naturalWidth,
      height: img.naturalHeight,
      aspectRatio: `${img.naturalWidth / g}:${img.naturalHeight / g}`,
      megapixels: ((img.naturalWidth * img.naturalHeight) / 1_000_000).toFixed(2),
      hasExifMarker: scan.hasExif,
      hasXmp: scan.hasXmp,
      hasGps: scan.hasGps,
      fields: scan.fields,
    });
  };

  useStagedFiles(inspectFile);

  const stripMetadata = async () => {
    if (!file || busy) return;
    setBusy(true);
    setError(null);
    try {
    const { img, url } = await loadImageFromFile(file);
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    canvas.getContext('2d')!.drawImage(img, 0, 0);
    URL.revokeObjectURL(url);

    const mime = file.type === 'image/jpeg' || file.type === 'image/webp' ? file.type : 'image/png';
    const blob = await canvasToBlob(canvas, mime, 0.94);
    recordProcessedFile(file, 'image-metadata');
    setCleanedBlob(blob);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to strip metadata.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      {!file ? (
        <div className="space-y-3">
          <FileDropzone
            accept="image/*"
            acceptedMimeTypes={['image/*']}
            acceptedExtensions={['.png', '.jpg', '.jpeg', '.webp']}
            onFiles={inspectFile}
            label="Drop an image to inspect & strip EXIF metadata"
          />
          {error && <p className="text-xs text-red-600">{error}</p>}
        </div>
      ) : (
        meta && (
          <div className="space-y-4 rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900/70">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold">{meta.name}</h2>
              <button
                type="button"
                onClick={() => {
                  setFile(null);
                  setMeta(null);
                  setCleanedBlob(null);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium dark:border-zinc-700"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                New Image
              </button>
            </div>

            {error && <p className="text-xs text-red-600">{error}</p>}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {[
                ['Dimensions', `${meta.width} × ${meta.height} px`],
                ['File Size', formatBytes(meta.size)],
                ['MIME Type', meta.type],
                ['Aspect Ratio', meta.aspectRatio],
                ['Megapixels', `${meta.megapixels} MP`],
                ['EXIF Data', meta.hasExifMarker ? (meta.hasGps ? 'Detected (includes GPS location)' : 'Detected') : 'Not detected'],
                ['XMP Data', meta.hasXmp ? 'Detected' : 'Not detected'],
                ...meta.fields,
              ].map(([k, v]) => (
                <div key={k} className="rounded-lg bg-zinc-50 p-3 dark:bg-zinc-800/70">
                  <div className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">{k}</div>
                  <div className="mt-1 text-sm font-semibold text-zinc-900 dark:text-zinc-100">{v}</div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-200 pt-4 dark:border-zinc-800">
              <p className="text-xs text-zinc-500">
                Re-encoding through HTML5 Canvas strips all EXIF, GPS, camera serial, and XMP metadata.
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={stripMetadata}
                  disabled={busy}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
                >
                  <ShieldCheck className="h-4 w-4" />
                  {busy ? 'Stripping…' : 'Strip Metadata'}
                </button>
                {cleanedBlob && (
                  <button
                    type="button"
                    onClick={() => downloadBlob(cleanedBlob, `clean-${file.name}`)}
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
                  >
                    <Download className="h-4 w-4" />
                    Download Clean ({formatBytes(cleanedBlob.size)})
                  </button>
                )}
              </div>
            </div>
          </div>
        )
      )}
    </div>
  );
}
