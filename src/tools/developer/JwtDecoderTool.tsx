import { useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';

const SAMPLE_JWT =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c2VyXzEyMzQ1IiwibmFtZSI6IkFkYSBMb3ZlbGFjZSIsInJvbGUiOiJhZG1pbiIsImlhdCI6MTc2MDAwMDAwMCwiZXhwIjoxOTAwMDAwMDAwfQ.signature_placeholder';

function decodeBase64Url(part: string): string {
  const padded = part.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(part.length / 4) * 4, '=');
  const bin = atob(padded);
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export default function JwtDecoderTool() {
  const [token, setToken] = useState(SAMPLE_JWT);

  const decoded = useMemo(() => {
    const parts = token.trim().split('.');
    if (parts.length !== 3) {
      return { error: 'A valid JWT must have 3 dot-separated segments (header.payload.signature).' };
    }
    try {
      const header = JSON.parse(decodeBase64Url(parts[0]));
      const payload = JSON.parse(decodeBase64Url(parts[1]));
      const exp = typeof payload.exp === 'number' ? new Date(payload.exp * 1000) : null;
      const isExpired = exp ? exp.getTime() < Date.now() : false;
      return { header, payload, signature: parts[2], exp, isExpired, error: null };
    } catch {
      return { error: 'Could not decode Base64URL JSON segments.' };
    }
  }, [token]);

  return (
    <div className="space-y-5">
      <div className="space-y-1.5">
        <label className="text-xs font-medium text-zinc-500">Encoded JWT</label>
        <textarea
          value={token}
          onChange={(e) => setToken(e.target.value)}
          rows={4}
          spellCheck={false}
          placeholder="Paste JWT here..."
          className="w-full rounded-xl border border-zinc-200 bg-white p-3.5 font-mono text-xs break-all outline-none focus:border-indigo-500 dark:border-zinc-800 dark:bg-zinc-900"
        />
      </div>

      {decoded.error ? (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {decoded.error}
        </div>
      ) : (
        <div className="space-y-4">
          {decoded.exp && (
            <div
              className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-medium ${
                decoded.isExpired
                  ? 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-300'
                  : 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-300'
              }`}
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              {decoded.isExpired ? 'Expired on ' : 'Valid until '}
              {decoded.exp.toISOString()}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/70">
              <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                Header
              </div>
              <pre className="overflow-x-auto font-mono text-xs text-zinc-800 dark:text-zinc-200">
                {JSON.stringify(decoded.header, null, 2)}
              </pre>
            </div>
            <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/70">
              <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                Payload (Claims)
              </div>
              <pre className="overflow-x-auto font-mono text-xs text-zinc-800 dark:text-zinc-200">
                {JSON.stringify(decoded.payload, null, 2)}
              </pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
