import { useState } from 'react';
import { TEMP_UNITS, UNIT_FACTORS, convertTemp, type UnitGroup } from './unitHelpers';

export default function UnitConverterTool() {
  const [group, setGroup] = useState<UnitGroup>('length');
  const [amount, setAmount] = useState(1);
  const [amountText, setAmountText] = useState('1');
  const [fromUnit, setFromUnit] = useState('Meter');
  const [toUnit, setToUnit] = useState('Foot');

  const units = group === 'temperature' ? TEMP_UNITS : Object.keys(UNIT_FACTORS[group]);

  const switchGroup = (g: UnitGroup) => {
    setGroup(g);
    const list = g === 'temperature' ? TEMP_UNITS : Object.keys(UNIT_FACTORS[g]);
    setFromUnit(list[0]);
    setToUnit(list[1] ?? list[0]);
  };

  const result =
    group === 'temperature'
      ? convertTemp(amount, fromUnit, toUnit)
      : (amount * (UNIT_FACTORS[group][fromUnit] ?? 1)) / (UNIT_FACTORS[group][toUnit] ?? 1);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {(['length', 'weight', 'temperature', 'area', 'volume', 'speed', 'time', 'data'] as const).map((g) => (
          <button
            key={g}
            type="button"
            onClick={() => switchGroup(g)}
            className={`rounded-xl px-4 py-2 text-xs font-semibold capitalize ${
              group === g
                ? 'bg-indigo-600 text-white'
                : 'border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900'
            }`}
          >
            {g}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 rounded-xl border border-zinc-200 bg-white p-6 sm:grid-cols-2 dark:border-zinc-800 dark:bg-zinc-900/70">
        <div className="space-y-2">
          <label className="text-xs text-zinc-500">From</label>
          <input
            type="number"
            value={amountText}
            onChange={(e) => {
              setAmountText(e.target.value);
              setAmount(e.target.value.trim() === '' ? NaN : Number(e.target.value));
            }}
            className="w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-lg font-semibold dark:border-zinc-700 dark:bg-zinc-800"
          />
          <select
            value={fromUnit}
            onChange={(e) => setFromUnit(e.target.value)}
            className="w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-800"
          >
            {units.map((u) => (
              <option key={u} value={u}>
                {u}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <label className="flex items-center justify-between text-xs text-zinc-500">
            <span>To</span>
            <button
              type="button"
              onClick={() => {
                setFromUnit(toUnit);
                setToUnit(fromUnit);
              }}
              className="rounded border border-zinc-200 px-2 py-0.5 hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
            >
              Swap
            </button>
          </label>
          <div className="rounded-lg border border-zinc-200 bg-zinc-100 px-3 py-2 text-lg font-bold text-indigo-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-indigo-400">
            {Number.isFinite(result) ? Number(result.toPrecision(10)).toLocaleString(undefined, { maximumSignificantDigits: 10 }) : '—'}
          </div>
          <select
            value={toUnit}
            onChange={(e) => setToUnit(e.target.value)}
            className="w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-800"
          >
            {units.map((u) => (
              <option key={u} value={u}>
                {u}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}
