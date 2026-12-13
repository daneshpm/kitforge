export interface CalcField {
  key: string;
  label: string;
  def: number | string;
  options?: { value: string; label: string }[];
  hint?: string;
  min?: number;
}
export type Row = [string, string, boolean?];
export interface CalcSpec {
  fields: CalcField[];
  compute: (v: Record<string, number | string>) => Row[] | string;
}

const n = (x: number | string) => (typeof x === 'number' ? x : Number(x));
const f = (x: number, d = 2) =>
  Number.isFinite(x) ? x.toLocaleString('en-US', { maximumFractionDigits: d, minimumFractionDigits: 0 }) : '-';
const m = (x: number) =>
  Number.isFinite(x) ? x.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '-';
const need = (v: Record<string, number | string>, ...keys: string[]) =>
  keys.some((k) => typeof v[k] === 'number' && !Number.isFinite(v[k] as number)) ? 'Enter valid numbers in every field.' : null;
const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));

export function mortgagePayment(principal: number, annualPct: number, years: number): number {
  const r = annualPct / 100 / 12;
  const N = years * 12;
  if (N <= 0) return NaN;
  if (r === 0) return principal / N;
  return (principal * r) / (1 - (1 + r) ** -N);
}

const taxSpec = (defRate: number, name: string, gstSplit = false): CalcSpec => ({
  fields: [
    { key: 'amount', label: 'Amount', def: 1000 },
    { key: 'rate', label: `${name} rate (%)`, def: defRate },
    {
      key: 'mode',
      label: 'Amount is',
      def: 'excl',
      options: [
        { value: 'excl', label: `Excluding ${name} (add ${name})` },
        { value: 'incl', label: `Including ${name} (remove ${name})` },
      ],
    },
  ],
  compute: (v) => {
    const e = need(v, 'amount', 'rate');
    if (e) return e;
    const a = n(v.amount), r = n(v.rate) / 100;
    const net = v.mode === 'incl' ? a / (1 + r) : a;
    const tax = net * r;
    const rows: Row[] = [['Net amount', m(net)], [`${name} amount`, m(tax)], ['Gross amount', m(net + tax), true]];
    if (gstSplit) rows.push(['CGST (half)', m(tax / 2)], ['SGST (half)', m(tax / 2)]);
    return rows;
  },
});

const ACT: Record<string, number> = { '1.2': 1.2, '1.375': 1.375, '1.55': 1.55, '1.725': 1.725, '1.9': 1.9 };

export const CALC_SPECS: Record<string, CalcSpec> = {
  bmi: {
    fields: [
      { key: 'unit', label: 'Units', def: 'metric', options: [{ value: 'metric', label: 'Metric (kg, cm)' }, { value: 'imperial', label: 'Imperial (lb, in)' }] },
      { key: 'weight', label: 'Weight (kg or lb)', def: 70 },
      { key: 'height', label: 'Height (cm or in)', def: 175 },
    ],
    compute: (v) => {
      const e = need(v, 'weight', 'height');
      if (e) return e;
      const w = n(v.weight), h = n(v.height);
      if (w <= 0 || h <= 0) return 'Weight and height must be positive.';
      const bmi = v.unit === 'imperial' ? (703 * w) / (h * h) : w / ((h / 100) ** 2);
      const cat = bmi < 18.5 ? 'Underweight' : bmi < 25 ? 'Normal' : bmi < 30 ? 'Overweight' : 'Obese';
      return [['BMI', f(bmi, 1), true], ['Category', cat]];
    },
  },
  tdee: {
    fields: [
      { key: 'sex', label: 'Sex', def: 'male', options: [{ value: 'male', label: 'Male' }, { value: 'female', label: 'Female' }] },
      { key: 'age', label: 'Age (years)', def: 30 },
      { key: 'height', label: 'Height (cm)', def: 175 },
      { key: 'weight', label: 'Weight (kg)', def: 70 },
      { key: 'act', label: 'Activity', def: '1.55', options: [
        { value: '1.2', label: 'Sedentary (x1.2)' }, { value: '1.375', label: 'Light (x1.375)' }, { value: '1.55', label: 'Moderate (x1.55)' },
        { value: '1.725', label: 'Very active (x1.725)' }, { value: '1.9', label: 'Extra active (x1.9)' }] },
    ],
    compute: (v) => {
      const e = need(v, 'age', 'height', 'weight');
      if (e) return e;
      const bmr = 10 * n(v.weight) + 6.25 * n(v.height) - 5 * n(v.age) + (v.sex === 'male' ? 5 : -161);
      const t = bmr * ACT[String(v.act)];
      return [['BMR (Mifflin-St Jeor)', `${f(bmr, 0)} kcal`], ['Maintenance (TDEE)', `${f(t, 0)} kcal/day`, true], ['Mild loss (-250)', `${f(t - 250, 0)} kcal`], ['Loss (-500)', `${f(t - 500, 0)} kcal`], ['Gain (+500)', `${f(t + 500, 0)} kcal`]];
    },
  },
  tip: {
    fields: [
      { key: 'bill', label: 'Bill amount', def: 86.5 },
      { key: 'tip', label: 'Tip (%)', def: 15 },
      { key: 'people', label: 'Split between', def: 2, min: 1 },
    ],
    compute: (v) => {
      const e = need(v, 'bill', 'tip', 'people');
      if (e) return e;
      const p = Math.max(1, Math.floor(n(v.people)));
      const tip = (n(v.bill) * n(v.tip)) / 100;
      const total = n(v.bill) + tip;
      return [['Tip', m(tip)], ['Total', m(total), true], ['Per person', m(total / p)], ['Tip per person', m(tip / p)]];
    },
  },
  discount: {
    fields: [
      { key: 'price', label: 'Original price', def: 120 },
      { key: 'd1', label: 'Discount (%)', def: 20 },
      { key: 'd2', label: 'Extra discount (%)', def: 0 },
      { key: 'tax', label: 'Tax (%)', def: 0 },
    ],
    compute: (v) => {
      const e = need(v, 'price', 'd1', 'd2', 'tax');
      if (e) return e;
      const after = n(v.price) * (1 - n(v.d1) / 100) * (1 - n(v.d2) / 100);
      const fin = after * (1 + n(v.tax) / 100);
      return [['Price after discount', m(after), true], ['You save', m(n(v.price) - after)], ['Effective discount', `${f((1 - after / n(v.price)) * 100, 2)}%`], ['Final with tax', m(fin)]];
    },
  },
  'pct-change': {
    fields: [{ key: 'from', label: 'Old value', def: 80 }, { key: 'to', label: 'New value', def: 100 }],
    compute: (v) => {
      const e = need(v, 'from', 'to');
      if (e) return e;
      const a = n(v.from), b = n(v.to);
      if (a === 0) return 'Old value cannot be 0 for a percentage change.';
      const c = ((b - a) / Math.abs(a)) * 100;
      return [['Change', `${c > 0 ? '+' : ''}${f(c, 4)}%`, true], ['Difference', f(b - a, 4)], ['Direction', b > a ? 'Increase' : b < a ? 'Decrease' : 'No change']];
    },
  },
  ratio: {
    fields: [
      { key: 'a', label: 'A', def: 16 }, { key: 'b', label: 'B', def: 9 }, { key: 'c', label: 'C (solve for D in A:B = C:D)', def: 1920 },
    ],
    compute: (v) => {
      const e = need(v, 'a', 'b', 'c');
      if (e) return e;
      const a = n(v.a), b = n(v.b), c = n(v.c);
      if (a === 0) return 'A cannot be 0.';
      const rows: Row[] = [['D', f((b * c) / a, 6), true]];
      if (Number.isInteger(a) && Number.isInteger(b) && a !== 0 && b !== 0) {
        const g = gcd(a, b);
        rows.push(['Simplified A:B', `${a / g}:${b / g}`]);
      }
      rows.push(['A / B', f(a / b, 6)]);
      return rows;
    },
  },
  'fuel-cost': {
    fields: [
      { key: 'dist', label: 'Trip distance (km)', def: 350 },
      { key: 'eff', label: 'Consumption (L/100 km)', def: 7.5 },
      { key: 'price', label: 'Fuel price per litre', def: 1.65 },
      { key: 'people', label: 'Split between', def: 1, min: 1 },
    ],
    compute: (v) => {
      const e = need(v, 'dist', 'eff', 'price', 'people');
      if (e) return e;
      const litres = (n(v.dist) * n(v.eff)) / 100;
      const cost = litres * n(v.price);
      return [['Fuel needed', `${f(litres, 2)} L`], ['Trip cost', m(cost), true], ['Cost per km', m(cost / n(v.dist))], ['Per person', m(cost / Math.max(1, Math.floor(n(v.people))))]];
    },
  },
  'electricity-cost': {
    fields: [
      { key: 'watts', label: 'Device power (W)', def: 1500 },
      { key: 'hours', label: 'Hours per day', def: 3 },
      { key: 'rate', label: 'Price per kWh', def: 0.15 },
    ],
    compute: (v) => {
      const e = need(v, 'watts', 'hours', 'rate');
      if (e) return e;
      const kwh = (n(v.watts) / 1000) * n(v.hours);
      return [['Energy per day', `${f(kwh, 3)} kWh`], ['Cost per day', m(kwh * n(v.rate))], ['Cost per month (30 d)', m(kwh * 30 * n(v.rate)), true], ['Cost per year', m(kwh * 365 * n(v.rate))]];
    },
  },
  pace: {
    fields: [
      { key: 'dist', label: 'Distance (km)', def: 10 },
      { key: 'h', label: 'Hours', def: 0 }, { key: 'min', label: 'Minutes', def: 52 }, { key: 's', label: 'Seconds', def: 30 },
    ],
    compute: (v) => {
      const e = need(v, 'dist', 'h', 'min', 's');
      if (e) return e;
      const sec = n(v.h) * 3600 + n(v.min) * 60 + n(v.s);
      if (n(v.dist) <= 0 || sec <= 0) return 'Distance and time must be positive.';
      const pk = sec / n(v.dist);
      const fmtT = (s: number) => {
        const r = Math.round(s);
        const hh = Math.floor(r / 3600), mm = Math.floor((r % 3600) / 60), ss = r % 60;
        return `${hh ? hh + ':' : ''}${String(mm).padStart(hh ? 2 : 1, '0')}:${String(ss).padStart(2, '0')}`;
      };
      return [
        ['Pace per km', `${fmtT(pk)} /km`, true], ['Pace per mile', `${fmtT(pk * 1.609344)} /mi`], ['Speed', `${f((n(v.dist) / sec) * 3600, 2)} km/h`],
        ['5K at this pace', fmtT(pk * 5)], ['10K', fmtT(pk * 10)], ['Half marathon', fmtT(pk * 21.0975)], ['Marathon', fmtT(pk * 42.195)],
      ];
    },
  },
  commission: {
    fields: [
      { key: 'sales', label: 'Total sales', def: 50000 },
      { key: 'rate', label: 'Commission rate (%)', def: 7.5 },
      { key: 'base', label: 'Base salary (optional)', def: 2000 },
      { key: 'split', label: 'Your share of the deal (%)', def: 100 },
    ],
    compute: (v) => {
      const e = need(v, 'sales', 'rate', 'base', 'split');
      if (e) return e;
      const c = (n(v.sales) * n(v.rate) / 100) * (n(v.split) / 100);
      return [['Commission', m(c), true], ['Base salary', m(n(v.base))], ['Total earnings', m(c + n(v.base))]];
    },
  },
  revenue: {
    fields: [
      { key: 'units', label: 'Units sold', def: 1200 },
      { key: 'price', label: 'Price per unit', def: 25 },
      { key: 'cost', label: 'Variable cost per unit', def: 10 },
      { key: 'fixed', label: 'Fixed costs', def: 8000 },
    ],
    compute: (v) => {
      const e = need(v, 'units', 'price', 'cost', 'fixed');
      if (e) return e;
      const rev = n(v.units) * n(v.price);
      const profit = rev - n(v.units) * n(v.cost) - n(v.fixed);
      const cm = n(v.price) - n(v.cost);
      return [['Revenue', m(rev), true], ['Total costs', m(rev - profit)], ['Profit', m(profit)], ['Profit margin', rev ? `${f((profit / rev) * 100, 2)}%` : '-'], ['Break-even units', cm > 0 ? f(Math.ceil(n(v.fixed) / cm), 0) : 'Never (price <= cost)']];
    },
  },
  roas: {
    fields: [{ key: 'rev', label: 'Revenue from ads', def: 12000 }, { key: 'spend', label: 'Ad spend', def: 3000 }],
    compute: (v) => {
      const e = need(v, 'rev', 'spend');
      if (e) return e;
      if (n(v.spend) <= 0) return 'Ad spend must be greater than 0.';
      const r = n(v.rev) / n(v.spend);
      return [['ROAS', `${f(r, 2)}x`, true], ['Return per 1 spent', f(r, 2)], ['ROI', `${f((r - 1) * 100, 1)}%`]];
    },
  },
  ctr: {
    fields: [{ key: 'clicks', label: 'Clicks', def: 450 }, { key: 'imp', label: 'Impressions', def: 30000 }],
    compute: (v) => {
      const e = need(v, 'clicks', 'imp');
      if (e) return e;
      if (n(v.imp) <= 0) return 'Impressions must be greater than 0.';
      return [['CTR', `${f((n(v.clicks) / n(v.imp)) * 100, 3)}%`, true]];
    },
  },
  cpm: {
    fields: [{ key: 'spend', label: 'Ad spend', def: 500 }, { key: 'imp', label: 'Impressions', def: 120000 }],
    compute: (v) => {
      const e = need(v, 'spend', 'imp');
      if (e) return e;
      if (n(v.imp) <= 0) return 'Impressions must be greater than 0.';
      return [['CPM (cost per 1,000 impressions)', m((n(v.spend) / n(v.imp)) * 1000), true]];
    },
  },
  cpc: {
    fields: [{ key: 'spend', label: 'Ad spend', def: 500 }, { key: 'clicks', label: 'Clicks', def: 800 }],
    compute: (v) => {
      const e = need(v, 'spend', 'clicks');
      if (e) return e;
      if (n(v.clicks) <= 0) return 'Clicks must be greater than 0.';
      return [['CPC (cost per click)', m(n(v.spend) / n(v.clicks)), true]];
    },
  },
  conversion: {
    fields: [{ key: 'conv', label: 'Conversions', def: 36 }, { key: 'vis', label: 'Visitors / clicks', def: 1800 }, { key: 'spend', label: 'Ad spend (optional)', def: 0 }],
    compute: (v) => {
      const e = need(v, 'conv', 'vis', 'spend');
      if (e) return e;
      if (n(v.vis) <= 0) return 'Visitors must be greater than 0.';
      const rows: Row[] = [['Conversion rate', `${f((n(v.conv) / n(v.vis)) * 100, 3)}%`, true]];
      if (n(v.spend) > 0 && n(v.conv) > 0) rows.push(['Cost per conversion', m(n(v.spend) / n(v.conv))]);
      return rows;
    },
  },
  vat: taxSpec(20, 'VAT'),
  gst: taxSpec(18, 'GST', true),
  'sales-tax': taxSpec(8.25, 'Sales tax'),
  mortgage: {
    fields: [
      { key: 'price', label: 'Home price', def: 400000 },
      { key: 'down', label: 'Down payment (%)', def: 20 },
      { key: 'rate', label: 'Interest rate (% / year)', def: 6.5 },
      { key: 'years', label: 'Term (years)', def: 30 },
      { key: 'ptax', label: 'Property tax (per year)', def: 4800 },
      { key: 'ins', label: 'Insurance (per year)', def: 1200 },
    ],
    compute: (v) => {
      const e = need(v, 'price', 'down', 'rate', 'years', 'ptax', 'ins');
      if (e) return e;
      const loan = n(v.price) * (1 - n(v.down) / 100);
      const pi = mortgagePayment(loan, n(v.rate), n(v.years));
      if (!Number.isFinite(pi)) return 'Term must be greater than 0.';
      const total = pi * n(v.years) * 12;
      return [['Loan amount', m(loan)], ['Monthly principal + interest', m(pi), true], ['Monthly tax + insurance', m((n(v.ptax) + n(v.ins)) / 12)], ['Total monthly payment', m(pi + (n(v.ptax) + n(v.ins)) / 12)], ['Total interest', m(total - loan)], ['Total paid on loan', m(total)]];
    },
  },
  freelance: {
    fields: [
      { key: 'income', label: 'Desired yearly take-home', def: 60000 },
      { key: 'exp', label: 'Yearly business expenses', def: 6000 },
      { key: 'tax', label: 'Tax rate (%)', def: 25 },
      { key: 'hours', label: 'Billable hours per week', def: 25 },
      { key: 'weeks', label: 'Weeks off per year', def: 6 },
    ],
    compute: (v) => {
      const e = need(v, 'income', 'exp', 'tax', 'hours', 'weeks');
      if (e) return e;
      const weeks = 52 - n(v.weeks);
      if (weeks <= 0 || n(v.hours) <= 0 || n(v.tax) >= 100) return 'Check hours, weeks off and tax rate.';
      const gross = n(v.income) / (1 - n(v.tax) / 100) + n(v.exp);
      const hourly = gross / (weeks * n(v.hours));
      return [['Gross revenue needed', m(gross)], ['Hourly rate', m(hourly), true], ['Daily rate (8 h)', m(hourly * 8)], ['Billable hours per year', f(weeks * n(v.hours), 0)]];
    },
  },
};
