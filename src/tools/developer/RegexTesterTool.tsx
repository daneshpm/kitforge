import { useEffect, useState } from 'react';
import type { RegexMatch, RegexRequest, RegexResponse } from './regexWorker';

const PRESETS = [
  { label: 'Email', pattern: '[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}' },
  { label: 'URL', pattern: 'https?:\\/\\/[^\\s]+' },
  { label: 'IPv4', pattern: '\\b(?:\\d{1,3}\\.){3}\\d{1,3}\\b' },
  { label: 'Hex Color', pattern: '#(?:[0-9a-fA-F]{3}){1,2}\\b' },
];

const MAX_MATCHES = 2000;
const TIMEOUT_MS = 2000;
const TIMEOUT_MESSAGE =
  'Pattern too slow (catastrophic backtracking): matching was stopped after 2 seconds. Simplify nested quantifiers such as (a+)+.';

interface Analysis {
  matches: RegexMatch[];
  error: string | null;
  segments: { text: string; match: boolean }[];
  truncated: boolean;
}

export default function RegexTesterTool() {
  const [pattern, setPattern] = useState('\\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}\\b');
  const [flags, setFlags] = useState('g');
  const [testText, setTestText] = useState(
    'Contact support@kitforge.local or dev-team@example.org for details. Invalid: user@domain'
  );

  const [workerResult, setAnalysis] = useState<Analysis>({
    matches: [],
    error: null,
    segments: [{ text: testText, match: false }],
    truncated: false,
  });
  const [running, setRunning] = useState(false);
  const analysis: Analysis = pattern
    ? workerResult
    : { matches: [], error: null, segments: [{ text: testText, match: false }], truncated: false };

  useEffect(() => {
    if (!pattern) return;
    const plain = [{ text: testText, match: false }];
    let worker: Worker | null = null;
    let timeout: ReturnType<typeof setTimeout> | undefined;
    const start = setTimeout(() => {
      setRunning(true);
      worker = new Worker(new URL('./regexWorker.ts', import.meta.url), { type: 'module' });
      const finish = (next: Analysis) => {
        clearTimeout(timeout);
        worker?.terminate();
        worker = null;
        setRunning(false);
        setAnalysis(next);
      };
      timeout = setTimeout(
        () => finish({ matches: [], error: TIMEOUT_MESSAGE, segments: plain, truncated: false }),
        TIMEOUT_MS
      );
      worker.onmessage = (ev: MessageEvent<RegexResponse>) => {
        const r = ev.data;
        if (r.ok) finish({ matches: r.matches, error: null, segments: r.segments, truncated: r.truncated });
        else finish({ matches: [], error: r.error, segments: plain, truncated: false });
      };
      worker.onerror = () =>
        finish({ matches: [], error: 'The regex worker failed to run.', segments: plain, truncated: false });
      worker.postMessage({ id: 0, pattern, flags, text: testText, maxMatches: MAX_MATCHES } satisfies RegexRequest);
    }, 150);
    return () => {
      clearTimeout(start);
      clearTimeout(timeout);
      worker?.terminate();
    };
  }, [pattern, flags, testText]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-zinc-200 bg-white p-3.5 dark:border-zinc-800 dark:bg-zinc-900/70">
        <span className="font-mono text-sm text-zinc-400">/</span>
        <input
          type="text"
          value={pattern}
          onChange={(e) => setPattern(e.target.value)}
          placeholder="Regular expression..."
          className="min-w-[220px] flex-1 bg-transparent font-mono text-sm outline-none"
        />
        <span className="font-mono text-sm text-zinc-400">/</span>
        <input
          type="text"
          value={flags}
          onChange={(e) => setFlags(e.target.value.replace(/[^gimsuy]/g, ''))}
          placeholder="gim"
          className="w-16 rounded-lg border border-zinc-200 bg-zinc-50 px-2 py-1 font-mono text-xs outline-none dark:border-zinc-700 dark:bg-zinc-800"
        />
        <div className="flex flex-wrap gap-1.5">
          {PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => setPattern(p.pattern)}
              className="rounded-md bg-zinc-100 px-2 py-1 text-[11px] font-medium text-zinc-700 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300"
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {analysis.error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-xs text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">
          {analysis.error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-zinc-500">Test String</label>
          <textarea
            value={testText}
            onChange={(e) => setTestText(e.target.value)}
            rows={10}
            className="w-full rounded-xl border border-zinc-200 bg-white p-3.5 font-mono text-xs leading-relaxed outline-none focus:border-indigo-500 dark:border-zinc-800 dark:bg-zinc-900"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-zinc-500">
            Highlighted Matches ({running ? 'running…' : analysis.matches.length})
          </label>
          <div className="min-h-[220px] whitespace-pre-wrap rounded-xl border border-zinc-200 bg-zinc-50 p-3.5 font-mono text-xs leading-relaxed dark:border-zinc-800 dark:bg-zinc-900/60">
            {analysis.segments.map((seg, i) =>
              seg.match ? (
                <mark
                  key={i}
                  className="rounded bg-indigo-200/80 px-0.5 text-indigo-950 dark:bg-indigo-700/60 dark:text-indigo-100"
                >
                  {seg.text}
                </mark>
              ) : (
                <span key={i}>{seg.text}</span>
              )
            )}
          </div>
        </div>
      </div>

      {analysis.matches.length > 0 && (
        <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/70">
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-zinc-400">Match Details</h3>
          <div className="max-h-48 overflow-y-auto">
            <table className="w-full text-left font-mono text-xs">
              <thead>
                <tr className="border-b border-zinc-200 text-zinc-500 dark:border-zinc-800">
                  <th className="py-1.5 pr-3">#</th>
                  <th className="py-1.5 pr-3">Index</th>
                  <th className="py-1.5 pr-3">Match</th>
                  <th className="py-1.5">Groups</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/70">
                {analysis.matches.map((m, idx) => (
                  <tr key={idx}>
                    <td className="py-1.5 pr-3 text-zinc-400">{idx + 1}</td>
                    <td className="py-1.5 pr-3">{m.index}</td>
                    <td className="py-1.5 pr-3 font-semibold text-indigo-600 dark:text-indigo-400">{m.value}</td>
                    <td className="py-1.5 text-zinc-500">{m.groups.length ? m.groups.join(', ') : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
