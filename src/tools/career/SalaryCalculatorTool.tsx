import { useState } from 'react';

export default function SalaryCalculatorTool() {
  const [annual, setAnnual] = useState(110000);
  const [hoursPerWeek, setHoursPerWeek] = useState(40);
  const [weeksPerYear, setWeeksPerYear] = useState(52);

  const totalHours = Math.max(1, hoursPerWeek * weeksPerYear);
  const hourly = annual / totalHours;
  const daily = hourly * (hoursPerWeek / 5);
  const weekly = annual / Math.max(1, weeksPerYear);
  const monthly = annual / 12;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="grid grid-cols-1 gap-4 rounded-xl border border-zinc-200 bg-white p-5 sm:grid-cols-3 dark:border-zinc-800 dark:bg-zinc-900/70">
        <div>
          <label className="text-xs text-zinc-500">Annual Salary ($)</label>
          <input
            type="number"
            min={0}
            value={annual}
            onChange={(e) => setAnnual(Number(e.target.value) || 0)}
            className="mt-1 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm font-semibold dark:border-zinc-700 dark:bg-zinc-800"
          />
        </div>
        <div>
          <label className="text-xs text-zinc-500">Hours / Week</label>
          <input
            type="number"
            min={1}
            max={168}
            value={hoursPerWeek}
            onChange={(e) => setHoursPerWeek(Number(e.target.value) || 40)}
            className="mt-1 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-800"
          />
        </div>
        <div>
          <label className="text-xs text-zinc-500">Weeks / Year</label>
          <input
            type="number"
            min={1}
            max={52}
            value={weeksPerYear}
            onChange={(e) => setWeeksPerYear(Number(e.target.value) || 52)}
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
