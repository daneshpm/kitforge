import { useRef, useState } from 'react';
import { evaluate, formatResult, type AngleMode } from './calcParser';

const inputCls =
  'w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 font-mono text-sm dark:border-zinc-700 dark:bg-zinc-800';
const keyCls =
  'rounded-lg border border-zinc-200 bg-white px-2 py-2 text-xs font-semibold hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:hover:bg-zinc-800';

// [label, text inserted]
const KEYS: [string, string][][] = [
  [['sin', 'sin('], ['cos', 'cos('], ['tan', 'tan('], ['ln', 'ln('], ['log', 'log(']],
  [['asin', 'asin('], ['acos', 'acos('], ['atan', 'atan('], ['√', 'sqrt('], ['x!', '!']],
  [['(', '('], [')', ')'], ['^', '^'], ['π', 'pi'], ['e', 'e']],
  [['7', '7'], ['8', '8'], ['9', '9'], ['÷', '/'], ['%', '%']],
  [['4', '4'], ['5', '5'], ['6', '6'], ['×', '*'], ['ans', 'ans']],
  [['1', '1'], ['2', '2'], ['3', '3'], ['-', '-'], ['M', 'm']],
  [['0', '0'], ['.', '.'], ['x²', '^2'], ['+', '+']],
];

export default function ScientificCalculator() {
  const [expr, setExpr] = useState('sqrt(144) + 2^3 * (5 - 1)');
  const [angle, setAngle] = useState<AngleMode>('deg');
  const [ans, setAns] = useState(0);
  const [mem, setMem] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<string | null>(null);
  const [history, setHistory] = useState<{ expr: string; result: string }[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  const insert = (text: string) => {
    const el = inputRef.current;
    const start = el?.selectionStart ?? expr.length;
    const end = el?.selectionEnd ?? expr.length;
    setExpr(expr.slice(0, start) + text + expr.slice(end));
    requestAnimationFrame(() => {
      el?.focus();
      el?.setSelectionRange(start + text.length, start + text.length);
    });
  };

  const run = () => {
    try {
      const v = evaluate(expr, { angle, ans, mem });
      const out = formatResult(v);
      setResult(out);
      setError(null);
      setAns(v);
      setHistory((h) => [{ expr, result: out }, ...h].slice(0, 30));
    } catch (e) {
      setResult(null);
      setError(e instanceof Error ? e.message : 'Invalid expression');
    }
  };

  const memOp = (op: 'M+' | 'M-' | 'MC' | 'MR') => {
    if (op === 'MC') return setMem(0);
    if (op === 'MR') return insert('m');
    try {
      const v = result !== null ? ans : evaluate(expr, { angle, ans, mem });
      setMem(op === 'M+' ? mem + v : mem - v);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Invalid expression');
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <div className="space-y-3 lg:col-span-2">
        <div className="flex items-center gap-2">
          <input
            ref={inputRef}
            type="text"
            value={expr}
            aria-label="Expression"
            onChange={(e) => setExpr(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') run();
            }}
            placeholder="e.g. sin(30) + 2^3"
            className={inputCls}
          />
          <button
            type="button"
            onClick={run}
            className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-700"
          >
            =
          </button>
        </div>

        <div className="min-h-[2.5rem] font-mono text-2xl font-bold" data-testid="sci-result">
          {error ? (
            <span className="text-sm font-normal text-red-600">{error}</span>
          ) : (
            <span className="text-indigo-600 dark:text-indigo-400">{result ?? ''}</span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <div className="inline-flex overflow-hidden rounded-lg border border-zinc-200 dark:border-zinc-700">
            {(['deg', 'rad'] as AngleMode[]).map((a) => (
              <button
                key={a}
                type="button"
                onClick={() => setAngle(a)}
                className={`px-3 py-1.5 font-semibold uppercase ${
                  angle === a ? 'bg-indigo-600 text-white' : 'bg-white dark:bg-zinc-900'
                }`}
              >
                {a}
              </button>
            ))}
          </div>
          {(['MC', 'MR', 'M+', 'M-'] as const).map((m) => (
            <button key={m} type="button" onClick={() => memOp(m)} className={keyCls}>
              {m}
            </button>
          ))}
          <button type="button" onClick={() => { setExpr(''); setResult(null); setError(null); }} className={keyCls}>
            C
          </button>
          <button type="button" onClick={() => setExpr((s) => s.slice(0, -1))} className={keyCls}>
            {'⌫'}
          </button>
          <span className="text-zinc-500">
            ans = {formatResult(ans)} | M = {formatResult(mem)}
          </span>
        </div>

        <div className="grid max-w-md grid-cols-5 gap-1.5">
          {KEYS.flat().map(([label, text]) => (
            <button key={label} type="button" onClick={() => insert(text)} className={keyCls}>
              {label}
            </button>
          ))}
        </div>
        <p className="text-[11px] text-zinc-500">
          Supports + - * / % ^, parentheses, !, sqrt, cbrt, sin/cos/tan (and asin/acos/atan), ln, log, exp, abs, pi, e,
          ans, m. Implicit multiplication like 2pi works. Press Enter to evaluate.
        </p>
      </div>

      <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/70">
        <div className="mb-2 flex items-center justify-between">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">History</h3>
          {history.length > 0 && (
            <button type="button" onClick={() => setHistory([])} className="text-xs text-indigo-600 hover:underline">
              Clear
            </button>
          )}
        </div>
        {history.length === 0 ? (
          <p className="text-xs text-zinc-400">Evaluated expressions appear here.</p>
        ) : (
          <ul className="max-h-72 space-y-1 overflow-y-auto font-mono text-xs">
            {history.map((h, i) => (
              <li key={i}>
                <button
                  type="button"
                  onClick={() => setExpr(h.expr)}
                  className="w-full rounded px-2 py-1 text-left hover:bg-zinc-100 dark:hover:bg-zinc-800"
                >
                  <span className="text-zinc-500">{h.expr}</span>
                  <span className="block font-semibold text-indigo-600 dark:text-indigo-400">= {h.result}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
