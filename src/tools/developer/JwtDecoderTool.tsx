import { useEffect, useMemo, useState } from 'react';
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
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 15000);
    return () => clearInterval(id);
  }, []);

  const decoded = useMemo(() => {
    const parts = token
      .trim()
      .replace(/^bearer\s+/i, '')
      .replace(/\s+/g, '')
      .split('.');
    if (parts.length !== 3) {
      return { error: 'A valid JWT must have 3 dot-separated segments (header.payload.signature).' };
    }
    try {
      const header = JSON.parse(decodeBase64Url(parts[0]));
      const payload = JSON.parse(decodeBase64Url(parts[1]));
      if (header === null || typeof header !== 'object' || payload === null || typeof payload !== 'object') {
        return { error: 'Header and payload must be JSON objects.' };
      }
      const toDate = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? new Date(v * 1000) : null);
      const exp = toDate(payload.exp);
      const nbf = toDate(payload.nbf);
      const iat = toDate(payload.iat);
      const valid = (d: Date | null) => (d && !Number.isNaN(d.getTime()) ? d : null);
      return {
        header,
        payload,
        signature: parts[2],
        exp: valid(exp),
        nbf: valid(nbf),
        iat: valid(iat),
        error: null,
      };
    } catch {
      return { error: 'Could not decode Base64URL JSON segments.' };
    }
  }, [token]);

  const isExpired = decoded.exp ? decoded.exp.getTime() < now : false;
  const notYetValid = decoded.nbf ? decoded.nbf.getTime() > now : false;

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
          {notYetValid && decoded.nbf && (
            <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs font-medium text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-300">
              <AlertCircle className="h-4 w-4 shrink-0" />
              Not valid before {decoded.nbf.toISOString()}
            </div>
          )}
          {decoded.exp && (
            <div
              className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-medium ${
                isExpired
                  ? 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-300'
                  : 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-300'
              }`}
            >
              {isExpired ? <AlertCircle className="h-4 w-4 shrink-0" /> : <CheckCircle2 className="h-4 w-4 shrink-0" />}
              {isExpired ? 'Expired on ' : 'Valid until '}
              {decoded.exp.toISOString()}
            </div>
          )}

          {decoded.iat && <p className="text-xs text-zinc-500">Issued at {decoded.iat.toISOString()}</p>}
          <p className="text-xs text-zinc-500">The signature is not verified; decoding happens locally.</p>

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
