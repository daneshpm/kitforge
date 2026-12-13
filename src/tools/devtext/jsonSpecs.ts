import * as yaml from 'js-yaml';
import { chk, num, sel, txt, type Spec } from './types';

const SAMPLE = '{"name":"KitForge","version":2,"tags":["a","b"],"owner":{"id":7,"active":true,"email":null},"items":[{"sku":"x1","qty":2},{"sku":"x2","qty":5,"note":"gift"}]}';


/** Finds the offset of the first syntax error (or -1) with a tiny recursive-descent scanner. */
function errorOffset(s: string): number {
  let i = 0;
  const ws = () => { while (i < s.length && /[ \t\r\n]/.test(s[i])) i++; };
  const fail = () => { throw i; };
  const val = (): void => {
    ws();
    const c = s[i];
    if (c === '{') {
      i++; ws();
      if (s[i] === '}') { i++; return; }
      for (;;) {
        ws(); if (s[i] !== '"') fail(); str(); ws();
        if (s[i] !== ':') fail(); i++; val(); ws();
        if (s[i] === ',') { i++; continue; }
        if (s[i] === '}') { i++; return; }
        fail();
      }
    } else if (c === '[') {
      i++; ws();
      if (s[i] === ']') { i++; return; }
      for (;;) {
        val(); ws();
        if (s[i] === ',') { i++; continue; }
        if (s[i] === ']') { i++; return; }
        fail();
      }
    } else if (c === '"') str();
    else {
      const m = /^(?:-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?|true|false|null)/.exec(s.slice(i));
      if (!m) fail();
      i += (m as RegExpExecArray)[0].length;
    }
  };
  const str = () => {
    i++;
    while (i < s.length && s[i] !== '"') {
      if (s[i] === '\\') { i++; if (!/["\\/bfnrtu]/.test(s[i] ?? '')) fail(); }
      else if (s.charCodeAt(i) < 32) fail();
      i++;
    }
    if (s[i] !== '"') fail();
    i++;
  };
  try {
    val(); ws();
    if (i < s.length) return i;
    return -1;
  } catch (e) {
    return typeof e === 'number' ? e : -1;
  }
}

export function parseJson(s: string): unknown {
  try {
    return JSON.parse(s);
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    let pos = -1;
    const m = /position (\d+)/.exec(msg);
    if (m) pos = Number(m[1]);
    else pos = errorOffset(s);
    const lc = /line (\d+) column (\d+)/.exec(msg);
    if (lc) throw new Error(`Invalid JSON at line ${lc[1]}, column ${lc[2]}: ${msg}`);
    if (pos >= 0) {
      const before = s.slice(0, pos).split('\n');
      throw new Error(`Invalid JSON at line ${before.length}, column ${before[before.length - 1].length + 1}: ${msg}`);
    }
    throw new Error(`Invalid JSON: ${msg}`);
  }
}

const typeOf = (v: unknown) => (v === null ? 'null' : Array.isArray(v) ? 'array' : typeof v);
const depth = (v: unknown): number => (v && typeof v === 'object' ? 1 + Math.max(0, ...Object.values(v).map(depth)) : 0);
const count = (v: unknown): number => (v && typeof v === 'object' ? 1 + Object.values(v).reduce<number>((s, x) => s + count(x), 0) : 1);

function sortKeys(v: unknown, desc: boolean): unknown {
  if (Array.isArray(v)) return v.map((x) => sortKeys(x, desc));
  if (v && typeof v === 'object') {
    const keys = Object.keys(v).sort((x, y) => (desc ? y.localeCompare(x) : x.localeCompare(y)));
    return Object.fromEntries(keys.map((k) => [k, sortKeys((v as Record<string, unknown>)[k], desc)]));
  }
  return v;
}

function flatten(v: unknown, d: string, prefix = '', out: Record<string, unknown> = {}): Record<string, unknown> {
  if (v && typeof v === 'object' && Object.keys(v).length > 0) {
    for (const [k, x] of Object.entries(v)) flatten(x, d, prefix ? (Array.isArray(v) ? `${prefix}[${k}]` : prefix + d + k) : Array.isArray(v) ? `[${k}]` : k, out);
  } else out[prefix] = v;
  return out;
}
function unflatten(o: Record<string, unknown>, d: string): unknown {
  const root: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(o)) {
    const parts: (string | number)[] = [];
    for (const seg of key.split(d)) {
      const m = /^([^[\]]*)((?:\[\d+\])*)$/.exec(seg);
      if (m) {
        if (m[1] !== '') parts.push(m[1]);
        for (const i of m[2].matchAll(/\[(\d+)\]/g)) parts.push(Number(i[1]));
      } else parts.push(seg);
    }
    let cur = root as Record<string | number, unknown>;
    parts.forEach((p, i) => {
      if (i === parts.length - 1) cur[p] = val;
      else {
        if (cur[p] === undefined || typeof cur[p] !== 'object' || cur[p] === null) cur[p] = typeof parts[i + 1] === 'number' ? [] : {};
        cur = cur[p] as Record<string | number, unknown>;
      }
    });
  }
  return root;
}

// ---- JSON diff
function diff(a: unknown, b: unknown, path: string, out: string[]) {
  if (JSON.stringify(a) === JSON.stringify(b)) return;
  const ta = typeOf(a);
  const tb = typeOf(b);
  if (ta !== tb || (ta !== 'object' && ta !== 'array')) {
    out.push(`~ ${path || '$'}: ${JSON.stringify(a)} -> ${JSON.stringify(b)}`);
    return;
  }
  const A = a as Record<string, unknown>;
  const B = b as Record<string, unknown>;
  const keys = new Set([...Object.keys(A), ...Object.keys(B)]);
  for (const k of keys) {
    const p = ta === 'array' ? `${path}[${k}]` : path ? `${path}.${k}` : k;
    if (!(k in A)) out.push(`+ ${p}: ${JSON.stringify(B[k])}`);
    else if (!(k in B)) out.push(`- ${p}: ${JSON.stringify(A[k])}`);
    else diff(A[k], B[k], p, out);
  }
}

// ---- schema
type S = Record<string, unknown>;
function schemaOf(v: unknown): S {
  if (v === null) return { type: 'null' };
  if (Array.isArray(v)) {
    const items = v.map(schemaOf);
    if (!items.length) return { type: 'array', items: {} };
    return { type: 'array', items: items.reduce(mergeSchema) };
  }
  if (typeof v === 'object') {
    const props: Record<string, S> = {};
    for (const [k, x] of Object.entries(v as object)) props[k] = schemaOf(x);
    return { type: 'object', properties: props, required: Object.keys(props) };
  }
  if (typeof v === 'number') return { type: Number.isInteger(v) ? 'integer' : 'number' };
  return { type: typeof v };
}
function mergeSchema(a: S, b: S): S {
  if (JSON.stringify(a) === JSON.stringify(b)) return a;
  const ta = a.type as string | string[];
  const tb = b.type as string | string[];
  if (ta === 'object' && tb === 'object') {
    const pa = a.properties as Record<string, S>;
    const pb = b.properties as Record<string, S>;
    const props: Record<string, S> = {};
    for (const k of new Set([...Object.keys(pa), ...Object.keys(pb)])) props[k] = k in pa && k in pb ? mergeSchema(pa[k], pb[k]) : (pa[k] ?? pb[k]);
    const ra = a.required as string[];
    const rb = b.required as string[];
    return { type: 'object', properties: props, required: ra.filter((k) => rb.includes(k)) };
  }
  if (ta === 'array' && tb === 'array') return { type: 'array', items: mergeSchema(a.items as S, b.items as S) };
  const types = new Set<string>([...(Array.isArray(ta) ? ta : [ta]), ...(Array.isArray(tb) ? tb : [tb])]);
  if (types.has('number')) types.delete('integer');
  return types.size === 1 ? { type: [...types][0] } : { type: [...types] };
}

// ---- TypeScript
const ident = (k: string) => (/^[A-Za-z_$][\w$]*$/.test(k) ? k : JSON.stringify(k));
const pascal = (s: string) => s.replace(/(^|[^A-Za-z0-9]+)([A-Za-z0-9])/g, (_m, _a, c: string) => c.toUpperCase()) || 'Item';
function tsType(v: unknown, name: string, decls: string[], useType: boolean): string {
  if (v === null) return 'null';
  if (Array.isArray(v)) {
    if (!v.length) return 'unknown[]';
    const objs = v.filter((x) => x && typeof x === 'object' && !Array.isArray(x));
    if (objs.length === v.length) {
      const keys = new Set(objs.flatMap((o) => Object.keys(o)));
      const merged: Record<string, unknown> = {};
      const optional = new Set<string>();
      for (const k of keys) {
        const present = objs.filter((o) => k in o);
        if (present.length < objs.length) optional.add(k);
        merged[k] = present.map((o) => (o as Record<string, unknown>)[k]);
      }
      return `${tsObj(merged, pascal(name.replace(/s$/, '')), decls, useType, optional, true)}[]`;
    }
    const ts = [...new Set(v.map((x) => tsType(x, name, decls, useType)))];
    return ts.length > 1 ? `(${ts.join(' | ')})[]` : `${ts[0]}[]`;
  }
  if (typeof v === 'object') return tsObj(v as Record<string, unknown>, pascal(name), decls, useType, new Set(), false);
  return typeof v;
}
function tsObj(o: Record<string, unknown>, name: string, decls: string[], useType: boolean, optional: Set<string>, multi: boolean): string {
  const lines = Object.entries(o).map(([k, v]) => {
    let t: string;
    if (multi) {
      const vals = v as unknown[];
      t = [...new Set(vals.map((x) => tsType(x, k, decls, useType)))].join(' | ');
    } else t = tsType(v, k, decls, useType);
    return `  ${ident(k)}${optional.has(k) ? '?' : ''}: ${t};`;
  });
  const body = useType ? `export type ${name} = {\n${lines.join('\n')}\n};` : `export interface ${name} {\n${lines.join('\n')}\n}`;
  if (!decls.includes(body)) decls.push(body);
  return name;
}

// ---- JSONPath
type Node = { path: string; value: unknown };
function jsonPath(root: unknown, expr: string): Node[] {
  let i = 0;
  const s = expr.trim();
  if (s[0] !== '$') throw new Error('JSONPath must start with $');
  i = 1;
  let cur: Node[] = [{ path: '$', value: root }];
  const kids = (n: Node): Node[] =>
    Array.isArray(n.value)
      ? n.value.map((v, k) => ({ path: `${n.path}[${k}]`, value: v }))
      : n.value && typeof n.value === 'object'
        ? Object.entries(n.value).map(([k, v]) => ({ path: `${n.path}['${k}']`, value: v }))
        : [];
  const desc = (n: Node): Node[] => [n, ...kids(n).flatMap(desc)];
  const get = (n: Node, k: string | number): Node[] => {
    if (n.value && typeof n.value === 'object' && Object.prototype.hasOwnProperty.call(n.value, k))
      return [{ path: typeof k === 'number' ? `${n.path}[${k}]` : `${n.path}['${k}']`, value: (n.value as Record<string | number, unknown>)[k] }];
    return [];
  };
  const evalFilter = (n: Node, f: string): boolean => {
    const m = /^(@[\w.[\]'"]*)\s*(==|!=|>=|<=|>|<|=~)?\s*(.*)$/.exec(f.trim());
    if (!m) throw new Error(`Unsupported filter: ${f}`);
    const sub = m[1] === '@' ? [n] : jsonPath(n.value, '$' + m[1].slice(1)).map((x) => ({ path: x.path, value: x.value }));
    if (!m[2]) return sub.length > 0 && sub[0].value !== undefined;
    let rhs: unknown;
    const r = m[3].trim();
    if (m[2] === '=~') {
      const rm = /^\/(.*)\/([a-z]*)$/.exec(r);
      if (!rm) throw new Error('Regex must be /pattern/flags');
      return sub.some((x) => new RegExp(rm[1], rm[2]).test(String(x.value)));
    }
    try {
      rhs = JSON.parse(r.replace(/^'(.*)'$/, (_x, g: string) => JSON.stringify(g)));
    } catch {
      rhs = r;
    }
    return sub.some((x) => {
      const l = x.value as number;
      const rr = rhs as number;
      switch (m[2]) {
        case '==': return l === rr;
        case '!=': return l !== rr;
        case '>': return l > rr;
        case '<': return l < rr;
        case '>=': return l >= rr;
        default: return l <= rr;
      }
    });
  };
  while (i < s.length) {
    if (s.startsWith('..', i)) {
      i += 2;
      const all = cur.flatMap(desc);
      if (s[i] === '[') {
        cur = all;
        continue;
      }
      const m = /^(\*|[\w$-]+)/.exec(s.slice(i));
      if (!m) throw new Error('Bad recursive descent');
      i += m[1].length;
      cur = m[1] === '*' ? all.flatMap(kids) : all.flatMap((n) => get(n, m[1]));
    } else if (s[i] === '.') {
      i++;
      const m = /^(\*|[\w$-]+)/.exec(s.slice(i));
      if (!m) throw new Error(`Unexpected token at ${i}`);
      i += m[1].length;
      cur = m[1] === '*' ? cur.flatMap(kids) : cur.flatMap((n) => get(n, m[1]));
    } else if (s[i] === '[') {
      let depthN = 0;
      let j = i;
      let q = '';
      for (; j < s.length; j++) {
        const c = s[j];
        if (q) {
          if (c === q) q = '';
        } else if (c === "'" || c === '"') q = c;
        else if (c === '[') depthN++;
        else if (c === ']' && --depthN === 0) break;
      }
      if (j >= s.length) throw new Error('Unclosed [');
      const inner = s.slice(i + 1, j).trim();
      i = j + 1;
      if (inner === '*') cur = cur.flatMap(kids);
      else if (inner.startsWith('?')) cur = cur.flatMap(kids).filter((n) => evalFilter(n, inner.replace(/^\?\(?/, '').replace(/\)$/, '')));
      else if (/^-?\d*:-?\d*$/.test(inner)) {
        const [x, y] = inner.split(':');
        cur = cur.flatMap((n) => {
          if (!Array.isArray(n.value)) return [];
          const len = n.value.length;
          let st = x === '' ? 0 : Number(x);
          let en = y === '' ? len : Number(y);
          if (st < 0) st += len;
          if (en < 0) en += len;
          return kids(n).slice(Math.max(0, st), Math.min(len, en));
        });
      } else {
        const keys = inner.split(/,(?=(?:[^'"]*['"][^'"]*['"])*[^'"]*$)/).map((k) => k.trim());
        cur = cur.flatMap((n) =>
          keys.flatMap((k) => {
            if (/^['"]/.test(k)) return get(n, k.slice(1, -1));
            let idx = Number(k);
            if (!Number.isInteger(idx)) throw new Error(`Bad index: ${k}`);
            if (idx < 0 && Array.isArray(n.value)) idx += n.value.length;
            return Array.isArray(n.value) ? get(n, idx) : [];
          })
        );
      }
    } else throw new Error(`Unexpected character '${s[i]}' at ${i}`);
  }
  return cur;
}

const jsonIn = { label: 'JSON', sample: SAMPLE, rows: 10 };

export const JSON_SPECS: Record<string, Spec> = {
  'json-validator': {
    input: jsonIn,
    run: (a) => {
      const v = parseJson(a);
      return `Valid JSON\nRoot type: ${typeOf(v)}\nNesting depth: ${depth(v)}\nTotal nodes: ${count(v)}\nSize: ${new Blob([a]).size} bytes`;
    },
  },
  'json-diff': {
    input: { label: 'Original JSON', sample: '{"a":1,"b":[1,2],"c":{"d":true}}' },
    input2: { label: 'Modified JSON', sample: '{"a":2,"b":[1,2,3],"c":{"d":true},"e":"new"}' },
    run: (a, b) => {
      const out: string[] = [];
      diff(parseJson(a), parseJson(b), '', out);
      return out.length ? `${out.length} difference(s)\n\n${out.join('\n')}` : 'No differences: the two JSON documents are equal.';
    },
  },
  'json-schema-generator': {
    input: jsonIn,
    ext: 'json',
    run: (a) => JSON.stringify({ $schema: 'http://json-schema.org/draft-07/schema#', ...schemaOf(parseJson(a)) }, null, 2),
  },
  'json-to-typescript': {
    input: jsonIn,
    opts: [txt('root', 'Root type name', 'Root'), sel('kind', 'Declaration', ['interface', 'type'])],
    ext: 'ts',
    run: (a, _b, o) => {
      const v = parseJson(a);
      const decls: string[] = [];
      const t = tsType(v, String(o.root) || 'Root', decls, o.kind === 'type');
      const name = pascal(String(o.root) || 'Root');
      if (!decls.length || !decls.some((d) => d.includes(` ${name}`))) decls.push(`export type ${name} = ${t};`);
      else if (t !== name) decls.push(`export type ${name}List = ${t};`);
      return decls.reverse().join('\n\n');
    },
  },
  'json-flatten-unflatten': {
    input: jsonIn,
    opts: [sel('mode', 'Mode', ['Flatten', 'Unflatten']), txt('delim', 'Delimiter', '.')],
    ext: 'json',
    run: (a, _b, o) => {
      const v = parseJson(a);
      const d = String(o.delim) || '.';
      if (o.mode === 'Flatten') return JSON.stringify(flatten(v, d), null, 2);
      if (!v || typeof v !== 'object' || Array.isArray(v)) throw new Error('Unflatten needs a JSON object of path keys.');
      return JSON.stringify(unflatten(v as Record<string, unknown>, d), null, 2);
    },
  },
  'json-escape-unescape': {
    input: { label: 'Text', sample: 'He said "hi"\nline two\ttab \\ slash', rows: 8 },
    opts: [sel('mode', 'Mode', ['Escape', 'Unescape'])],
    run: (a, _b, o) => {
      if (o.mode === 'Escape') return JSON.stringify(a).slice(1, -1);
      const t = a.trim();
      const s = t.startsWith('"') && t.endsWith('"') && t.length > 1 ? t : `"${t}"`;
      try {
        return JSON.parse(s) as string;
      } catch {
        throw new Error('Not a valid escaped JSON string (check for unescaped quotes or bad \\ sequences).');
      }
    },
  },
  'json-minifier': { input: { label: 'JSON', sample: '{\n  "a": 1,\n  "b": [1, 2, 3]\n}' }, ext: 'json', run: (a) => JSON.stringify(parseJson(a)) },
  'json-sort-keys': {
    input: { label: 'JSON', sample: '{"zebra":1,"apple":{"y":2,"x":1},"mango":[{"b":1,"a":2}]}' },
    opts: [sel('order', 'Order', ['Ascending', 'Descending']), num('indent', 'Indent', 2)],
    ext: 'json',
    run: (a, _b, o) => JSON.stringify(sortKeys(parseJson(a), o.order === 'Descending'), null, Math.max(0, Math.min(8, Number(o.indent)))),
  },
  'jsonpath-tester': {
    input: jsonIn,
    input2: { label: 'JSONPath expression', sample: '$.items[?(@.qty>2)].sku', rows: 3 },
    run: (a, b) => {
      const doc = parseJson(a);
      if (!b.trim()) return 'Enter a JSONPath expression below (it must start with $).';
      const res = jsonPath(doc, b);
      return `${res.length} match(es)\n\n` + res.map((r) => `${r.path}\n${JSON.stringify(r.value, null, 2)}`).join('\n\n');
    },
  },
  'yaml-json-converter': {
    input: { label: 'Input', sample: 'name: KitForge\nitems:\n  - a\n  - b\nnested:\n  k: 1\n' },
    opts: [sel('mode', 'Convert', ['YAML to JSON', 'JSON to YAML']), num('indent', 'Indent', 2)],
    run: (a, _b, o) => {
      if (o.mode === 'YAML to JSON') {
        const docs = yaml.loadAll(a);
        return JSON.stringify(docs.length === 1 ? docs[0] : docs, null, Number(o.indent) || 2);
      }
      return yaml.dump(parseJson(a), { indent: Number(o.indent) || 2, lineWidth: -1 });
    },
  },
};
export { chk };
