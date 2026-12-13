import { useMemo, useState } from 'react';
import { downloadBlob } from '../../utils/fileUtils';
import { ErrorMsg, Field, NumField, SelectField, btnCls, btn2Cls, cardCls, inputCls } from '../utilkit/kit';
import { buildDocPdf, docTotals, type DocData, type DocItem } from './docPdf';

export type DocPreset = 'receipt' | 'quote' | 'purchase-order' | 'proforma' | 'credit-note' | 'packing-slip' | 'bill';

interface Cfg { title: string; prefix: string; fromLabel: string; toLabel: string; extraLabel: string; extraDef: string; showPrices: boolean; totalLabel: string; credit?: boolean; notes: string; tax: number }
const CFG: Record<DocPreset, Cfg> = {
  receipt: { title: 'Receipt', prefix: 'RCT', fromLabel: 'Received by', toLabel: 'Received from', extraLabel: 'Payment method', extraDef: 'Card', showPrices: true, totalLabel: 'Total paid', notes: 'Thank you for your payment.', tax: 0 },
  quote: { title: 'Quotation', prefix: 'QT', fromLabel: 'From', toLabel: 'Prepared for', extraLabel: 'Valid until', extraDef: '', showPrices: true, totalLabel: 'Estimated total', notes: 'This quote is valid for 30 days from the date above.', tax: 0 },
  'purchase-order': { title: 'Purchase Order', prefix: 'PO', fromLabel: 'Buyer', toLabel: 'Vendor', extraLabel: 'Delivery by', extraDef: '', showPrices: true, totalLabel: 'Order total', notes: 'Please confirm receipt of this order.', tax: 0 },
  proforma: { title: 'Proforma Invoice', prefix: 'PF', fromLabel: 'Seller', toLabel: 'Buyer', extraLabel: 'Payment terms', extraDef: '100% advance', showPrices: true, totalLabel: 'Total due', notes: 'This is a proforma invoice and not a demand for payment.', tax: 0 },
  'credit-note': { title: 'Credit Note', prefix: 'CN', fromLabel: 'Issued by', toLabel: 'Issued to', extraLabel: 'Original invoice', extraDef: 'INV-0001', showPrices: true, totalLabel: 'Total credit', credit: true, notes: 'This credit will be applied to your account.', tax: 0 },
  'packing-slip': { title: 'Packing Slip', prefix: 'PS', fromLabel: 'Ship from', toLabel: 'Ship to', extraLabel: 'Order ref', extraDef: '', showPrices: false, totalLabel: '', notes: '', tax: 0 },
  bill: { title: 'Bill', prefix: 'BILL', fromLabel: 'From', toLabel: 'Bill to', extraLabel: 'Due date', extraDef: '', showPrices: true, totalLabel: 'Amount due', notes: 'Please pay by the due date.', tax: 0 },
};
const CUR = { $: '$', EUR: 'EUR ', GBP: 'GBP ', INR: 'Rs. ', none: '' } as const;
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

export default function DocGenTool({ preset = 'receipt' }: { preset?: DocPreset }) {
  const c = CFG[preset];
  const [number, setNumber] = useState(`${c.prefix}-0001`);
  const [date, setDate] = useState(today());
  const [extra, setExtra] = useState(c.extraDef);
  const [from, setFrom] = useState('Acme Studio LLC\n12 Market Street\nBerlin, DE');
  const [to, setTo] = useState('Northwind Traders\n88 Harbor Road\nLisbon, PT');
  const [items, setItems] = useState<DocItem[]>([{ desc: 'Design consultation', qty: 2, price: 150 }, { desc: 'Logo package', qty: 1, price: 480 }]);
  const [cur, setCur] = useState<keyof typeof CUR>('$');
  const [tax, setTax] = useState(c.tax);
  const [disc, setDisc] = useState(0);
  const [notes, setNotes] = useState(c.notes);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const data: DocData = { title: c.title, number, date, extraLabel: c.extraLabel, extraValue: extra, fromLabel: c.fromLabel, from, toLabel: c.toLabel, to, items, currency: CUR[cur], taxRate: tax, discount: disc, showPrices: c.showPrices, totalLabel: c.totalLabel, notes, creditNegative: !!c.credit };
  const t = useMemo(() => docTotals(data), [items, tax, disc]); // eslint-disable-line react-hooks/exhaustive-deps
  const upd = (i: number, p: Partial<DocItem>) => setItems(items.map((x, j) => (j === i ? { ...x, ...p } : x)));
  const fmt = (n: number) => `${n < 0 ? '-' : ''}${CUR[cur]}${Math.abs(n).toFixed(2)}`;

  const make = async () => {
    setBusy(true); setErr(null);
    try {
      const bytes = await buildDocPdf(data);
      downloadBlob(new Blob([bytes as BlobPart], { type: 'application/pdf' }), `${c.title.toLowerCase().replace(/\s+/g, '-')}-${number || 'doc'}.pdf`);
    } catch (e) { setErr(`Could not create the PDF: ${(e as Error).message}`); } finally { setBusy(false); }
  };

  return (
    <div className="space-y-4">
      <div className={`${cardCls} grid gap-3 sm:grid-cols-3`}>
        <Field label="Number"><input className={inputCls} value={number} onChange={(e) => setNumber(e.target.value)} /></Field>
        <Field label="Date"><input type="date" className={inputCls} value={date} onChange={(e) => setDate(e.target.value)} /></Field>
        <Field label={c.extraLabel}><input className={inputCls} value={extra} onChange={(e) => setExtra(e.target.value)} /></Field>
        <Field label={c.fromLabel}><textarea className={`${inputCls} h-24`} value={from} onChange={(e) => setFrom(e.target.value)} /></Field>
        <Field label={c.toLabel}><textarea className={`${inputCls} h-24`} value={to} onChange={(e) => setTo(e.target.value)} /></Field>
        {c.showPrices && (
          <div className="space-y-3">
            <SelectField label="Currency" value={cur} onChange={setCur} options={Object.keys(CUR) as (keyof typeof CUR)[]} />
            <div className="grid grid-cols-2 gap-2"><NumField label="Tax (%)" value={tax} onChange={setTax} min={0} /><NumField label="Discount" value={disc} onChange={setDisc} min={0} /></div>
          </div>
        )}
      </div>
      <div className={`${cardCls} space-y-2`}>
        <div className="text-sm font-medium">Items</div>
        {items.map((it, i) => (
          <div key={i} className="grid grid-cols-12 items-end gap-2">
            <div className={c.showPrices ? 'col-span-6' : 'col-span-9'}><input aria-label={`Item ${i + 1} description`} className={inputCls} value={it.desc} onChange={(e) => upd(i, { desc: e.target.value })} placeholder="Description" /></div>
            <div className="col-span-2"><input aria-label={`Item ${i + 1} quantity`} type="number" className={inputCls} value={Number.isFinite(it.qty) ? it.qty : ''} onChange={(e) => upd(i, { qty: Number(e.target.value) })} /></div>
            {c.showPrices && <div className="col-span-3"><input aria-label={`Item ${i + 1} price`} type="number" className={inputCls} value={Number.isFinite(it.price) ? it.price : ''} onChange={(e) => upd(i, { price: Number(e.target.value) })} /></div>}
            <button type="button" aria-label="Remove item" className="col-span-1 text-sm text-red-500 disabled:opacity-30" disabled={items.length <= 1} onClick={() => setItems(items.filter((_, j) => j !== i))}>x</button>
          </div>
        ))}
        <button type="button" className={btn2Cls} onClick={() => setItems([...items, { desc: '', qty: 1, price: 0 }])}>Add item</button>
      </div>
      <Field label="Notes"><textarea className={`${inputCls} h-20`} value={notes} onChange={(e) => setNotes(e.target.value)} /></Field>
      {c.showPrices && (
        <div className={`${cardCls} ml-auto max-w-xs space-y-1 text-sm`} data-testid="totals">
          <div className="flex justify-between"><span>Subtotal</span><span>{fmt(t.sign * t.subtotal)}</span></div>
          {t.disc > 0 && <div className="flex justify-between"><span>Discount</span><span>{fmt(-t.sign * t.disc)}</span></div>}
          {tax > 0 && <div className="flex justify-between"><span>Tax ({tax}%)</span><span>{fmt(t.sign * t.tax)}</span></div>}
          <div className="flex justify-between border-t pt-1 text-base font-semibold"><span>{c.totalLabel}</span><span data-testid="grand">{fmt(t.total)}</span></div>
        </div>
      )}
      <ErrorMsg msg={err} />
      <button type="button" className={btnCls} disabled={busy} onClick={make}>{busy ? 'Creating PDF...' : 'Download PDF'}</button>
    </div>
  );
}
