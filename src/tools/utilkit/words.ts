const ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
const SCALES = ['', 'thousand', 'million', 'billion', 'trillion', 'quadrillion'];

function below1000(n: number): string {
  const parts: string[] = [];
  if (n >= 100) { parts.push(`${ONES[Math.floor(n / 100)]} hundred`); n %= 100; }
  if (n > 0) {
    if (n < 20) parts.push(ONES[n]);
    else parts.push(TENS[Math.floor(n / 10)] + (n % 10 ? `-${ONES[n % 10]}` : ''));
  }
  return parts.join(' ');
}

/** Integer string (digits only, up to 18 digits) -> English words (western grouping, or Indian lakh/crore). */
export function intToWords(digits: string, indian = false): string {
  const clean = digits.replace(/^0+(?=\d)/, '');
  if (!/^\d+$/.test(clean)) throw new Error('Not a number');
  if (clean.length > 18) throw new Error('Number too large (max 18 digits)');
  let n = BigInt(clean);
  if (n === 0n) return 'zero';
  if (indian) {
    const parts: string[] = [];
    const crore = n / 10000000n; n %= 10000000n;
    const lakh = n / 100000n; n %= 100000n;
    const thou = n / 1000n; n %= 1000n;
    if (crore > 0n) parts.push(`${intToWords(crore.toString(), true)} crore`);
    if (lakh > 0n) parts.push(`${below1000(Number(lakh))} lakh`);
    if (thou > 0n) parts.push(`${below1000(Number(thou))} thousand`);
    if (n > 0n) parts.push(below1000(Number(n)));
    return parts.join(' ');
  }
  const groups: number[] = [];
  while (n > 0n) { groups.push(Number(n % 1000n)); n /= 1000n; }
  return groups.map((g, i) => (g ? `${below1000(g)}${SCALES[i] ? ' ' + SCALES[i] : ''}` : '')).filter(Boolean).reverse().join(' ');
}

export function numberToWords(input: string, indian = false): string {
  const s = input.trim().replace(/,/g, '');
  const m = /^(-)?(\d+)(?:\.(\d+))?$/.exec(s);
  if (!m) throw new Error('Enter a plain number such as 1234.56');
  let out = intToWords(m[2], indian);
  if (m[3]) out += ' point ' + m[3].split('').map((d) => ONES[+d]).join(' ');
  return (m[1] ? 'minus ' : '') + out;
}

export const cap = (s: string) => s.replace(/(^|[\s-])([a-z])/g, (_, a: string, b: string) => a + b.toUpperCase());

export const CURRENCIES: Record<string, { major: string; single: string; minor: string; minorSingle: string; indian?: boolean }> = {
  USD: { major: 'Dollars', single: 'Dollar', minor: 'Cents', minorSingle: 'Cent' },
  EUR: { major: 'Euros', single: 'Euro', minor: 'Cents', minorSingle: 'Cent' },
  GBP: { major: 'Pounds', single: 'Pound', minor: 'Pence', minorSingle: 'Penny' },
  INR: { major: 'Rupees', single: 'Rupee', minor: 'Paise', minorSingle: 'Paisa', indian: true },
  CAD: { major: 'Canadian Dollars', single: 'Canadian Dollar', minor: 'Cents', minorSingle: 'Cent' },
  AUD: { major: 'Australian Dollars', single: 'Australian Dollar', minor: 'Cents', minorSingle: 'Cent' },
};

export function amountToWords(input: string, cur: string, style: 'words' | 'fraction'): string {
  const c = CURRENCIES[cur];
  const s = input.trim().replace(/,/g, '');
  const m = /^(\d+)(?:\.(\d{1,2}))?$/.exec(s);
  if (!m) throw new Error('Enter an amount with at most 2 decimals, e.g. 1234.56');
  const minor = Number((m[2] ?? '0').padEnd(2, '0'));
  const major = cap(intToWords(m[1], !!c.indian));
  const majorName = m[1].replace(/^0+(?=\d)/, '') === '1' ? c.single : c.major;
  if (style === 'fraction') return `${major} and ${String(minor).padStart(2, '0')}/100 ${majorName} Only`;
  const minorName = minor === 1 ? c.minorSingle : c.minor;
  return minor > 0 ? `${major} ${majorName} and ${cap(intToWords(String(minor)))} ${minorName} Only` : `${major} ${majorName} Only`;
}

const ROMAN: [number, string][] = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
export function toRoman(n: number): string {
  if (!Number.isInteger(n) || n < 1 || n > 3999) throw new Error('Roman numerals cover 1 to 3999.');
  let out = '';
  for (const [v, s] of ROMAN) while (n >= v) { out += s; n -= v; }
  return out;
}
export function fromRoman(s: string): number {
  const t = s.trim().toUpperCase();
  if (!/^[MDCLXVI]+$/.test(t)) throw new Error('Use only the letters M D C L X V I.');
  const val: Record<string, number> = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
  let total = 0;
  for (let i = 0; i < t.length; i++) {
    const a = val[t[i]], b = val[t[i + 1]] ?? 0;
    total += a < b ? -a : a;
  }
  if (toRoman(total) !== t) throw new Error('Not a valid standard Roman numeral.');
  return total;
}
