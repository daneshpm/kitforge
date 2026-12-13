import { useMemo, useState } from 'react';
import { CopyBtn, ErrorMsg, Field, SelectField, cardCls, inputCls } from '../utilkit/kit';
import { CURRENCIES, amountToWords, cap, fromRoman, numberToWords, toRoman } from '../utilkit/words';

export type NumWordsMode = 'number-words' | 'amount-words' | 'roman';

export default function NumberWordsTool({ mode = 'number-words' }: { mode?: NumWordsMode }) {
  const [val, setVal] = useState(mode === 'roman' ? '2026' : mode === 'amount-words' ? '1234.56' : '1234567.89');
  const [indian, setIndian] = useState(false);
  const [cur, setCur] = useState('USD');
  const [style, setStyle] = useState<'words' | 'fraction'>('fraction');
  const [casing, setCasing] = useState<'lower' | 'title'>('lower');

  const res = useMemo(() => {
    try {
      if (mode === 'roman') {
        const t = val.trim();
        return { out: /^\d+$/.test(t) ? toRoman(Number(t)) : String(fromRoman(t)), err: null };
      }
      if (mode === 'amount-words') return { out: amountToWords(val, cur, style), err: null };
      const w = numberToWords(val, indian);
      return { out: casing === 'title' ? cap(w) : w, err: null };
    } catch (e) {
      return { out: '', err: (e as Error).message };
    }
  }, [mode, val, indian, cur, style, casing]);

  return (
    <div className="space-y-4">
      <div className={`${cardCls} grid gap-3 sm:grid-cols-2`}>
        <Field label={mode === 'roman' ? 'Number or Roman numeral' : mode === 'amount-words' ? 'Amount' : 'Number'}>
          <input className={inputCls} value={val} onChange={(e) => setVal(e.target.value)} data-testid="num-in" />
        </Field>
        {mode === 'amount-words' && (
          <>
            <SelectField label="Currency" value={cur} onChange={setCur} options={Object.keys(CURRENCIES)} />
            <SelectField label="Cents style" value={style} onChange={setStyle} options={[{ value: 'fraction', label: 'Cheque fraction (56/100)' }, { value: 'words', label: 'In words' }]} />
          </>
        )}
        {mode === 'number-words' && (
          <>
            <SelectField label="Casing" value={casing} onChange={setCasing} options={['lower', 'title']} />
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={indian} onChange={(e) => setIndian(e.target.checked)} /> Indian system (lakh, crore)</label>
          </>
        )}
      </div>
      <ErrorMsg msg={res.err} />
      {res.out && (
        <div className={`${cardCls} flex items-start justify-between gap-3`}>
          <div className="text-lg font-medium" data-testid="words-out">{res.out}</div>
          <CopyBtn text={res.out} />
        </div>
      )}
    </div>
  );
}
