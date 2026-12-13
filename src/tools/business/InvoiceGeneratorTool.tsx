import { useState } from 'react';
import { Plus, Printer, Trash2 } from 'lucide-react';

interface LineItem {
  description: string;
  qty: number;
  rate: number;
}

export default function InvoiceGeneratorTool() {
  const [docType, setDocType] = useState<'INVOICE' | 'RECEIPT' | 'QUOTATION'>('INVOICE');
  const [docNumber, setDocNumber] = useState('INV-2026-001');
  const [issueDate, setIssueDate] = useState('2026-12-09');
  const [fromName, setFromName] = useState('Acme Studio LLC');
  const [fromEmail, setFromEmail] = useState('billing@acmestudio.example');
  const [toName, setToName] = useState('Northwind Traders');
  const [toEmail, setToEmail] = useState('ap@northwind.example');
  const [currency, setCurrency] = useState('$');
  const [taxRate, setTaxRate] = useState(10);
  const [discount, setDiscount] = useState(0);
  const [notes, setNotes] = useState('Payment due within 14 days. Thank you for your business.');
  const [items, setItems] = useState<LineItem[]>([
    { description: 'Frontend Architecture & UI System', qty: 1, rate: 2400 },
    { description: 'Performance Audit & Optimization', qty: 4, rate: 150 },
  ]);

  const subtotal = items.reduce((sum, item) => sum + item.qty * item.rate, 0);
  const discounted = Math.max(0, subtotal - discount);
  const tax = (discounted * taxRate) / 100;
  const total = discounted + tax;

  const money = (n: number) =>
    `${currency}${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  const updateItem = (idx: number, patch: Partial<LineItem>) => {
    setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, ...patch } : it)));
  };

  return (
    <div className="space-y-6">
      {/* Controls Bar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-white p-3.5 dark:border-zinc-800 dark:bg-zinc-900/70">
        <div className="flex flex-wrap items-center gap-2">
          {(['INVOICE', 'RECEIPT', 'QUOTATION'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setDocType(t)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                docType === t
                  ? 'bg-indigo-600 text-white'
                  : 'border border-zinc-200 dark:border-zinc-700'
              }`}
            >
              {t}
            </button>
          ))}
          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            className="rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-800"
          >
            <option value="$">USD ($)</option>
            <option value="€">EUR (€)</option>
            <option value="£">GBP (£)</option>
            <option value="₹">INR (₹)</option>
          </select>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-700"
        >
          <Printer className="h-4 w-4" />
          Print / Save PDF
        </button>
      </div>

      {/* Printable Document */}
      <div className="mx-auto max-w-4xl rounded-2xl border border-zinc-200 bg-white p-8 text-zinc-900 shadow-xs dark:border-zinc-800 print:max-w-none print:rounded-none print:border-0 print:p-0 print:shadow-none">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-zinc-200 pb-6">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-indigo-600">{docType}</h2>
            <div className="mt-2 space-y-1 text-xs">
              <input
                type="text"
                value={fromName}
                onChange={(e) => setFromName(e.target.value)}
                className="block w-64 max-w-full font-semibold text-zinc-900 outline-none focus:underline"
              />
              <input
                type="text"
                value={fromEmail}
                onChange={(e) => setFromEmail(e.target.value)}
                className="block w-64 max-w-full text-zinc-500 outline-none focus:underline"
              />
            </div>
          </div>

          <div className="space-y-1 text-right text-xs">
            <div className="flex items-center justify-end gap-2">
              <span className="text-zinc-500">Number:</span>
              <input
                type="text"
                value={docNumber}
                onChange={(e) => setDocNumber(e.target.value)}
                className="w-32 rounded border border-zinc-200 px-2 py-1 text-right font-mono font-semibold"
              />
            </div>
            <div className="flex items-center justify-end gap-2">
              <span className="text-zinc-500">Date:</span>
              <input
                type="date"
                value={issueDate}
                onChange={(e) => setIssueDate(e.target.value)}
                className="rounded border border-zinc-200 px-2 py-1 text-right"
              />
            </div>
          </div>
        </div>

        <div className="py-5">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">Bill To</div>
          <input
            type="text"
            value={toName}
            onChange={(e) => setToName(e.target.value)}
            className="mt-1 block text-sm font-semibold outline-none focus:underline"
          />
          <input
            type="text"
            value={toEmail}
            onChange={(e) => setToEmail(e.target.value)}
            className="block text-xs text-zinc-500 outline-none focus:underline"
          />
        </div>

        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-y border-zinc-200 bg-zinc-50 text-zinc-500">
              <th className="py-2.5 pl-2">Description</th>
              <th className="w-20 py-2.5 text-right">Qty</th>
              <th className="w-28 py-2.5 text-right">Rate</th>
              <th className="w-28 py-2.5 pr-2 text-right">Amount</th>
              <th className="no-print w-8" />
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            {items.map((item, idx) => (
              <tr key={idx}>
                <td className="py-2 pl-2">
                  <input
                    type="text"
                    value={item.description}
                    onChange={(e) => updateItem(idx, { description: e.target.value })}
                    className="w-full outline-none"
                  />
                </td>
                <td className="py-2 text-right">
                  <input
                    type="number"
                    min={0}
                    value={item.qty}
                    onChange={(e) => updateItem(idx, { qty: Number(e.target.value) || 0 })}
                    className="w-16 text-right outline-none"
                  />
                </td>
                <td className="py-2 text-right">
                  <input
                    type="number"
                    min={0}
                    value={item.rate}
                    onChange={(e) => updateItem(idx, { rate: Number(e.target.value) || 0 })}
                    className="w-24 text-right outline-none"
                  />
                </td>
                <td className="py-2 pr-2 text-right font-medium">
                  {money(item.qty * item.rate)}
                </td>
                <td className="no-print text-right">
                  <button
                    type="button"
                    onClick={() => setItems(items.filter((_, i) => i !== idx))}
                    aria-label="Remove line item"
                    className="p-1 text-zinc-400 hover:text-red-500"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <button
          type="button"
          onClick={() => setItems([...items, { description: 'New line item', qty: 1, rate: 100 }])}
          className="no-print mt-3 inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Line Item
        </button>

        <div className="mt-6 flex flex-col items-end gap-2 border-t border-zinc-200 pt-4 text-xs">
          <div className="flex w-64 justify-between">
            <span className="text-zinc-500">Subtotal</span>
            <span>
              {money(subtotal)}
            </span>
          </div>
          <div className="flex w-64 items-center justify-between">
            <span className="text-zinc-500">Discount ({currency})</span>
            <input
              type="number"
              min={0}
              value={discount}
              onChange={(e) => setDiscount(Math.max(0, Number(e.target.value) || 0))}
              className="w-20 rounded border border-zinc-200 px-1.5 py-0.5 text-right"
            />
          </div>
          <div className="flex w-64 items-center justify-between">
            <span className="text-zinc-500">Tax (%)</span>
            <input
              type="number"
              min={0}
              max={100}
              value={taxRate}
              onChange={(e) => setTaxRate(Math.min(100, Math.max(0, Number(e.target.value) || 0)))}
              className="w-20 rounded border border-zinc-200 px-1.5 py-0.5 text-right"
            />
          </div>
          <div className="flex w-64 justify-between">
            <span className="text-zinc-500">Tax amount</span>
            <span>{money(tax)}</span>
          </div>
          <div className="flex w-64 justify-between border-t border-zinc-200 pt-2 text-base font-bold">
            <span>Total</span>
            <span className="text-indigo-600">
              {money(total)}
            </span>
          </div>
        </div>

        <div className="mt-6 border-t border-zinc-100 pt-4">
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={2}
            className="w-full resize-none text-xs text-zinc-500 outline-none"
          />
        </div>
      </div>
    </div>
  );
}
