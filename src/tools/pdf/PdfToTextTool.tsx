import { useState } from 'react';
import { Check, Copy, Download, Loader2, RotateCcw } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useStagedFiles } from '../../hooks/useStagedFiles';
import { copyToClipboard, downloadText, readFileAsArrayBuffer } from '../../utils/fileUtils';
import { FileDropzone } from '../../components/ui/FileDropzone';
import { friendlyPdfError } from './pdfErrors';
import { usePdfPassword } from './usePdfPassword';

export default function PdfToTextTool() {
  const { recordProcessedFile } = useApp();
  const pw = usePdfPassword();
  const [file, setFile] = useState<File | null>(null);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const extract = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    setFile(f);
    setText('');
    setLoading(true);
    setError(null);
    try {
      const buf = await readFileAsArrayBuffer(f);
      const { task, doc: docPromise } = pw.open(new Uint8Array(buf), f.name);
      const doc = await docPromise;
      const chunks: string[] = [];
      for (let i = 1; i <= doc.numPages; i++) {
        const page = await doc.getPage(i);
        const content = await page.getTextContent();
        let pageText = '';
        for (const item of content.items) {
          if (!('str' in item)) continue;
          pageText += item.str;
          pageText += item.hasEOL ? '\n' : item.str && !item.str.endsWith(' ') ? ' ' : '';
        }
        chunks.push(`--- Page ${i} ---\n${pageText.trim()}`);
      }
      await task.destroy();
      const joined = chunks.join('\n\n');
      setText(joined);
      if (!/\S/.test(chunks.map((c) => c.replace(/^--- Page \d+ ---/, '')).join(''))) {
        setError('No selectable text found. This PDF may be a scan or image-only document (OCR is not supported).');
      }
      recordProcessedFile(f, 'pdf-to-text');
    } catch (err) {
      setError(friendlyPdfError(err, f.name, 'Failed to extract text from PDF.'));
    } finally {
      setLoading(false);
    }
  };

  useStagedFiles(extract);

  const handleCopy = async () => {
    if (!(await copyToClipboard(text))) {
      setError('Could not copy to the clipboard. Select the text and copy it manually.');
      return;
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="space-y-5">
      {!file ? (
        <FileDropzone
          accept=".pdf,application/pdf"
          acceptedExtensions={['.pdf']}
          acceptedMimeTypes={['application/pdf']}
          onFiles={extract}
          label="Drop a PDF to extract all text"
        />
      ) : (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-semibold">{file.name}</span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleCopy}
                disabled={!text || loading}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium disabled:opacity-50 dark:border-zinc-700"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copied' : 'Copy Text'}
              </button>
              <button
                type="button"
                onClick={() => downloadText(text, `${file.name.replace(/\.pdf$/i, '')}.txt`)}
                disabled={!text || loading}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                <Download className="h-3.5 w-3.5" />
                Download .TXT
              </button>
              <button
                type="button"
                onClick={() => {
                  setFile(null);
                  setText('');
                  setError(null);
                }}
                aria-label="Choose another file"
                title="Choose another file"
                className="rounded-lg border border-zinc-200 p-1.5 text-zinc-500 dark:border-zinc-700"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>
          </div>

          {loading ? (
            <div className="flex h-48 items-center justify-center rounded-xl border border-zinc-200 dark:border-zinc-800">
              <Loader2 className="h-6 w-6 animate-spin text-indigo-600" />
            </div>
          ) : (
            <textarea
              value={text}
              readOnly
              rows={16}
              className="w-full rounded-xl border border-zinc-200 bg-white p-4 font-mono text-xs leading-relaxed outline-none dark:border-zinc-800 dark:bg-zinc-900"
            />
          )}
          {pw.prompt}
      {error && <p className="text-xs text-red-600">{error}</p>}
        </div>
      )}
    </div>
  );
}
