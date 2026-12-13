import { useState } from 'react';
import { cagr, compoundInterest, loanEmi, roi, simpleInterest, sipFutureValue } from './financeMath';

type Sub = 'loan' | 'interest' | 'sip' | 'roi';

const inputCls =
  'mt-1 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 dark:border-zinc-700 dark:bg-zinc-800';
const money = (n: number) => n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function Field({
  label,
  value,
  onChange,
  step,
}: {
  label: string;
  value: number;
  onChange: (n: number) => void;
  step?: string;
}) {
  return (
    <div>
      <label className="text-xs text-zinc-500">{label}</label>
      <input
        type="number"
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className={inputCls}
      />
    </div>
  );
}

function Stat({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="rounded-lg border border-zinc-200 p-3 dark:border-zinc-800">
      <div className="text-[11px] uppercase tracking-wider text-zinc-400">{label}</div>
      <div
        className={`mt-0.5 text-lg font-bold ${accent ? 'text-emerald-600 dark:text-emerald-400' : ''}`}
        data-testid={`fin-${label.toLowerCase().replace(/[^a-z]+/g, '-')}`}
      >
        {value}
      </div>
    </div>
  );
}

export default function FinancialCalculator() {
  const [sub, setSub] = useState<Sub>('loan');

  const [loanP, setLoanP] = useState(500000);
  const [loanR, setLoanR] = useState(8.5);
  const [loanN, setLoanN] = useState(20);
  const [loanUnit, setLoanUnit] = useState<'years' | 'months'>('years');

  const [siP, setSiP] = useState(10000);
  const [siR, setSiR] = useState(5);
  const [siY, setSiY] = useState(3);
  const [siComp, setSiComp] = useState(12);

  const [sipAmt, setSipAmt] = useState(5000);
  const [sipR, setSipR] = useState(12);
  const [sipY, setSipY] = useState(10);
  const [sipStart, setSipStart] = useState(false);

  const [roiA, setRoiA] = useState(1000);
  const [roiB, setRoiB] = useState(2000);
  const [roiY, setRoiY] = useState(5);

  const months = loanUnit === 'years' ? Math.round(loanN * 12) : Math.round(loanN);
  const loan = loanEmi(loanP, loanR, months);
  const simple = simpleInterest(siP, siR, siY);
  const comp = compoundInterest(siP, siR, siY, siComp);
  const sip = sipFutureValue(sipAmt, sipR, sipY, sipStart);
  const roiPct = roi(roiA, roiB);
  const cagrPct = cagr(roiA, roiB, roiY);

  const tabs: [Sub, string][] = [
    ['loan', 'Loan / EMI'],
    ['interest', 'Simple vs Compound'],
    ['sip', 'SIP / Recurring Deposit'],
    ['roi', 'ROI / CAGR'],
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {tabs.map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setSub(id)}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
              sub === id
                ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                : 'border border-zinc-200 dark:border-zinc-700'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {sub === 'loan' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
            <Field label="Loan amount" value={loanP} onChange={setLoanP} />
            <Field label="Annual rate (%)" value={loanR} onChange={setLoanR} step="0.1" />
            <Field label="Tenure" value={loanN} onChange={setLoanN} />
            <div>
              <label className="text-xs text-zinc-500">Tenure unit</label>
              <select
                value={loanUnit}
                onChange={(e) => setLoanUnit(e.target.value as 'years' | 'months')}
                className={inputCls}
              >
                <option value="years">Years</option>
                <option value="months">Months</option>
              </select>
            </div>
          </div>
          {loan ? (
            <>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <Stat label="Monthly EMI" value={money(loan.emi)} accent />
                <Stat label="Total interest" value={money(loan.totalInterest)} />
                <Stat label="Total payment" value={money(loan.totalPayment)} />
              </div>
              <div className="max-h-64 overflow-y-auto">
                <table className="w-full text-left font-mono text-xs">
                  <thead>
                    <tr className="border-b border-zinc-200 text-zinc-500 dark:border-zinc-800">
                      <th className="py-1.5 pr-3">Year</th>
                      <th className="py-1.5 pr-3">Principal paid</th>
                      <th className="py-1.5 pr-3">Interest paid</th>
                      <th className="py-1.5">Balance</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/70">
                    {loan.yearly.map((y) => (
                      <tr key={y.year}>
                        <td className="py-1.5 pr-3">{y.year}</td>
                        <td className="py-1.5 pr-3">{money(y.principal)}</td>
                        <td className="py-1.5 pr-3">{money(y.interest)}</td>
                        <td className="py-1.5">{money(y.balance)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          ) : (
            <p className="text-xs text-red-600">Enter a positive amount, a non-negative rate, and a tenure of at least 1 month.</p>
          )}
        </div>
      )}

      {sub === 'interest' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
            <Field label="Principal" value={siP} onChange={setSiP} />
            <Field label="Annual rate (%)" value={siR} onChange={setSiR} step="0.1" />
            <Field label="Years" value={siY} onChange={setSiY} />
            <div>
              <label className="text-xs text-zinc-500">Compounding</label>
              <select value={siComp} onChange={(e) => setSiComp(Number(e.target.value))} className={inputCls}>
                <option value={1}>Annually</option>
                <option value={2}>Half-yearly</option>
                <option value={4}>Quarterly</option>
                <option value={12}>Monthly</option>
                <option value={365}>Daily</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
            <Stat label="Simple interest" value={money(simple.interest)} />
            <Stat label="Simple total" value={money(simple.total)} />
            <Stat label="Compound interest" value={money(comp.interest)} />
            <Stat label="Compound total" value={money(comp.total)} accent />
          </div>
          <p className="text-xs text-zinc-500">
            Compounding earns {money(comp.interest - simple.interest)} more than simple interest over {siY} years.
          </p>
        </div>
      )}

      {sub === 'sip' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
            <Field label="Monthly deposit" value={sipAmt} onChange={setSipAmt} />
            <Field label="Annual return (%)" value={sipR} onChange={setSipR} step="0.1" />
            <Field label="Years" value={sipY} onChange={setSipY} />
            <div>
              <label className="text-xs text-zinc-500">Deposit timing</label>
              <select
                value={sipStart ? 'start' : 'end'}
                onChange={(e) => setSipStart(e.target.value === 'start')}
                className={inputCls}
              >
                <option value="end">End of month</option>
                <option value="start">Start of month</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Stat label="Future value" value={money(sip.fv)} accent />
            <Stat label="Total invested" value={money(sip.invested)} />
            <Stat label="Estimated gain" value={money(sip.gain)} />
          </div>
          <p className="text-xs text-zinc-500">Monthly compounding at annual rate / 12.</p>
        </div>
      )}

      {sub === 'roi' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Field label="Initial investment" value={roiA} onChange={setRoiA} />
            <Field label="Final value" value={roiB} onChange={setRoiB} />
            <Field label="Years held" value={roiY} onChange={setRoiY} step="0.5" />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Stat label="ROI" value={roiPct === null ? 'n/a' : `${roiPct.toFixed(2)}%`} accent />
            <Stat label="CAGR" value={cagrPct === null ? 'n/a' : `${cagrPct.toFixed(2)}%`} accent />
            <Stat label="Net gain" value={money(roiB - roiA)} />
          </div>
          <p className="text-xs text-zinc-500">CAGR needs positive values and a positive holding period.</p>
        </div>
      )}
    </div>
  );
}
