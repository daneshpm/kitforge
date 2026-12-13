import { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';

function toLocalInput(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
}

export default function TimestampConverterTool() {
  const [nowSec, setNowSec] = useState(() => Math.floor(Date.now() / 1000));
  const [epochInput, setEpochInput] = useState(() => String(Math.floor(Date.now() / 1000)));
  const [dateInput, setDateInput] = useState(() => toLocalInput(new Date()));

  useEffect(() => {
    const id = setInterval(() => setNowSec(Math.floor(Date.now() / 1000)), 1000);
    return () => clearInterval(id);
  }, []);

  const parsedEpoch = (() => {
    const n = Number(epochInput.trim());
    if (!Number.isFinite(n) || epochInput.trim() === '') return null;
    // heuristic: >= 1e11 magnitude is milliseconds (covers dates after 1973 in ms), otherwise seconds
    const ms = Math.abs(n) >= 1e11 ? n : n * 1000;
    const d = new Date(ms);
    return Number.isNaN(d.getTime()) ? null : d;
  })();

  const parsedDateEpoch = (() => {
    if (!dateInput) return null;
    const d = new Date(dateInput);
    return Number.isNaN(d.getTime()) ? null : Math.floor(d.getTime() / 1000);
  })();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-indigo-200 bg-indigo-50/60 px-5 py-4 dark:border-indigo-900/50 dark:bg-indigo-950/30">
        <div>
          <div className="text-xs font-medium text-indigo-600 dark:text-indigo-400">Current Unix Epoch (Seconds)</div>
          <div className="font-mono text-2xl font-bold text-zinc-900 dark:text-zinc-50">{nowSec}</div>
        </div>
        <button
          type="button"
          onClick={() => setEpochInput(String(nowSec))}
          className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-indigo-700"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Use Current Time
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="space-y-3 rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/70">
          <h2 className="text-sm font-semibold">Unix Timestamp → Date</h2>
          <input
            type="text"
            value={epochInput}
            onChange={(e) => setEpochInput(e.target.value)}
            placeholder="Unix seconds or milliseconds"
            className="w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 font-mono text-sm dark:border-zinc-700 dark:bg-zinc-800"
          />
          {parsedEpoch ? (
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between rounded bg-zinc-50 px-3 py-2 dark:bg-zinc-800/60">
                <span className="text-zinc-500">ISO 8601 (UTC)</span>
                <span className="font-mono font-medium">{parsedEpoch.toISOString()}</span>
              </div>
              <div className="flex justify-between rounded bg-zinc-50 px-3 py-2 dark:bg-zinc-800/60">
                <span className="text-zinc-500">Local Time</span>
                <span className="font-mono font-medium">
                  {parsedEpoch.toLocaleString()} ({Intl.DateTimeFormat().resolvedOptions().timeZone})
                </span>
              </div>
              <div className="flex justify-between rounded bg-zinc-50 px-3 py-2 dark:bg-zinc-800/60">
                <span className="text-zinc-500">Milliseconds</span>
                <span className="font-mono font-medium">{parsedEpoch.getTime()}</span>
              </div>
            </div>
          ) : (
            <p className="text-xs text-red-500">Enter a valid numeric timestamp.</p>
          )}
        </div>

        <div className="space-y-3 rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/70">
          <h2 className="text-sm font-semibold">Local Date → Unix Timestamp</h2>
          <input
            type="datetime-local"
            step={1}
            value={dateInput}
            onChange={(e) => setDateInput(e.target.value)}
            className="w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 font-mono text-sm dark:border-zinc-700 dark:bg-zinc-800"
          />
          {parsedDateEpoch === null && <p className="text-xs text-red-500">Pick a valid date and time.</p>}
          {parsedDateEpoch !== null && (
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between rounded bg-zinc-50 px-3 py-2 dark:bg-zinc-800/60">
                <span className="text-zinc-500">Unix Seconds</span>
                <span className="font-mono font-semibold">{parsedDateEpoch}</span>
              </div>
              <div className="flex justify-between rounded bg-zinc-50 px-3 py-2 dark:bg-zinc-800/60">
                <span className="text-zinc-500">Unix Milliseconds</span>
                <span className="font-mono font-semibold">{parsedDateEpoch * 1000}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
