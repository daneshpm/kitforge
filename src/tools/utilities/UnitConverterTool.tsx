import { useState } from 'react';

type UnitGroup = 'length' | 'weight' | 'temperature' | 'data';

const UNIT_FACTORS: Record<Exclude<UnitGroup, 'temperature'>, Record<string, number>> = {
  length: { Meter: 1, Kilometer: 1000, Centimeter: 0.01, Millimeter: 0.001, Mile: 1609.344, Yard: 0.9144, Foot: 0.3048, Inch: 0.0254 },
  weight: { Kilogram: 1, Gram: 0.001, Milligram: 1e-6, Pound: 0.45359237, Ounce: 0.0283495231, 'Metric Ton': 1000 },
  data: { Byte: 1, KB: 1024, MB: 1024 ** 2, GB: 1024 ** 3, TB: 1024 ** 4, Bit: 0.125 },
};

const TEMP_UNITS = ['Celsius', 'Fahrenheit', 'Kelvin'];

function convertTemp(val: number, from: string, to: string): number {
  let c = val;
  if (from === 'Fahrenheit') c = (val - 32) * (5 / 9);
  else if (from === 'Kelvin') c = val - 273.15;

  if (to === 'Fahrenheit') return c * (9 / 5) + 32;
  if (to === 'Kelvin') return c + 273.15;
  return c;
}

export default function UnitConverterTool() {
  const [group, setGroup] = useState<UnitGroup>('length');
  const [amount, setAmount] = useState(1);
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
        {(['length', 'weight', 'temperature', 'data'] as const).map((g) => (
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
            value={amount}
            onChange={(e) => setAmount(Number(e.target.value))}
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
          <label className="text-xs text-zinc-500">To</label>
          <div className="rounded-lg border border-zinc-200 bg-zinc-100 px-3 py-2 text-lg font-bold text-indigo-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-indigo-400">
            {Number.isFinite(result) ? Number(result.toFixed(6)) : '—'}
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
