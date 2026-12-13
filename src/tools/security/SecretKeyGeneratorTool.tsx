import { useState } from 'react';
import { Check, Copy, RefreshCw } from 'lucide-react';
import { useCopy } from '../developer/useCopy';

function generateBytes(byteLength: number, format: 'hex' | 'base64' | 'prefix'): string {
  const bytes = new Uint8Array(byteLength);
  crypto.getRandomValues(bytes);
  if (format === 'hex') {
    return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  }
  const b64 = btoa(Array.from(bytes, (b) => String.fromCharCode(b)).join(''))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
  return format === 'prefix' ? `kf_live_${b64}` : b64;
}

export default function SecretKeyGeneratorTool() {
  const [byteLen, setByteLen] = useState(32);
  const [format, setFormat] = useState<'hex' | 'base64' | 'prefix'>('hex');
  const [secret, setSecret] = useState(() => generateBytes(32, 'hex'));
  const { copied, failed, copy } = useCopy();

  const regen = () => setSecret(generateBytes(byteLen, format));

  const handleCopy = () => {
    void copy(secret);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/70">
        <select
          value={byteLen}
          onChange={(e) => {
            const n = Number(e.target.value);
            setByteLen(n);
            setSecret(generateBytes(n, format));
          }}
          className="rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-800"
        >
          <option value={16}>128-bit (16 bytes)</option>
          <option value={32}>256-bit (32 bytes)</option>
          <option value={64}>512-bit (64 bytes)</option>
        </select>

        <select
          value={format}
          onChange={(e) => {
            const f = e.target.value as typeof format;
            setFormat(f);
            setSecret(generateBytes(byteLen, f));
          }}
          className="rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-800"
        >
          <option value="hex">Hexadecimal</option>
          <option value="base64">Base64URL</option>
          <option value="prefix">API Key (kf_live_...)</option>
        </select>

        <button
          type="button"
          onClick={regen}
          className="ml-auto inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-700"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Generate Key
        </button>
      </div>

      <div className="flex items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
        <code className="break-all font-mono text-xs font-semibold">{secret}</code>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium dark:border-zinc-700"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? 'Copied' : failed ? 'Copy failed' : 'Copy'}
        </button>
      </div>
    </div>
  );
}
