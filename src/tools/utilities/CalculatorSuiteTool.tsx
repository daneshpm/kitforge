import { useState } from 'react';
import ScientificCalculator from './ScientificCalculator';
import FinancialCalculator from './FinancialCalculator';

type Tab = 'scientific' | 'financial' | 'percentage' | 'aspect' | 'interest' | 'date' | 'random';

function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}

export default function CalculatorSuiteTool() {
  const [tab, setTab] = useState<Tab>('scientific');

  // Percentage
  const [pctVal, setPctVal] = useState(25);
  const [pctTotal, setPctTotal] = useState(240);

  // Aspect Ratio
  const [arW, setArW] = useState(1920);
  const [arH, setArH] = useState(1080);

  // Compound Interest
  const [principal, setPrincipal] = useState(10000);
  const [rate, setRate] = useState(7);
  const [years, setYears] = useState(10);

  // Date Diff
  const [dateA, setDateA] = useState('2026-01-01');
  const [dateB, setDateB] = useState('2026-12-31');

  // Random Number
  const [rngMin, setRngMin] = useState(1);
  const [rngMax, setRngMax] = useState(100);
  const [rngOut, setRngOut] = useState<number>(42);

  const arWi = Math.max(1, Math.round(arW));
  const arHi = Math.max(1, Math.round(arH));
  const g = gcd(arWi, arHi);
  const compoundFinal = principal * Math.pow(1 + rate / 100, years);
  const daysDiff = Math.round(
    Math.abs(Date.parse(`${dateB}T00:00:00Z`) - Date.parse(`${dateA}T00:00:00Z`)) / (1000 * 60 * 60 * 24)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {[
          ['scientific', 'Scientific'],
          ['financial', 'Financial'],
          ['percentage', 'Percentage'],
          ['aspect', 'Aspect Ratio'],
          ['interest', 'Compound Interest'],
          ['date', 'Date Difference'],
          ['random', 'Random Number'],
        ].map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id as Tab)}
            className={`rounded-xl px-4 py-2 text-xs font-semibold ${
              tab === id
                ? 'bg-indigo-600 text-white'
                : 'border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900/70">
        {tab === 'scientific' && <ScientificCalculator />}
        {tab === 'financial' && <FinancialCalculator />}

        {tab === 'percentage' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3 text-sm">
              <span>What is</span>
              <input
                type="number"
                value={pctVal}
                onChange={(e) => setPctVal(Number(e.target.value))}
                className="w-24 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 dark:border-zinc-700 dark:bg-zinc-800"
              />
              <span>% of</span>
              <input
                type="number"
                value={pctTotal}
                onChange={(e) => setPctTotal(Number(e.target.value))}
                className="w-28 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 dark:border-zinc-700 dark:bg-zinc-800"
              />
              <span>?</span>
            </div>
            <div className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">
              {((pctVal / 100) * pctTotal).toLocaleString(undefined, { maximumFractionDigits: 6 })}
            </div>
          </div>
        )}

        {tab === 'aspect' && (
          <div className="space-y-4">
            <div className="grid max-w-md grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-zinc-500">Width</label>
                <input
                  type="number"
                  min={1}
                  value={arW}
                  onChange={(e) => setArW(Number(e.target.value) || 1)}
                  className="mt-1 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 dark:border-zinc-700 dark:bg-zinc-800"
                />
              </div>
              <div>
                <label className="text-xs text-zinc-500">Height</label>
                <input
                  type="number"
                  min={1}
                  value={arH}
                  onChange={(e) => setArH(Number(e.target.value) || 1)}
                  className="mt-1 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 dark:border-zinc-700 dark:bg-zinc-800"
                />
              </div>
            </div>
            <div className="text-xl font-bold">
              Ratio: <span className="text-indigo-600 dark:text-indigo-400">{arWi / g}:{arHi / g}</span>{' '}
              <span className="text-sm font-normal text-zinc-500">({(arWi / arHi).toFixed(3)})</span>
            </div>
          </div>
        )}

        {tab === 'interest' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="text-xs text-zinc-500">Principal ($)</label>
                <input
                  type="number"
                  value={principal}
                  onChange={(e) => setPrincipal(Number(e.target.value))}
                  className="mt-1 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 dark:border-zinc-700 dark:bg-zinc-800"
                />
              </div>
              <div>
                <label className="text-xs text-zinc-500">Annual Rate (%)</label>
                <input
                  type="number"
                  step="0.1"
                  value={rate}
                  onChange={(e) => setRate(Number(e.target.value))}
                  className="mt-1 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 dark:border-zinc-700 dark:bg-zinc-800"
                />
              </div>
              <div>
                <label className="text-xs text-zinc-500">Years</label>
                <input
                  type="number"
                  value={years}
                  onChange={(e) => setYears(Number(e.target.value))}
                  className="mt-1 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 dark:border-zinc-700 dark:bg-zinc-800"
                />
              </div>
            </div>
            <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
              Final Balance: {Number.isFinite(compoundFinal) ? '$' + compoundFinal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '—'}
            </div>
          </div>
        )}

        {tab === 'date' && (
          <div className="space-y-4">
            <div className="grid max-w-lg grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-zinc-500">Start Date</label>
                <input
                  type="date"
                  value={dateA}
                  onChange={(e) => setDateA(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 dark:border-zinc-700 dark:bg-zinc-800"
                />
              </div>
              <div>
                <label className="text-xs text-zinc-500">End Date</label>
                <input
                  type="date"
                  value={dateB}
                  onChange={(e) => setDateB(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 dark:border-zinc-700 dark:bg-zinc-800"
                />
              </div>
            </div>
            <div className="text-xl font-bold text-indigo-600 dark:text-indigo-400">
              {Number.isFinite(daysDiff) ? `${daysDiff} days (${(daysDiff / 7).toFixed(1)} weeks)` : '—'}
            </div>
          </div>
        )}

        {tab === 'random' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <input
                type="number"
                value={rngMin}
                onChange={(e) => setRngMin(Number(e.target.value))}
                className="w-24 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 dark:border-zinc-700 dark:bg-zinc-800"
              />
              <span className="text-xs text-zinc-500">to</span>
              <input
                type="number"
                value={rngMax}
                onChange={(e) => setRngMax(Number(e.target.value))}
                className="w-24 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 dark:border-zinc-700 dark:bg-zinc-800"
              />
              <button
                type="button"
                onClick={() => {
                  let min = Math.ceil(rngMin);
                  let max = Math.floor(rngMax);
                  if (!Number.isFinite(min) || !Number.isFinite(max)) return;
                  if (min > max) [min, max] = [max, min];
                  const range = max - min + 1;
                  const limit = Math.floor(0x100000000 / range) * range;
                  const arr = new Uint32Array(1);
                  do crypto.getRandomValues(arr);
                  while (arr[0] >= limit);
                  setRngOut(min + (arr[0] % range));
                }}
                className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-700"
              >
                Roll
              </button>
            </div>
            <div className="font-mono text-3xl font-bold text-indigo-600 dark:text-indigo-400">{rngOut}</div>
          </div>
        )}
      </div>
    </div>
  );
}
