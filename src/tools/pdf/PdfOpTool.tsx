import { useRef, useState } from 'react';
import { Download, Loader2, X } from 'lucide-react';
import type { PDFDocumentLoadingTask } from 'pdfjs-dist';
import type { ToolDefinition } from '../../types/tool';
import { FileDropzone } from '../../components/ui/FileDropzone';
import { useStagedFiles } from '../../hooks/useStagedFiles';
import { downloadBlob, downloadText, formatBytes, readFileAsArrayBuffer } from '../../utils/fileUtils';
import { friendlyPdfError } from './pdfErrors';
import { usePdfPassword } from './usePdfPassword';
import { OPS, type Field, type Result } from './extra/ops';
import { loadPdf, type Values } from './extra/pdfHelpers';
import { useCopy } from '../developer/useCopy';

const inputCls =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100';

function FieldInput({ f, value, onChange }: { f: Field; value: string | boolean; onChange: (v: string | boolean) => void }) {
  if (f.type === 'check') {
    return (
      <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200">
        <input type="checkbox" checked={value === true} onChange={(e) => onChange(e.target.checked)} />
        {f.label}
      </label>
    );
  }
  return (
    <label className="block text-sm">
      <span className="mb-1 block font-medium text-slate-700 dark:text-slate-200">{f.label}</span>
      {f.type === 'select' ? (
        <select className={inputCls} value={String(value)} onChange={(e) => onChange(e.target.value)}>
          {f.options?.map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </select>
      ) : f.type === 'textarea' ? (
        <textarea className={`${inputCls} font-mono`} rows={f.rows ?? 6} value={String(value)} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input className={inputCls} type={f.type === 'number' ? 'number' : 'text'} value={String(value)} onChange={(e) => onChange(e.target.value)} />
      )}
      {f.hint && <span className="mt-1 block text-xs text-slate-500 dark:text-slate-400">{f.hint}</span>}
    </label>
  );
}

export default function PdfOpTool({ tool }: { tool: ToolDefinition }) {
  const op = OPS[tool.id];
  const pw = usePdfPassword();
  const { copy, copied } = useCopy();
  const [files, setFiles] = useState<(File | null)[]>([null, null]);
  const [values, setValues] = useState<Values>(() => Object.fromEntries(op.fields.map((f) => [f.key, f.default])));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [pageCount, setPageCount] = useState<number | null>(null);
  const runId = useRef(0);

  const setFile = async (slot: number, f: File | undefined) => {
    if (!f) return;
    setResult(null);
    setError(null);
    setFiles((cur) => cur.map((x, i) => (i === slot ? f : x)));
    if (slot !== 0) return;
    setPageCount(null);
    try {
      const bytes = new Uint8Array(await readFileAsArrayBuffer(f));
      if (!op.pdfjs) setPageCount((await loadPdf(bytes)).getPageCount());
      if (op.prefill) {
        const pre = await op.prefill(bytes);
        setValues((v) => ({ ...v, ...pre }));
      }
    } catch (e) {
      setFiles((cur) => cur.map((x, i) => (i === slot ? null : x)));
      setError(friendlyPdfError(e, f.name, 'Could not read this PDF.'));
    }
  };

  useStagedFiles((fs) => void setFile(0, fs[0]));

  const run = async () => {
    const need = op.files;
    const chosen = files.slice(0, need) as (File | null)[];
    if (chosen.some((f) => !f)) {
      setError(need === 2 ? 'Choose both PDFs first.' : 'Choose a PDF first.');
      return;
    }
    setBusy(true);
    setError(null);
    setResult(null);
    const id = ++runId.current;
    const opened: PDFDocumentLoadingTask[] = [];
    try {
      const fs = chosen as File[];
      const bytes = await Promise.all(fs.map(async (f) => new Uint8Array(await readFileAsArrayBuffer(f))));
      const res = await op.run({ files: fs, bytes, v: values, openPdfjs: (b, n) => {
          const { task, doc } = pw.open(b.slice(), n);
          opened.push(task);
          return doc;
        },
      });
      if (id === runId.current) setResult(res);
    } catch (e) {
      setError(friendlyPdfError(e, files[0]?.name, 'Something went wrong.'));
    } finally {
      opened.forEach((t) => void t.destroy().catch(() => {}));
      setBusy(false);
    }
  };

  const labels = op.fileLabels ?? ['PDF file', 'Second PDF'];
  const slots = Array.from({ length: op.files }, (_, i) => i);

  return (
    <div className="space-y-5">
      {pw.prompt}
      {slots.map((i) => (
        <div key={i}>
          {files[i] ? (
            <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800">
              <span className="truncate">
                {op.files === 2 && <b>{labels[i]}: </b>}
                {files[i]!.name} ({formatBytes(files[i]!.size)}
                {i === 0 && pageCount !== null ? `, ${pageCount} page${pageCount === 1 ? '' : 's'}` : ''})
              </span>
              <button
                aria-label="Remove file"
                className="ml-2 text-slate-500 hover:text-red-500"
                onClick={() => {
                  setFiles((cur) => cur.map((x, k) => (k === i ? null : x)));
                  setResult(null);
                  setError(null);
                  if (i === 0) setPageCount(null);
                }}
              >
                <X size={16} />
              </button>
            </div>
          ) : (
            <FileDropzone
              onFiles={(fs) => void setFile(i, fs[0])}
              acceptedExtensions={['.pdf']}
              acceptedMimeTypes={['application/pdf']}
              label={op.files === 2 ? `Drop: ${labels[i]}` : 'Drop a PDF here or click to browse'}
              compact={i > 0}
            />
          )}
        </div>
      ))}

      {op.fields.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2">
          {op.fields.map((f) => (
            <div key={f.key} className={f.type === 'textarea' ? 'sm:col-span-2' : ''}>
              <FieldInput f={f} value={values[f.key]} onChange={(val) => {
                  runId.current++;
                  setResult(null);
                  setError(null);
                  setValues((v) => ({ ...v, [f.key]: val }));
                }} />
            </div>
          ))}
        </div>
      )}

      <button
        onClick={() => void run()}
        disabled={busy || (op.files > 0 && files.slice(0, op.files).some((f) => !f))}
        className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {busy ? <Loader2 size={16} className="animate-spin" /> : null}
        {busy ? 'Working...' : 'Run'}
      </button>

      {error && (
        <p role="alert" className="rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-800 dark:bg-red-950 dark:text-red-300">
          {error}
        </p>
      )}

      {result && (
        <div className="space-y-3 rounded-xl border border-slate-200 p-4 dark:border-slate-700" data-testid="result">
          {result.info && <p className="text-sm text-slate-600 dark:text-slate-300">{result.info}</p>}
          {result.blob && (
            <button
              onClick={() => downloadBlob(result.blob!, result.filename ?? 'output.pdf')}
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
            >
              <Download size={16} /> Download {result.filename} ({formatBytes(result.blob.size)})
            </button>
          )}
          {result.text !== undefined && (
            <>
              <pre className="max-h-96 overflow-auto whitespace-pre-wrap rounded-lg bg-slate-100 p-3 text-xs dark:bg-slate-800">{result.text}</pre>
              <div className="flex gap-2">
                <button className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm dark:border-slate-600" onClick={() => void copy(result.text!)}>
                  {copied ? 'Copied' : 'Copy'}
                </button>
                <button
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm dark:border-slate-600"
                  onClick={() => downloadText(result.text!, result.textName ?? 'output.txt', result.textMime)}
                >
                  <Download size={14} /> Download
                </button>
              </div>
            </>
          )}
          {result.diff && (
            <pre className="max-h-[28rem] overflow-auto whitespace-pre-wrap rounded-lg bg-slate-100 p-3 text-xs dark:bg-slate-800">
              {result.diff.map((d, i) => (
                <span key={i} className={d.added ? 'block bg-emerald-200/70 dark:bg-emerald-900/50' : d.removed ? 'block bg-red-200/70 dark:bg-red-900/50' : 'block opacity-60'}>
                  {d.value.replace(/\n$/, '').split('\n').map((l) => `${d.added ? '+ ' : d.removed ? '- ' : '  '}${l}`).join('\n')}
                </span>
              ))}
            </pre>
          )}
        </div>
      )}
    </div>
  );
}
