import { useMemo, useState } from 'react';
import { CALC_SPECS } from '../utilkit/calcSpecs';
import { ErrorMsg, Field, NumField, SelectField, Stat, cardCls, inputCls } from '../utilkit/kit';

export default function CalcSpecTool({ preset }: { preset: string }) {
  const spec = CALC_SPECS[preset];
  const [vals, setVals] = useState<Record<string, number | string>>(() => Object.fromEntries(spec.fields.map((f) => [f.key, f.def])));
  const res = useMemo(() => spec.compute(vals), [spec, vals]);
  return (
    <div className="space-y-4">
      <div className={`${cardCls} grid gap-3 sm:grid-cols-2`}>
        {spec.fields.map((f) =>
          f.options ? (
            <SelectField key={f.key} label={f.label} value={String(vals[f.key])} options={f.options} onChange={(v) => setVals({ ...vals, [f.key]: v })} />
          ) : typeof f.def === 'number' ? (
            <NumField key={f.key} label={f.label} value={vals[f.key] as number} min={f.min} hint={f.hint} onChange={(x) => setVals({ ...vals, [f.key]: x })} />
          ) : (
            <Field key={f.key} label={f.label}><input className={inputCls} value={String(vals[f.key])} onChange={(e) => setVals({ ...vals, [f.key]: e.target.value })} /></Field>
          ),
        )}
      </div>
      {typeof res === 'string' ? (
        <ErrorMsg msg={res} />
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {res.map(([l, v, big]) => (
            <div key={l} className={big ? 'col-span-2 sm:col-span-3' : ''}>
              <Stat label={l} value={v} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
