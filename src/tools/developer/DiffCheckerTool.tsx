import { useMemo, useState } from 'react';
import { diffLines } from 'diff';

export default function DiffCheckerTool() {
  const [left, setLeft] = useState('const app = "KitForge";\nconst mode = "cloud";\nconst version = 1;');
  const [right, setRight] = useState('const app = "KitForge";\nconst mode = "local-first";\nconst version = 2;\nconst offline = true;');

  const [ignoreWs, setIgnoreWs] = useState(false);

  const parts = useMemo(
    () => diffLines(left, right, { ignoreNewlineAtEof: true, ignoreWhitespace: ignoreWs }),
    [left, right, ignoreWs]
  );
  const stats = useMemo(() => {
    let added = 0;
    let removed = 0;
    for (const p of parts) {
      const n = p.value === '' ? 0 : p.value.replace(/\n$/, '').split('\n').length;
      if (p.added) added += n;
      else if (p.removed) removed += n;
    }
    return { added, removed };
  }, [parts]);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-zinc-500">Original Text</label>
          <textarea
            value={left}
            onChange={(e) => setLeft(e.target.value)}
            rows={10}
            spellCheck={false}
            className="w-full rounded-xl border border-zinc-200 bg-white p-3.5 font-mono text-xs outline-none focus:border-indigo-500 dark:border-zinc-800 dark:bg-zinc-900"
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-zinc-500">Modified Text</label>
          <textarea
            value={right}
            onChange={(e) => setRight(e.target.value)}
            rows={10}
            spellCheck={false}
            className="w-full rounded-xl border border-zinc-200 bg-white p-3.5 font-mono text-xs outline-none focus:border-indigo-500 dark:border-zinc-800 dark:bg-zinc-900"
          />
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 px-4 py-2 text-xs font-semibold text-zinc-500 dark:border-zinc-800">
          <span>
            Line Diff Output ({stats.added} added, {stats.removed} removed)
          </span>
          <label className="flex items-center gap-1.5 font-medium">
            <input type="checkbox" checked={ignoreWs} onChange={(e) => setIgnoreWs(e.target.checked)} />
            Ignore whitespace
          </label>
        </div>
        {stats.added === 0 && stats.removed === 0 && (
          <p className="px-4 py-2 text-xs text-emerald-600">{left || right ? 'No differences found.' : 'Enter text to compare.'}</p>
        )}
        <pre className="max-h-96 overflow-auto p-3 font-mono text-xs leading-relaxed">
          {parts.map((part, idx) => (
            <div
              key={idx}
              className={
                part.added
                  ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300'
                  : part.removed
                  ? 'bg-red-50 text-red-800 dark:bg-red-950/50 dark:text-red-300'
                  : 'text-zinc-600 dark:text-zinc-400'
              }
            >
              {part.value
                .split('\n')
                .filter((line, i, arr) => i < arr.length - 1 || line !== '')
                .map((line, lIdx) => (
                  <div key={lIdx} className="px-2 py-0.5">
                    <span className="mr-3 inline-block w-3 select-none opacity-60">
                      {part.added ? '+' : part.removed ? '-' : ' '}
                    </span>
                    {line}
                  </div>
                ))}
            </div>
          ))}
        </pre>
      </div>
    </div>
  );
}
