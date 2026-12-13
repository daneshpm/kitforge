import Papa from 'papaparse';
import { parseJson } from './jsonSpecs';
import { chk, num, sel, txt, area, type Spec, type O } from './types';

const CSV = 'id,name,age,city,score\n1,Alice,30,Paris,88.5\n2,Bob,,London,92\n3,Carol,25,Paris,75\n3,Carol,25,Paris,75\n4,Dave,41,,60.25\n';
const DELIMS: Record<string, string> = { Auto: '', Comma: ',', Tab: '\t', Semicolon: ';', Pipe: '|' };
const input = { label: 'CSV data', sample: CSV, rows: 10 };

function read(a: string, delim = 'Auto', header = true) {
  const r = Papa.parse<string[]>(a.replace(/^﻿/, ''), { delimiter: DELIMS[delim] ?? '', skipEmptyLines: header ? 'greedy' : false });
  const rows = r.data;
  if (!rows.length) throw new Error('No data found.');
  return { head: header ? rows[0] : rows[0].map((_, i) => `col${i + 1}`), rows: header ? rows.slice(1) : rows, delimiter: r.meta.delimiter, errors: r.errors };
}
const out = (rows: string[][], d = ',') => Papa.unparse(rows, { delimiter: d, newline: '\n' });
const isNum = (s: string) => s.trim() !== '' && Number.isFinite(Number(s));
const MISSING = new Set(['', 'na', 'n/a', 'null', 'nan', 'none', '-', '?']);
const colIdx = (head: string[], c: string) => {
  const i = head.findIndex((h) => h === c.trim());
  if (i >= 0) return i;
  if (/^\d+$/.test(c.trim()) && Number(c) >= 1 && Number(c) <= head.length) return Number(c) - 1;
  throw new Error(`Column not found: "${c}". Columns: ${head.join(', ')}`);
};
const pad = (rows: string[][]) => {
  const w = rows[0].map((_, i) => Math.max(...rows.map((r) => String(r[i] ?? '').length)));
  return rows.map((r) => r.map((c, i) => String(c ?? '').padEnd(w[i])).join('  ').trimEnd()).join('\n');
};

function stats(nums: number[]) {
  const s = [...nums].sort((x, y) => x - y);
  const n = s.length;
  const mean = s.reduce((x, y) => x + y, 0) / n;
  const pct = (p: number) => {
    const idx = (p / 100) * (n - 1);
    const lo = Math.floor(idx);
    return s[lo] + (s[Math.min(lo + 1, n - 1)] - s[lo]) * (idx - lo);
  };
  const varP = s.reduce((x, y) => x + (y - mean) ** 2, 0) / n;
  const varS = n > 1 ? (varP * n) / (n - 1) : NaN;
  const freq = new Map<number, number>();
  s.forEach((x) => freq.set(x, (freq.get(x) ?? 0) + 1));
  const mx = Math.max(...freq.values());
  const modes = [...freq].filter(([, c]) => c === mx).map(([v]) => v);
  return { n, sum: mean * n, mean, median: pct(50), min: s[0], max: s[n - 1], range: s[n - 1] - s[0], varP, varS, sdP: Math.sqrt(varP), sdS: Math.sqrt(varS), q1: pct(25), q3: pct(75), p90: pct(90), p95: pct(95), p99: pct(99), modes: mx > 1 ? modes : [] };
}
const f = (x: number) => (Number.isFinite(x) ? String(Math.round(x * 1e6) / 1e6) : 'n/a');

function sqlType(vals: string[]) {
  const v = vals.filter((x) => x !== '');
  if (v.length && v.every((x) => /^-?\d+$/.test(x) && !/^-?0\d/.test(x))) return 'INTEGER';
  if (v.length && v.every(isNum)) return 'NUMERIC';
  if (v.length && v.every((x) => /^(true|false)$/i.test(x))) return 'BOOLEAN';
  return 'TEXT';
}
const quoteId = (n: string, d: string) => (d === 'MySQL' ? `\`${n.replace(/`/g, '``')}\`` : d === 'SQL Server' ? `[${n.replace(/]/g, ']]')}]` : `"${n.replace(/"/g, '""')}"`);
function sqlOut(head: string[], rows: (string | null)[][], types: string[], o: O) {
  const t = quoteId(String(o.table) || 'my_table', String(o.dialect));
  const cols = head.map((h) => quoteId(h, String(o.dialect))).join(', ');
  const lit = (v: string | null, ty: string) => (v === null || (v === '' && o.emptyNull) ? 'NULL' : ty === 'INTEGER' || ty === 'NUMERIC' ? (isNum(v) ? v : `'${v.replace(/'/g, "''")}'`) : ty === 'BOOLEAN' ? v.toLowerCase() : `'${v.replace(/'/g, "''")}'`);
  let s = '';
  if (o.create) s += `CREATE TABLE ${t} (\n${head.map((h, i) => `  ${quoteId(h, String(o.dialect))} ${types[i]}`).join(',\n')}\n);\n\n`;
  const lines = rows.map((r) => `(${r.map((v, i) => lit(v, types[i])).join(', ')})`);
  const batch = Math.max(1, Number(o.batch) || 1);
  for (let i = 0; i < lines.length; i += batch) s += `INSERT INTO ${t} (${cols}) VALUES\n  ${lines.slice(i, i + batch).join(',\n  ')};\n`;
  return s;
}
const sqlOpts = [txt('table', 'Table name', 'my_table'), sel('dialect', 'Dialect', ['PostgreSQL', 'MySQL', 'SQL Server', 'SQLite']), num('batch', 'Rows per INSERT', 100), chk('create', 'Include CREATE TABLE', true), chk('emptyNull', 'Empty values as NULL', true)];

// ---- mock data
const FIRST = ['Alice', 'Bob', 'Carol', 'Dave', 'Eve', 'Frank', 'Grace', 'Heidi', 'Ivan', 'Judy', 'Mallory', 'Niaj', 'Olivia', 'Peggy', 'Rupert', 'Sybil', 'Trent', 'Victor', 'Wendy', 'Priya', 'Arjun', 'Mei', 'Hiro', 'Sofia'];
const LAST = ['Smith', 'Johnson', 'Brown', 'Taylor', 'Anderson', 'Thomas', 'Jackson', 'White', 'Harris', 'Martin', 'Garcia', 'Patel', 'Kumar', 'Chen', 'Kim', 'Sato', 'Rossi', 'Muller'];
const CITIES = ['London', 'Paris', 'Berlin', 'Tokyo', 'Mumbai', 'Toronto', 'Sydney', 'Madrid', 'Lagos', 'Austin', 'Seoul', 'Cairo'];
const COUNTRIES = ['United Kingdom', 'France', 'Germany', 'Japan', 'India', 'Canada', 'Australia', 'Spain', 'Nigeria', 'United States'];
const COMPANIES = ['Acme Corp', 'Globex', 'Initech', 'Umbrella', 'Hooli', 'Stark Industries', 'Wayne Enterprises', 'Soylent', 'Vandelay'];
const WORDS = 'lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua'.split(' ');
const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];
const ri = (a: number, b: number) => Math.floor(Math.random() * (b - a + 1)) + a;
const uuid4 = () => crypto.randomUUID();
const GEN: Record<string, (i: number, a?: number, b?: number) => string | number | boolean> = {
  id: (i) => i + 1,
  uuid: () => uuid4(),
  firstname: () => pick(FIRST),
  lastname: () => pick(LAST),
  fullname: () => `${pick(FIRST)} ${pick(LAST)}`,
  email: () => `${pick(FIRST).toLowerCase()}.${pick(LAST).toLowerCase()}${ri(1, 99)}@example.com`,
  phone: () => `+1-${ri(200, 999)}-${ri(200, 999)}-${ri(1000, 9999)}`,
  int: (_i, a, b) => ri(a ?? 0, b ?? 1000),
  float: (_i, a, b) => Math.round((a ?? 0) * 100 + Math.random() * (((b ?? 1000) - (a ?? 0)) * 100)) / 100,
  bool: () => Math.random() < 0.5,
  date: () => new Date(Date.now() - ri(0, 3650) * 864e5).toISOString().slice(0, 10),
  datetime: () => new Date(Date.now() - ri(0, 3650 * 864e5)).toISOString(),
  city: () => pick(CITIES),
  country: () => pick(COUNTRIES),
  company: () => pick(COMPANIES),
  word: () => pick(WORDS),
  sentence: () => { const s = Array.from({ length: ri(5, 10) }, () => pick(WORDS)).join(' '); return s[0].toUpperCase() + s.slice(1) + '.'; },
  ip: () => `${ri(1, 254)}.${ri(0, 255)}.${ri(0, 255)}.${ri(1, 254)}`,
  url: () => `https://${pick(WORDS)}${ri(1, 99)}.example.com/${pick(WORDS)}`,
  color: () => '#' + ri(0, 0xffffff).toString(16).padStart(6, '0'),
  username: () => `${pick(FIRST).toLowerCase()}_${ri(10, 999)}`,
};

export const DATA_SPECS: Record<string, Spec> = {
  'csv-analyzer': {
    input,
    opts: [sel('delim', 'Delimiter', Object.keys(DELIMS)), chk('header', 'First row is header', true)],
    run: (a, _b, o) => {
      const { head, rows, delimiter } = read(a, o.delim, o.header);
      const lines = [`Rows: ${rows.length}   Columns: ${head.length}   Delimiter: ${JSON.stringify(delimiter)}`, ''];
      head.forEach((h, i) => {
        const vals = rows.map((r) => r[i] ?? '');
        const filled = vals.filter((v) => v.trim() !== '');
        const uniq = new Set(filled);
        const numeric = filled.length > 0 && filled.every(isNum);
        lines.push(`[${i + 1}] ${h}`, `  type: ${numeric ? 'number' : filled.every((v) => /^(true|false)$/i.test(v)) && filled.length ? 'boolean' : filled.length && filled.every((v) => !Number.isNaN(Date.parse(v)) && /\d{4}|\d\/\d/.test(v)) ? 'date' : 'text'}`, `  filled: ${filled.length}   empty: ${vals.length - filled.length}   unique: ${uniq.size}`);
        if (numeric) {
          const s = stats(filled.map(Number));
          lines.push(`  min: ${f(s.min)}   max: ${f(s.max)}   mean: ${f(s.mean)}   median: ${f(s.median)}   std dev: ${f(s.sdP)}`);
        } else if (filled.length) {
          const c = new Map<string, number>();
          filled.forEach((v) => c.set(v, (c.get(v) ?? 0) + 1));
          lines.push('  top: ' + [...c].sort((x, y) => y[1] - x[1]).slice(0, 5).map(([v, n]) => `${v} (${n})`).join(', '));
        }
        lines.push('');
      });
      return lines.join('\n');
    },
  },
  'csv-cleaner': {
    input,
    opts: [chk('trim', 'Trim whitespace', true), chk('emptyRows', 'Remove empty rows', true), chk('emptyCols', 'Remove empty columns', true), chk('dups', 'Remove duplicate rows', true), chk('norm', 'Normalize headers (snake_case)'), chk('lower', 'Lowercase values')],
    ext: 'csv',
    run: (a, _b, o) => {
      const { head, rows } = read(a);
      let all = [head, ...rows].map((r) => head.map((_, i) => r[i] ?? ''));
      if (o.trim) all = all.map((r) => r.map((c) => c.trim().replace(/\s+/g, ' ')));
      if (o.lower) all = all.map((r, i) => (i === 0 ? r : r.map((c) => c.toLowerCase())));
      if (o.emptyRows) all = all.filter((r) => r.some((c) => c !== ''));
      if (o.emptyCols) {
        const keep = head.map((_, i) => all.slice(1).some((r) => r[i] !== '') || all[0][i] !== '').map((k, i) => k && (all.slice(1).some((r) => r[i] !== '')));
        all = all.map((r) => r.filter((_, i) => keep[i]));
      }
      if (o.dups) {
        const seen = new Set<string>();
        all = all.filter((r, i) => i === 0 || (!seen.has(JSON.stringify(r)) && !!seen.add(JSON.stringify(r))));
      }
      if (o.norm) all[0] = all[0].map((h) => h.trim().toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, ''));
      return out(all);
    },
  },
  'csv-validator': {
    input: { ...input, sample: 'id,name,name,\n1,Alice,x\n2,Bob,y,extra\n3,"unclosed,z\n' },
    opts: [sel('delim', 'Delimiter', Object.keys(DELIMS))],
    run: (a, _b, o) => {
      const r = Papa.parse<string[]>(a, { delimiter: DELIMS[String(o.delim)] ?? '', skipEmptyLines: 'greedy' });
      const issues: string[] = r.errors.map((e) => `Row ${(e.row ?? 0) + 1}: ${e.message} (${e.code})`);
      const head = r.data[0] ?? [];
      const seen = new Set<string>();
      head.forEach((h, i) => {
        if (h.trim() === '') issues.push(`Header: column ${i + 1} has an empty name`);
        if (seen.has(h) && h !== '') issues.push(`Header: duplicate column name "${h}"`);
        seen.add(h);
      });
      r.data.slice(1).forEach((row, i) => {
        if (row.length !== head.length && !r.errors.some((e) => e.row === i + 1 && e.type === 'FieldMismatch')) issues.push(`Row ${i + 2}: ${row.length} fields, expected ${head.length}`);
      });
      const uniq = [...new Set(issues)];
      return `${uniq.length ? 'INVALID' : 'VALID'}: ${r.data.length - 1} data rows, ${head.length} columns, delimiter ${JSON.stringify(r.meta.delimiter)}\n` + uniq.join('\n');
    },
  },
  'csv-delimiter-converter': {
    input,
    opts: [sel('from', 'From', Object.keys(DELIMS)), sel('to', 'To', ['Comma', 'Tab', 'Semicolon', 'Pipe'], 'Semicolon'), chk('quoteAll', 'Quote all fields')],
    ext: 'csv',
    run: (a, _b, o) => {
      const { rows, head } = read(a, o.from, false);
      void head;
      return Papa.unparse(rows, { delimiter: DELIMS[String(o.to)] || ',', newline: '\n', quotes: !!o.quoteAll });
    },
  },
  'tsv-csv-converter': {
    input: { ...input, sample: 'id\tname\tcity\n1\tAlice\tParis\n2\tBob\t"New York, NY"\n' },
    opts: [sel('mode', 'Direction', ['TSV to CSV', 'CSV to TSV'])],
    ext: 'csv',
    run: (a, _b, o) => {
      const to = o.mode === 'TSV to CSV';
      const { rows } = read(a, to ? 'Tab' : 'Comma', false);
      return Papa.unparse(rows, { delimiter: to ? ',' : '\t', newline: '\n' });
    },
  },
  'column-split-merge': {
    input: { ...input, sample: 'full_name,first,last\nAlice Smith,Al,S\nBob Jones,Bo,J\n' },
    opts: [sel('mode', 'Mode', ['Split column', 'Merge columns']), txt('cols', 'Column(s) (names or numbers, comma-separated for merge)', 'full_name'), txt('sep', 'Separator', ' '), txt('newName', 'New column name(s) (comma-separated)', 'first_name,last_name')],
    ext: 'csv',
    run: (a, _b, o) => {
      const { head, rows } = read(a);
      const sep = String(o.sep) === '' ? ' ' : String(o.sep);
      const names = String(o.newName).split(',').map((s) => s.trim()).filter(Boolean);
      if (o.mode === 'Split column') {
        const i = colIdx(head, String(o.cols));
        const parts = rows.map((r) => (r[i] ?? '').split(sep));
        const n = Math.max(1, ...parts.map((p) => p.length));
        const nh = Array.from({ length: n }, (_, k) => names[k] ?? `${head[i]}_${k + 1}`);
        return out([[...head, ...nh], ...rows.map((r, ri2) => [...head.map((_, k) => r[k] ?? ''), ...Array.from({ length: n }, (_, k) => parts[ri2][k] ?? '')])]);
      }
      const idx = String(o.cols).split(',').map((c) => colIdx(head, c));
      if (idx.length < 2) throw new Error('Merge needs two or more columns.');
      return out([[...head, names[0] ?? 'merged'], ...rows.map((r) => [...head.map((_, k) => r[k] ?? ''), idx.map((k) => r[k] ?? '').join(sep)])]);
    },
  },
  'sort-filter-data': {
    input,
    opts: [txt('sortCol', 'Sort by column', 'age'), sel('order', 'Order', ['Ascending', 'Descending']), sel('kind', 'Compare as', ['Auto', 'Number', 'Text']), txt('fCol', 'Filter column', 'city'), sel('op', 'Filter', ['(none)', 'equals', 'not equals', 'contains', '>', '<', '>=', '<=', 'is empty', 'not empty']), txt('fVal', 'Filter value', 'Paris')],
    ext: 'csv',
    run: (a, _b, o) => {
      const { head, rows } = read(a);
      let r = rows;
      if (o.op !== '(none)') {
        const fi = colIdx(head, String(o.fCol));
        const v = String(o.fVal);
        r = r.filter((row) => {
          const c = row[fi] ?? '';
          switch (o.op) {
            case 'equals': return c === v;
            case 'not equals': return c !== v;
            case 'contains': return c.toLowerCase().includes(v.toLowerCase());
            case '>': return Number(c) > Number(v);
            case '<': return Number(c) < Number(v);
            case '>=': return Number(c) >= Number(v);
            case '<=': return Number(c) <= Number(v);
            case 'is empty': return c.trim() === '';
            default: return c.trim() !== '';
          }
        });
      }
      if (String(o.sortCol).trim()) {
        const si = colIdx(head, String(o.sortCol));
        const numeric = o.kind === 'Number' || (o.kind === 'Auto' && r.every((x) => (x[si] ?? '') === '' || isNum(x[si])));
        const dir = o.order === 'Descending' ? -1 : 1;
        r = [...r].sort((x, y) => {
          const p = x[si] ?? '';
          const q = y[si] ?? '';
          if (p === '' || q === '') return p === q ? 0 : p === '' ? 1 : -1;
          return dir * (numeric ? Number(p) - Number(q) : p.localeCompare(q));
        });
      }
      return out([head, ...r]);
    },
  },
  'duplicate-row-finder': {
    input,
    opts: [txt('keys', 'Key columns (comma-separated, blank = whole row)', ''), chk('ci', 'Ignore case'), sel('mode', 'Output', ['Report', 'Unique rows (CSV)', 'Duplicates only (CSV)'])],
    run: (a, _b, o) => {
      const { head, rows } = read(a);
      const idx = String(o.keys).split(',').filter((s) => s.trim()).map((c) => colIdx(head, c));
      const key = (r: string[]) => JSON.stringify((idx.length ? idx.map((i) => r[i] ?? '') : head.map((_, i) => r[i] ?? '')).map((x) => (o.ci ? x.toLowerCase() : x)));
      const groups = new Map<string, number[]>();
      rows.forEach((r, i) => groups.set(key(r), [...(groups.get(key(r)) ?? []), i]));
      const dupGroups = [...groups.values()].filter((g) => g.length > 1);
      if (o.mode === 'Unique rows (CSV)') return out([head, ...[...groups.values()].map((g) => rows[g[0]])]);
      if (o.mode === 'Duplicates only (CSV)') return out([head, ...dupGroups.flatMap((g) => g.slice(1).map((i) => rows[i]))]);
      const extra = dupGroups.reduce((s, g) => s + g.length - 1, 0);
      return `${rows.length} rows, ${groups.size} unique, ${extra} duplicate row(s) in ${dupGroups.length} group(s)\n\n` + dupGroups.map((g) => `Data rows ${g.map((i) => i + 2).join(', ')} (file line numbers): ${rows[g[0]].join(' | ')}`).join('\n');
    },
  },
  'missing-value-analyzer': {
    input,
    opts: [txt('tokens', 'Extra tokens treated as missing (comma-separated)', '')],
    run: (a, _b, o) => {
      const { head, rows } = read(a);
      const extra = new Set(String(o.tokens).split(',').map((s) => s.trim().toLowerCase()).filter(Boolean));
      const miss = (v: string | undefined) => MISSING.has((v ?? '').trim().toLowerCase()) || extra.has((v ?? '').trim().toLowerCase());
      const table: string[][] = [['Column', 'Missing', '% missing', 'Complete']];
      head.forEach((h, i) => {
        const m = rows.filter((r) => miss(r[i])).length;
        table.push([h, String(m), rows.length ? ((m / rows.length) * 100).toFixed(1) + '%' : '0%', String(rows.length - m)]);
      });
      const bad = rows.filter((r) => head.some((_, i) => miss(r[i]))).length;
      return `${rows.length} rows; ${bad} row(s) have at least one missing value; ${rows.length - bad} fully complete.\n(Missing = empty, NA, N/A, null, NaN, none, -, ?)\n\n${pad(table)}`;
    },
  },
  'statistics-calculator': {
    input: { label: 'Numbers (separated by spaces, commas or new lines)', sample: '12, 15, 15, 18, 22\n25 30 41 15', rows: 6 },
    run: (a) => {
      const nums = (a.match(/-?\d+(?:\.\d+)?(?:e[+-]?\d+)?/gi) ?? []).map(Number);
      if (!nums.length) throw new Error('Enter some numbers.');
      const s = stats(nums);
      return [`Count: ${s.n}`, `Sum: ${f(s.sum)}`, `Mean: ${f(s.mean)}`, `Median: ${f(s.median)}`, `Mode: ${s.modes.length ? s.modes.map(f).join(', ') : 'none (all values unique)'}`, `Min: ${f(s.min)}`, `Max: ${f(s.max)}`, `Range: ${f(s.range)}`, `Variance (population): ${f(s.varP)}`, `Variance (sample): ${f(s.varS)}`, `Std deviation (population): ${f(s.sdP)}`, `Std deviation (sample): ${f(s.sdS)}`, `Q1 (25th pct): ${f(s.q1)}`, `Q3 (75th pct): ${f(s.q3)}`, `IQR: ${f(s.q3 - s.q1)}`, `90th percentile: ${f(s.p90)}`, `95th percentile: ${f(s.p95)}`, `99th percentile: ${f(s.p99)}`].join('\n');
    },
  },
  'csv-to-sql': {
    input,
    opts: sqlOpts,
    ext: 'sql',
    run: (a, _b, o) => {
      const { head, rows } = read(a);
      const full = rows.map((r) => head.map((_, i) => r[i] ?? ''));
      return sqlOut(head, full, head.map((_, i) => sqlType(full.map((r) => r[i]))), o);
    },
  },
  'json-to-sql': {
    input: { label: 'JSON array of objects', sample: '[{"id":1,"name":"Alice","active":true,"score":9.5},{"id":2,"name":"O\'Brien","active":false,"score":null}]' },
    opts: sqlOpts,
    ext: 'sql',
    run: (a, _b, o) => {
      const v = parseJson(a);
      const arr = Array.isArray(v) ? v : [v];
      if (!arr.length || arr.some((x) => !x || typeof x !== 'object' || Array.isArray(x))) throw new Error('Expected an array of JSON objects.');
      const head = [...new Set(arr.flatMap((x) => Object.keys(x)))];
      const rows = arr.map((x) => head.map((k) => { const val = (x as Record<string, unknown>)[k]; return val === null || val === undefined ? null : typeof val === 'object' ? JSON.stringify(val) : String(val); }));
      const types = head.map((_, i) => sqlType(rows.map((r) => r[i] ?? '')));
      return sqlOut(head, rows, types, { ...o, emptyNull: true });
    },
  },
  'mock-data-generator': {
    input: { label: 'Fields (one per line, name:type; int/float take a range like int(18,65))', sample: 'id:id\nname:fullname\nemail:email\nage:int(18,65)\ncity:city\nactive:bool\njoined:date', rows: 8 },
    opts: [num('count', 'Rows', 10), sel('format', 'Format', ['JSON', 'CSV'])],
    gen: true,
    run: (a, _b, o) => {
      const fields = a.split('\n').map((l) => l.trim()).filter(Boolean).map((l) => {
        const c = l.indexOf(':');
        const n = (c < 0 ? l : l.slice(0, c)).trim();
        const spec = c < 0 ? 'word' : l.slice(c + 1).trim();
        const m = /^([A-Za-z]+)(?:\(\s*(-?[\d.]+)\s*,\s*(-?[\d.]+)\s*\))?$/.exec(spec);
        const g = GEN[(m ? m[1] : spec).toLowerCase()];
        if (!g) throw new Error(`Unknown type "${spec}". Available: ${Object.keys(GEN).join(', ')} (int and float accept a range, e.g. int(18,65))`);
        const lo = m?.[2] !== undefined ? Number(m[2]) : undefined;
        const hi = m?.[3] !== undefined ? Number(m[3]) : undefined;
        return [n, (i: number) => g(i, lo, hi)] as const;
      });
      if (!fields.length) throw new Error('Add at least one field.');
      const n = Math.min(10000, Math.max(1, Number(o.count) || 1));
      const data = Array.from({ length: n }, (_, i) => Object.fromEntries(fields.map(([k, g]) => [k, g(i)])));
      return o.format === 'JSON' ? JSON.stringify(data, null, 2) : Papa.unparse(data, { newline: '\n' });
    },
  },
};
export { sel, area };
