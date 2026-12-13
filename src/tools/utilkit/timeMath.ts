export const pad = (x: number, n = 2) => String(x).padStart(n, '0');

export function parseYmd(s: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s.trim());
  if (!m) return null;
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return d.getUTCMonth() === +m[2] - 1 ? d : null;
}
export const ymd = (d: Date) => `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;

export function addMonthsClamped(d: Date, months: number): Date {
  const y = d.getUTCFullYear(), mo = d.getUTCMonth() + months, day = d.getUTCDate();
  const last = new Date(Date.UTC(y, mo + 1, 0)).getUTCDate();
  return new Date(Date.UTC(y, mo, Math.min(day, last)));
}

export function addBusinessDays(d: Date, n: number, holidays: Set<string> = new Set()): Date {
  const step = n < 0 ? -1 : 1;
  let left = Math.abs(n);
  const cur = new Date(d);
  while (left > 0) {
    cur.setUTCDate(cur.getUTCDate() + step);
    const wd = cur.getUTCDay();
    if (wd !== 0 && wd !== 6 && !holidays.has(ymd(cur))) left--;
  }
  return cur;
}

/** Working days between two dates inclusive of both ends when inclusive=true. */
export function countWorkdays(a: Date, b: Date, holidays: Set<string>, inclusive: boolean, weekend: number[] = [0, 6]) {
  let start = a, end = b;
  if (start > end) [start, end] = [end, start];
  let work = 0, wk = 0, hol = 0, total = 0;
  const cur = new Date(start);
  const stop = new Date(end);
  if (!inclusive) stop.setUTCDate(stop.getUTCDate() - 1);
  while (cur <= stop) {
    total++;
    if (weekend.includes(cur.getUTCDay())) wk++;
    else if (holidays.has(ymd(cur))) hol++;
    else work++;
    cur.setUTCDate(cur.getUTCDate() + 1);
  }
  return { work, weekend: wk, holidays: hol, total };
}

export function ageBetween(birth: Date, asOf: Date) {
  let years = asOf.getUTCFullYear() - birth.getUTCFullYear();
  let months = asOf.getUTCMonth() - birth.getUTCMonth();
  let days = asOf.getUTCDate() - birth.getUTCDate();
  if (days < 0) {
    months--;
    days += new Date(Date.UTC(asOf.getUTCFullYear(), asOf.getUTCMonth(), 0)).getUTCDate();
  }
  if (months < 0) { years--; months += 12; }
  const totalDays = Math.round((asOf.getTime() - birth.getTime()) / 86400000);
  let next = new Date(Date.UTC(asOf.getUTCFullYear(), birth.getUTCMonth(), birth.getUTCDate()));
  if (next < asOf) next = new Date(Date.UTC(asOf.getUTCFullYear() + 1, birth.getUTCMonth(), birth.getUTCDate()));
  return { years, months, days, totalDays, nextBirthdayIn: Math.round((next.getTime() - asOf.getTime()) / 86400000) };
}

/** Offset (ms) of timezone tz at UTC instant t. */
export function tzOffsetMs(t: number, tz: string): number {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' }).formatToParts(new Date(t));
  const g = (k: string) => Number(parts.find((p) => p.type === k)?.value);
  const asUtc = Date.UTC(g('year'), g('month') - 1, g('day'), g('hour'), g('minute'), g('second'));
  return asUtc - Math.floor(t / 1000) * 1000;
}
/** Wall-clock (y,m,d,h,mi) in tz -> UTC ms. */
export function zonedToUtc(y: number, mo: number, d: number, h: number, mi: number, tz: string): number {
  const guess = Date.UTC(y, mo - 1, d, h, mi);
  let t = guess - tzOffsetMs(guess, tz);
  t = guess - tzOffsetMs(t, tz);
  return t;
}
export function formatInZone(t: number, tz: string): string {
  return new Intl.DateTimeFormat('en-GB', { timeZone: tz, weekday: 'short', year: 'numeric', month: 'short', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZoneName: 'short' }).format(new Date(t));
}

export function parseDuration(s: string): number | null {
  const t = s.trim().toLowerCase();
  if (!t) return null;
  const colon = /^(\d+):(\d{1,2})(?::(\d{1,2}))?$/.exec(t);
  if (colon) return +colon[1] * 3600 + +colon[2] * 60 + (colon[3] ? +colon[3] : 0);
  const re = /(\d+(?:\.\d+)?)\s*(d|h|m|s)\w*/g;
  let total = 0, any = false, last = 0, mt: RegExpExecArray | null;
  while ((mt = re.exec(t))) {
    if (t.slice(last, mt.index).trim()) return null;
    last = re.lastIndex;
    any = true;
    total += +mt[1] * { d: 86400, h: 3600, m: 60, s: 1 }[mt[2] as 'd' | 'h' | 'm' | 's'];
  }
  if (any && t.slice(last).trim() === '') return total;
  if (/^\d+(\.\d+)?$/.test(t)) return Number(t) * 60; // bare number = minutes
  return null;
}
export function fmtDuration(sec: number): string {
  const neg = sec < 0;
  let r = Math.round(Math.abs(sec));
  const d = Math.floor(r / 86400); r %= 86400;
  const h = Math.floor(r / 3600), mi = Math.floor((r % 3600) / 60), s = r % 60;
  return `${neg ? '-' : ''}${d ? d + 'd ' : ''}${h}h ${mi}m ${s}s`;
}
