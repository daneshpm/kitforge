import { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { useStagedFiles } from '../../hooks/useStagedFiles';
import { formatBytes, readFileAsArrayBuffer } from '../../utils/fileUtils';
import { FileDropzone } from '../../components/ui/FileDropzone';

function detectMagicSignature(bytes: Uint8Array): string {
  const hex = Array.from(bytes.slice(0, 8), (b) => b.toString(16).padStart(2, '0')).join(' ').toUpperCase();
  if (hex.startsWith('89 50 4E 47')) return 'PNG Image (89 50 4E 47)';
  if (hex.startsWith('FF D8 FF')) return 'JPEG Image (FF D8 FF)';
  if (hex.startsWith('25 50 44 46')) return 'PDF Document (%PDF)';
  if (hex.startsWith('50 4B 03 04')) return 'ZIP / Office OpenXML (PK)';
  if (hex.startsWith('47 49 46 38')) return 'GIF Image (GIF8)';
  if (hex.startsWith('52 49 46 46')) {
    const sub = String.fromCharCode(...bytes.slice(8, 12));
    if (sub === 'WEBP') return 'WebP Image (RIFF/WEBP)';
    if (sub === 'WAVE') return 'WAV Audio (RIFF/WAVE)';
    if (sub.startsWith('AVI')) return 'AVI Video (RIFF/AVI)';
    return 'RIFF Container';
  }
  if (hex.startsWith('49 44 33') || hex.startsWith('FF FB') || hex.startsWith('FF F3') || hex.startsWith('FF F2')) {
    return 'MP3 Audio';
  }
  if (String.fromCharCode(...bytes.slice(4, 8)) === 'ftyp') return 'MP4 / QuickTime / ISO Media (ftyp)';
  if (hex.startsWith('1A 45 DF A3')) return 'Matroska / WebM Video';
  if (hex.startsWith('4F 67 67 53')) return 'Ogg Container (OggS)';
  if (hex.startsWith('66 4C 61 43')) return 'FLAC Audio';
  if (hex.startsWith('1F 8B')) return 'GZIP Archive (1F 8B)';
  if (hex.startsWith('37 7A BC AF')) return '7-Zip Archive';
  if (hex.startsWith('52 61 72 21')) return 'RAR Archive';
  if (hex.startsWith('42 4D')) return 'BMP Image (BM)';
  if (hex.startsWith('49 49 2A 00') || hex.startsWith('4D 4D 00 2A')) return 'TIFF Image';
  if (hex.startsWith('7F 45 4C 46')) return 'ELF Executable';
  if (hex.startsWith('4D 5A')) return 'Windows Executable (MZ)';
  if (hex.startsWith('53 51 4C 69')) return 'SQLite Database';
  return `Signature: ${hex}`;
}

export default function FileInspectorTool() {
  const { recordProcessedFile } = useApp();
  const [info, setInfo] = useState<{
    name: string;
    size: number;
    mime: string;
    lastModified: string;
    magic: string;
    sha256: string;
    hexPreview: string;
  } | null>(null);

  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const inspect = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    setBusy(true);
    setError(null);
    try {
    const buf = await readFileAsArrayBuffer(f);
    const bytes = new Uint8Array(buf);
    const digest = await crypto.subtle.digest('SHA-256', buf);
    const sha256 = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
    const hexPreview = Array.from(bytes.slice(0, 64), (b) => b.toString(16).padStart(2, '0')).join(' ');

    recordProcessedFile(f, 'file-inspector');
    setInfo({
      name: f.name,
      size: f.size,
      mime: f.type || 'application/octet-stream',
      lastModified: new Date(f.lastModified).toISOString(),
      magic: detectMagicSignature(bytes),
      sha256,
      hexPreview,
    });
    } catch (err) {
      setInfo(null);
      setError(err instanceof Error ? err.message : 'Could not read file.');
    } finally {
      setBusy(false);
    }
  };

  useStagedFiles(inspect);

  return (
    <div className="space-y-6">
      <FileDropzone compact onFiles={inspect} label="Drop any file to inspect magic bytes, metadata & SHA-256" />

      {busy && <p className="text-xs text-zinc-500">Reading and hashing file…</p>}
      {error && <p className="text-xs text-red-600">{error}</p>}
      {info && (
        <div className="space-y-4 rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/70">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {[
              ['File Name', info.name],
              ['File Size', `${formatBytes(info.size)} (${info.size.toLocaleString()} bytes)`],
              ['Reported MIME', info.mime],
              ['Magic-Byte Type', info.magic],
              ['Last Modified', info.lastModified],
            ].map(([k, v]) => (
              <div key={k} className="rounded-lg bg-zinc-50 p-3 dark:bg-zinc-800/60">
                <div className="text-[11px] uppercase tracking-wider text-zinc-400">{k}</div>
                <div className="mt-0.5 truncate text-xs font-semibold">{v}</div>
              </div>
            ))}
          </div>

          <div className="rounded-lg bg-zinc-50 p-3 dark:bg-zinc-800/60">
            <div className="text-[11px] uppercase tracking-wider text-zinc-400">SHA-256 Checksum</div>
            <div className="mt-0.5 break-all font-mono text-xs">{info.sha256}</div>
          </div>

          <div className="rounded-lg bg-zinc-50 p-3 dark:bg-zinc-800/60">
            <div className="text-[11px] uppercase tracking-wider text-zinc-400">First 64 Bytes (Hex)</div>
            <div className="mt-0.5 break-all font-mono text-xs text-zinc-600 dark:text-zinc-400">
              {info.hexPreview}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
