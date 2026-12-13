import { useState } from 'react';
import { Download, Trash2 } from 'lucide-react';
import { downloadText } from '../../utils/fileUtils';

export default function BusinessCalculatorsTool() {
  const [cost, setCost] = useState(60);
  const [price, setPrice] = useState(100);
  const [fixedCosts, setFixedCosts] = useState(5000);
  const [taxPct, setTaxPct] = useState(8.5);
  const [expenses, setExpenses] = useState([
    { date: '2026-12-01', category: 'Hosting', amount: 49 },
    { date: '2026-12-05', category: 'Software', amount: 120 },
  ]);

  const profit = price - cost;
  const marginPct = price > 0 ? (profit / price) * 100 : 0;
  const markupPct = cost > 0 ? (profit / cost) * 100 : 0;
  const breakEvenUnits = profit > 0 ? Math.ceil(fixedCosts / profit) : Infinity;
  const totalWithTax = price * (1 + taxPct / 100);
  const totalExpenses = expenses.reduce((s, e) => s + e.amount, 0);

  const today = () => new Date().toISOString().slice(0, 10);
  const csvCell = (v: string | number) => {
    const t = String(v);
    return /[",\n\r]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t;
  };

  const exportExpenses = () => {
    if (expenses.length === 0) return;
    const csv = [
      'Date,Category,Amount',
      ...expenses.map((e) => [e.date, e.category, e.amount].map(csvCell).join(',')),
      `Total,,${totalExpenses}`,
    ].join('\n');
    downloadText(csv, 'expense-report.csv', 'text/csv');
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="space-y-4 rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/70">
          <h2 className="text-sm font-semibold">Margin, Markup &amp; Break-Even</h2>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-zinc-500">Unit Cost ($)</label>
              <input
                type="number"
                value={cost}
                onChange={(e) => setCost(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-800"
              />
            </div>
            <div>
              <label className="text-xs text-zinc-500">Selling Price ($)</label>
              <input
                type="number"
                value={price}
                onChange={(e) => setPrice(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-800"
              />
            </div>
            <div>
              <label className="text-xs text-zinc-500">Fixed Costs ($)</label>
              <input
                type="number"
                value={fixedCosts}
                onChange={(e) => setFixedCosts(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-800"
              />
            </div>
            <div>
              <label className="text-xs text-zinc-500">Sales Tax (%)</label>
              <input
                type="number"
                step="0.1"
                value={taxPct}
                onChange={(e) => setTaxPct(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-800"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2">
            {[
              ['Profit / Unit', `$${profit.toFixed(2)}`],
              ['Gross Margin', `${marginPct.toFixed(1)}%`],
              ['Markup', `${markupPct.toFixed(1)}%`],
              ['Break-Even Units', Number.isFinite(breakEvenUnits) ? `${breakEvenUnits} units` : 'N/A (price must exceed cost)'],
              ['Price + Tax', `$${totalWithTax.toFixed(2)}`],
            ].map(([k, v]) => (
              <div key={k} className="rounded-lg bg-zinc-50 p-3 dark:bg-zinc-800/60">
                <div className="text-[11px] text-zinc-500">{k}</div>
                <div className="text-base font-bold text-indigo-600 dark:text-indigo-400">{v}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Mini Expense Report */}
        <div className="space-y-4 rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/70">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">Expense Report (${totalExpenses.toFixed(2)})</h2>
            <button
              type="button"
              onClick={exportExpenses}
              disabled={expenses.length === 0}
              className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700"
            >
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </button>
          </div>

          <div className="space-y-2">
            {expenses.map((exp, idx) => (
              <div key={idx} className="grid grid-cols-[1fr_1fr_5.5rem_auto] items-center gap-2">
                <input
                  type="date"
                  value={exp.date}
                  onChange={(e) =>
                    setExpenses(expenses.map((x, i) => (i === idx ? { ...x, date: e.target.value } : x)))
                  }
                  className="rounded-lg border border-zinc-200 bg-zinc-50 px-2 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-800"
                />
                <input
                  type="text"
                  value={exp.category}
                  onChange={(e) =>
                    setExpenses(expenses.map((x, i) => (i === idx ? { ...x, category: e.target.value } : x)))
                  }
                  className="rounded-lg border border-zinc-200 bg-zinc-50 px-2 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-800"
                />
                <input
                  type="number"
                  value={exp.amount}
                  onChange={(e) =>
                    setExpenses(expenses.map((x, i) => (i === idx ? { ...x, amount: Number(e.target.value) || 0 } : x)))
                  }
                  className="rounded-lg border border-zinc-200 bg-zinc-50 px-2 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-800"
                />
                <button
                  type="button"
                  onClick={() => setExpenses(expenses.filter((_, i) => i !== idx))}
                  aria-label="Remove expense"
                  className="rounded p-1 text-zinc-400 hover:text-red-500"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
            {expenses.length === 0 && <p className="text-xs text-zinc-500">No expenses yet. Add one below.</p>}
          </div>

          <button
            type="button"
            onClick={() => setExpenses([...expenses, { date: today(), category: 'Expense', amount: 0 }])}
            className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-800"
          >
            + Add Expense
          </button>
        </div>
      </div>
    </div>
  );
}
