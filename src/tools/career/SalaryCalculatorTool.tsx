import { useState } from 'react';

export default function SalaryCalculatorTool() {
  // Keep raw strings so a field can be cleared while typing; parse (and clamp) for the maths.
  const [annualRaw, setAnnualRaw] = useState('110000');
  const [hoursRaw, setHoursRaw] = useState('40');
  const [weeksRaw, setWeeksRaw] = useState('52');

  const clamp = (raw: string, min: number, max: number, fallback: number) => {
    const n = Number(raw);
    if (raw.trim() === '' || !Number.isFinite(n)) return fallback;
    return Math.min(max, Math.max(min, n));
  };
  const annual = clamp(annualRaw, 0, 1e12, 0);
  const hoursPerWeek = clamp(hoursRaw, 1, 168, 40);
  const weeksPerYear = clamp(weeksRaw, 1, 52, 52);

  const hourly = annual / (hoursPerWeek * weeksPerYear);
  const daily = hourly * (hoursPerWeek / 5);
  const weekly = annual / weeksPerYear;
  const monthly = annual / 12;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="grid grid-cols-1 gap-4 rounded-xl border border-zinc-200 bg-white p-5 sm:grid-cols-3 dark:border-zinc-800 dark:bg-zinc-900/70">
        <div>
          <label htmlFor="sal-annual" className="text-xs text-zinc-500">Annual Salary ($)</label>
          <input
            id="sal-annual"
            type="number"
            min={0}
            value={annualRaw}
            onChange={(e) => setAnnualRaw(e.target.value)}
            className="mt-1 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm font-semibold dark:border-zinc-700 dark:bg-zinc-800"
          />
        </div>
        <div>
          <label htmlFor="sal-hours" className="text-xs text-zinc-500">Hours / Week</label>
          <input
            id="sal-hours"
            type="number"
            min={1}
            max={168}
            value={hoursRaw}
            onChange={(e) => setHoursRaw(e.target.value)}
            className="mt-1 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-800"
          />
        </div>
        <div>
          <label htmlFor="sal-weeks" className="text-xs text-zinc-500">Weeks / Year</label>
          <input
            id="sal-weeks"
            type="number"
            min={1}
            max={52}
            value={weeksRaw}
            onChange={(e) => setWeeksRaw(e.target.value)}
            className="mt-1 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-800"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          ['Hourly', hourly],
          ['Daily', daily],
          ['Weekly', weekly],
          ['Monthly', monthly],
        ].map(([label, val]) => (
          <div key={String(label)} className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/70">
            <div className="text-xs text-zinc-500">{label}</div>
            <div className="mt-1 text-xl font-bold text-indigo-600 dark:text-indigo-400">
              ${(val as number).toLocaleString(undefined, { maximumFractionDigits: 2 })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
