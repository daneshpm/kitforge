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
}

export default function ImageMetadataTool() {
  const { recordProcessedFile } = useApp();
  const [file, setFile] = useState<File | null>(null);
  const [meta, setMeta] = useState<MetaInfo | null>(null);
  const [cleanedBlob, setCleanedBlob] = useState<Blob | null>(null);

  const inspectFile = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    setFile(f);
    setCleanedBlob(null);

    const [{ img, url }, buf] = await Promise.all([loadImageFromFile(f), readFileAsArrayBuffer(f)]);
    URL.revokeObjectURL(url);

    // Check JPEG APP1 (0xFF 0xE1) EXIF marker
    const bytes = new Uint8Array(buf.slice(0, 65536));
    let hasExif = false;
    for (let i = 0; i < bytes.length - 1; i++) {
      if (bytes[i] === 0xff && bytes[i + 1] === 0xe1) {
        hasExif = true;
        break;
      }
    }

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
      hasExifMarker: hasExif,
    });
  };

  useStagedFiles(inspectFile);

  const stripMetadata = async () => {
    if (!file) return;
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
  };

  return (
    <div className="space-y-6">
      {!file ? (
        <FileDropzone
          accept="image/*"
          acceptedMimeTypes={['image/*']}
          acceptedExtensions={['.png', '.jpg', '.jpeg', '.webp']}
          onFiles={inspectFile}
          label="Drop an image to inspect & strip EXIF metadata"
        />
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

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {[
                ['Dimensions', `${meta.width} × ${meta.height} px`],
                ['File Size', formatBytes(meta.size)],
                ['MIME Type', meta.type],
                ['Aspect Ratio', meta.aspectRatio],
                ['Megapixels', `${meta.megapixels} MP`],
                ['EXIF APP1 Marker', meta.hasExifMarker ? 'Detected (may contain GPS/Camera)' : 'Not detected'],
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
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
                >
                  <ShieldCheck className="h-4 w-4" />
                  Strip Metadata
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
