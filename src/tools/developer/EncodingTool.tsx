import { useEffect, useState } from 'react';
import { ArrowLeftRight, Check, Copy } from 'lucide-react';
import { useStagedFiles } from '../../hooks/useStagedFiles';
import type { ToolDefinition } from '../../types/tool';
import { copyToClipboard, readFileAsDataURL } from '../../utils/fileUtils';
import { FileDropzone } from '../../components/ui/FileDropzone';

export default function EncodingTool({ tool }: { tool: ToolDefinition }) {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setInput('');
    setOutput('');
    setError(null);
  }, [tool.id]);

  useStagedFiles(async (files) => {
    if (files[0] && tool.id === 'base64-encoder') {
      const dataUrl = await readFileAsDataURL(files[0]);
      setOutput(dataUrl);
    }
  });

  const encode = () => {
    setError(null);
    try {
      if (tool.id === 'base64-encoder') {
        const bytes = new TextEncoder().encode(input);
        let bin = '';
        bytes.forEach((b) => (bin += String.fromCharCode(b)));
        setOutput(btoa(bin));
      } else if (tool.id === 'url-encoder') {
        setOutput(encodeURIComponent(input));
      } else {
        const div = document.createElement('div');
        div.textContent = input;
        setOutput(div.innerHTML);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Encoding failed.');
    }
  };

  const decode = () => {
    setError(null);
    try {
      if (tool.id === 'base64-encoder') {
        const clean = input.replace(/^data:[^;]+;base64,/, '').trim();
        const bin = atob(clean);
        const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
        setOutput(new TextDecoder().decode(bytes));
      } else if (tool.id === 'url-encoder') {
        setOutput(decodeURIComponent(input));
      } else {
        const textarea = document.createElement('textarea');
        textarea.innerHTML = input;
        setOutput(textarea.value);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid encoded input.');
    }
  };

  const handleCopy = async () => {
    await copyToClipboard(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="space-y-4">
      {tool.id === 'base64-encoder' && (
        <FileDropzone
          compact
          onFiles={async (files) => {
            if (files[0]) setOutput(await readFileAsDataURL(files[0]));
          }}
          label="Optional: Drop any file to convert to a Base64 Data URI"
        />
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-900/70">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={encode}
            className="rounded-lg bg-indigo-600 px-4 py-1.5 text-xs font-medium text-white hover:bg-indigo-700"
          >
            Encode
          </button>
          <button
            type="button"
            onClick={decode}
            className="rounded-lg border border-zinc-200 px-4 py-1.5 text-xs font-medium hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-800"
          >
            Decode
          </button>
          <button
            type="button"
            onClick={() => {
              setInput(output);
              setOutput(input);
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium dark:border-zinc-700"
          >
            <ArrowLeftRight className="h-3.5 w-3.5" />
            Swap
          </button>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          disabled={!output}
          className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium disabled:opacity-40 dark:border-zinc-700"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? 'Copied' : 'Copy Output'}
        </button>
      </div>

      {error && <p className="text-xs text-red-600">{error}</p>}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          rows={12}
          placeholder="Enter input text..."
          className="w-full rounded-xl border border-zinc-200 bg-white p-3.5 font-mono text-xs outline-none focus:border-indigo-500 dark:border-zinc-800 dark:bg-zinc-900"
        />
        <textarea
          value={output}
          readOnly
          rows={12}
          placeholder="Result..."
          className="w-full rounded-xl border border-zinc-200 bg-zinc-50 p-3.5 font-mono text-xs outline-none dark:border-zinc-800 dark:bg-zinc-900/60"
        />
      </div>
    </div>
  );
}
