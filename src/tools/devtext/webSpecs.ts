import { chk, num, sel, txt, area, type Spec, type O } from './types';
import { parseJson } from './jsonSpecs';

// ---------- requests
interface Req { method: string; url: string; headers: [string, string][]; body?: string; user?: string }
function shellSplit(s: string): string[] {
  const t: string[] = [];
  let cur = '';
  let has = false;
  let q = '';
  const src = s.replace(/\\\r?\n/g, ' ').replace(/\^\r?\n/g, ' ');
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (q) {
      if (c === q) q = '';
      else if (q === '"' && c === '\\' && /["\\$`]/.test(src[i + 1] ?? '')) cur += src[++i];
      else cur += c;
    } else if (c === "'" || c === '"') {
      q = c;
      has = true;
    } else if (/\s/.test(c)) {
      if (has || cur) t.push(cur);
      cur = '';
      has = false;
    } else if (c === '\\' && i + 1 < src.length) cur += src[++i];
    else cur += c;
  }
  if (q) throw new Error('Unterminated quote in cURL command.');
  if (has || cur) t.push(cur);
  return t;
}
function parseCurl(s: string): Req {
  const tok = shellSplit(s.trim());
  if (tok[0] !== 'curl') throw new Error('Command must start with "curl".');
  const r: Req = { method: '', url: '', headers: [] };
  const data: string[] = [];
  for (let i = 1; i < tok.length; i++) {
    const t = tok[i];
    const eq = /^(--[\w-]+)=(.*)$/s.exec(t);
    const name = eq ? eq[1] : t;
    const getV = (): string => {
      if (eq) return eq[2];
      i++;
      if (i >= tok.length) throw new Error(`Option ${name} needs a value.`);
      return tok[i];
    };
    if (name === '-X' || name === '--request') r.method = getV().toUpperCase();
    else if (name === '-H' || name === '--header') {
      const h = getV();
      const k = h.indexOf(':');
      if (k > 0) r.headers.push([h.slice(0, k).trim(), h.slice(k + 1).trim()]);
    } else if (['-d', '--data', '--data-raw', '--data-binary', '--data-ascii', '--data-urlencode'].includes(name)) data.push(getV());
    else if (name === '--json') {
      data.push(getV());
      if (!r.headers.some(([k]) => k.toLowerCase() === 'content-type')) r.headers.push(['Content-Type', 'application/json']);
      if (!r.headers.some(([k]) => k.toLowerCase() === 'accept')) r.headers.push(['Accept', 'application/json']);
    } else if (name === '-u' || name === '--user') r.user = getV();
    else if (name === '-A' || name === '--user-agent') r.headers.push(['User-Agent', getV()]);
    else if (name === '-b' || name === '--cookie') r.headers.push(['Cookie', getV()]);
    else if (name === '-e' || name === '--referer') r.headers.push(['Referer', getV()]);
    else if (name === '--url') r.url = getV();
    else if (name === '-I' || name === '--head') r.method = 'HEAD';
    else if (name.startsWith('-') && name !== '-') {
      if (['-o', '--output', '-m', '--max-time', '--connect-timeout', '-x', '--proxy', '-F', '--form', '-T', '--upload-file', '--cacert', '--cert', '--key'].includes(name)) getV();
    } else if (!r.url) r.url = t;
  }
  if (!r.url) throw new Error('No URL found in the cURL command.');
  if (data.length) r.body = data.join('&');
  if (!r.method) r.method = r.body !== undefined ? 'POST' : 'GET';
  return r;
}
function reqFromOpts(o: O): Req {
  const url = String(o.url).trim();
  if (!url) throw new Error('Enter a URL.');
  const headers = String(o.headers).split('\n').map((l) => l.trim()).filter(Boolean).map((l) => {
    const k = l.indexOf(':');
    if (k < 1) throw new Error(`Bad header line (use Name: value): ${l}`);
    return [l.slice(0, k).trim(), l.slice(k + 1).trim()] as [string, string];
  });
  const method = String(o.method);
  const noBody = method === 'GET' || method === 'HEAD';
  return { method, url, headers, body: noBody ? undefined : String(o.body) || undefined };
}
const q = (s: string) => JSON.stringify(s);
const isJsonBody = (b?: string) => {
  if (!b) return false;
  try {
    JSON.parse(b);
    return true;
  } catch {
    return false;
  }
};
function toFetch(r: Req): string {
  const h = [...r.headers];
  if (r.user) h.push(['Authorization', 'Basic ' + btoa(r.user)]);
  const parts = [`  method: ${q(r.method)}`];
  if (h.length) parts.push(`  headers: {\n${h.map(([k, v]) => `    ${q(k)}: ${q(v)}`).join(',\n')}\n  }`);
  if (r.body !== undefined) parts.push(isJsonBody(r.body) && h.some(([k, v]) => /content-type/i.test(k) && /json/i.test(v)) ? `  body: JSON.stringify(${JSON.stringify(JSON.parse(r.body), null, 2).replace(/\n/g, '\n  ')})` : `  body: ${q(r.body)}`);
  return `const response = await fetch(${q(r.url)}, {\n${parts.join(',\n')}\n});\nif (!response.ok) throw new Error(\`HTTP \${response.status}\`);\nconst data = await response.json();\nconsole.log(data);`;
}
function toAxios(r: Req): string {
  const cfg = [`  method: ${q(r.method.toLowerCase())}`, `  url: ${q(r.url)}`];
  if (r.headers.length) cfg.push(`  headers: {\n${r.headers.map(([k, v]) => `    ${q(k)}: ${q(v)}`).join(',\n')}\n  }`);
  if (r.user) {
    const [u, ...p] = r.user.split(':');
    cfg.push(`  auth: { username: ${q(u)}, password: ${q(p.join(':'))} }`);
  }
  if (r.body !== undefined) cfg.push(isJsonBody(r.body) ? `  data: ${JSON.stringify(JSON.parse(r.body), null, 2).replace(/\n/g, '\n  ')}` : `  data: ${q(r.body)}`);
  return `import axios from 'axios';\n\nconst response = await axios({\n${cfg.join(',\n')}\n});\nconsole.log(response.data);`;
}
function toPython(r: Req): string {
  let s = 'import requests\n\n';
  if (r.headers.length) s += `headers = {\n${r.headers.map(([k, v]) => `    ${q(k)}: ${q(v)}`).join(',\n')}\n}\n`;
  if (r.body !== undefined) s += `data = ${q(r.body)}\n`;
  const kw = [r.headers.length ? 'headers=headers' : '', r.body !== undefined ? 'data=data' : '', r.user ? `auth=(${r.user.split(':').map(q).join(', ')})` : ''].filter(Boolean);
  return s + `\nresponse = requests.request(${[q(r.method), q(r.url), ...kw].join(', ')})\nprint(response.status_code)\nprint(response.text)`;
}
function toCurl(r: Req): string {
  const sh = (s: string) => `'${s.replace(/'/g, `'\\''`)}'`;
  const l = [`curl -X ${r.method} ${sh(r.url)}`];
  r.headers.forEach(([k, v]) => l.push(`-H ${sh(`${k}: ${v}`)}`));
  if (r.user) l.push(`-u ${sh(r.user)}`);
  if (r.body !== undefined) l.push(`--data-raw ${sh(r.body)}`);
  return l.join(' \\\n  ');
}
const reqOpts = [sel('method', 'Method', ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS'], 'POST'), txt('url', 'URL', 'https://api.example.com/users'), area('headers', 'Headers (Name: value per line)', 'Content-Type: application/json\nAuthorization: Bearer TOKEN'), area('body', 'Body', '{"name":"Alice"}')];

// ---------- URL
const TRACK = /^(utm_[\w-]+|fbclid|gclid|gclsrc|dclid|msclkid|mc_cid|mc_eid|igshid|yclid|twclid|ttclid|li_fat_id|_ga|_gl|vero_id|mkt_tok|oly_enc_id|oly_anon_id|wickedid|s_cid|cmpid|ref_src|ref_url|spm)$/i;
function toUrl(s: string): URL {
  const t = s.trim();
  try {
    return new URL(t);
  } catch {
    try {
      return new URL('https://' + t);
    } catch {
      throw new Error(`Not a valid URL: ${t}`);
    }
  }
}

// ---------- ids
const rnd = (n: number) => crypto.getRandomValues(new Uint8Array(n));
function nano(size: number, alphabet: string) {
  if (alphabet.length < 2 || alphabet.length > 256) throw new Error('Alphabet must have 2-256 characters.');
  const mask = (2 << (31 - Math.clz32((alphabet.length - 1) | 1))) - 1;
  let id = '';
  while (id.length < size) for (const b of rnd(Math.ceil((1.6 * mask * size) / alphabet.length))) { const c = alphabet[b & mask]; if (c && id.length < size) id += c; }
  return id;
}
function uuid7() {
  const b = rnd(16);
  const ts = BigInt(Date.now());
  for (let i = 0; i < 6; i++) b[i] = Number((ts >> BigInt(8 * (5 - i))) & 0xffn);
  b[6] = (b[6] & 0x0f) | 0x70;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}
const b64u = (b: ArrayBuffer | string) => {
  const u = typeof b === 'string' ? new TextEncoder().encode(b) : new Uint8Array(b);
  let s = '';
  u.forEach((c) => (s += String.fromCharCode(c)));
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};

const SAMPLE_URL = 'https://Example.com/path/page/?utm_source=news&utm_medium=email&fbclid=abc123&id=42&q=hello%20world#section-2';

export const WEB_SPECS: Record<string, Spec> = {
  'curl-converter': {
    input: { label: 'cURL command', sample: `curl -X POST 'https://api.example.com/users' \\\n  -H 'Content-Type: application/json' \\\n  -H 'Authorization: Bearer TOKEN' \\\n  -d '{"name":"Alice","age":30}'`, rows: 6 },
    opts: [sel('to', 'Convert to', ['fetch (JavaScript)', 'axios (JavaScript)', 'requests (Python)'])],
    run: (a, _b, o) => { const r = parseCurl(a); return String(o.to).startsWith('fetch') ? toFetch(r) : String(o.to).startsWith('axios') ? toAxios(r) : toPython(r); },
  },
  'fetch-generator': { opts: reqOpts, input: null, ext: 'js', run: (_a, _b, o) => toFetch(reqFromOpts(o)) },
  'axios-generator': { opts: reqOpts, input: null, ext: 'js', run: (_a, _b, o) => toAxios(reqFromOpts(o)) },
  'curl-generator': { opts: reqOpts, input: null, ext: 'sh', run: (_a, _b, o) => toCurl(reqFromOpts(o)) },
  'url-parser': {
    input: { label: 'URL', sample: SAMPLE_URL, rows: 3 },
    run: (a) => {
      const u = toUrl(a);
      const rows = [['Protocol', u.protocol], ['Username', u.username], ['Password', u.password], ['Host', u.host], ['Hostname', u.hostname], ['Port', u.port || '(default)'], ['Origin', u.origin], ['Path', u.pathname], ['Query', u.search], ['Fragment', u.hash]];
      let s = rows.map(([k, v]) => `${k.padEnd(10)} ${v}`).join('\n');
      const ps = [...u.searchParams];
      if (ps.length) s += '\n\nQuery parameters\n' + ps.map(([k, v]) => `  ${k} = ${v}`).join('\n');
      return s;
    },
  },
  'url-cleaner': {
    input: { label: 'URLs (one per line)', sample: SAMPLE_URL + '\nhttps://shop.example.org/item?gclid=zzz&color=red', rows: 6 },
    opts: [chk('all', 'Remove entire query string'), chk('hash', 'Remove #fragment'), chk('slash', 'Remove trailing slash')],
    run: (a, _b, o) =>
      a.split('\n').map((l) => l.trim()).filter(Boolean).map((l) => {
        const u = toUrl(l);
        if (o.all) u.search = '';
        else if (u.search.length > 1) {
          // filter the raw query so the remaining parameters keep their original encoding
          const kept = u.search.slice(1).split('&').filter((kv) => {
            if (!kv) return false;
            let k = kv.split('=')[0];
            try { k = decodeURIComponent(k.replace(/\+/g, ' ')); } catch { /* keep raw */ }
            return !TRACK.test(k);
          });
          u.search = kept.join('&');
        }
        if (o.hash) u.hash = '';
        let s = u.toString();
        if (o.slash) s = s.replace(/\/(?=($|\?|#))/, '');
        return s;
      }).join('\n'),
  },
  'utm-link-builder': {
    input: null,
    opts: [txt('url', 'Website URL', 'https://example.com/landing'), txt('source', 'Source (required)', 'newsletter'), txt('medium', 'Medium (required)', 'email'), txt('campaign', 'Campaign (required)', 'spring_sale'), txt('term', 'Term', ''), txt('content', 'Content', '')],
    run: (_a, _b, o) => {
      if (!String(o.url).trim()) throw new Error('Enter a URL.');
      const u = toUrl(String(o.url));
      for (const k of ['source', 'medium', 'campaign', 'term', 'content']) if (String(o[k]).trim()) u.searchParams.set('utm_' + k, String(o[k]).trim());
      return u.toString();
    },
  },
  'query-string-tool': {
    input: { label: 'Input', sample: '?a=1&b=hello%20world&tag=x&tag=y&empty=', rows: 4 },
    opts: [sel('mode', 'Mode', ['Parse to JSON', 'Build from JSON'])],
    run: (a, _b, o) => {
      if (o.mode === 'Parse to JSON') {
        const qs = a.includes('?') ? a.slice(a.indexOf('?') + 1).split('#')[0] : a.trim();
        const obj: Record<string, string | string[]> = {};
        new URLSearchParams(qs).forEach((v, k) => { const p = obj[k]; obj[k] = p === undefined ? v : Array.isArray(p) ? [...p, v] : [p, v]; });
        return JSON.stringify(obj, null, 2);
      }
      const v = parseJson(a);
      if (!v || typeof v !== 'object' || Array.isArray(v)) throw new Error('Expected a JSON object.');
      const p = new URLSearchParams();
      for (const [k, x] of Object.entries(v)) (Array.isArray(x) ? x : [x]).forEach((y) => p.append(k, y === null || y === undefined ? '' : typeof y === 'object' ? JSON.stringify(y) : String(y)));
      return p.toString();
    },
  },
  'nano-id-generator': {
    input: null,
    gen: true,
    opts: [num('size', 'Length', 21), num('count', 'How many', 5), txt('alphabet', 'Alphabet', 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789_-')],
    run: (_a, _b, o) => Array.from({ length: Math.min(1000, Math.max(1, Number(o.count))) }, () => nano(Math.min(256, Math.max(1, Number(o.size))), String(o.alphabet))).join('\n'),
  },
  'uuid-v7-generator': {
    input: null,
    gen: true,
    opts: [num('count', 'How many', 5), chk('upper', 'Uppercase')],
    run: (_a, _b, o) => Array.from({ length: Math.min(1000, Math.max(1, Number(o.count))) }, () => (o.upper ? uuid7().toUpperCase() : uuid7())).sort().join('\n'),
  },
  'jwt-generator': {
    input: { label: 'Payload (JSON claims)', sample: '{"sub":"1234567890","name":"Alice","admin":true}', rows: 6 },
    opts: [sel('alg', 'Algorithm', ['HS256', 'HS384', 'HS512']), txt('secret', 'Secret', 'your-256-bit-secret'), chk('iat', 'Add iat (issued at)', true), num('exp', 'Expires in (seconds, 0 = never)', 3600)],
    gen: true,
    run: async (a, _b, o) => {
      const p = parseJson(a);
      if (!p || typeof p !== 'object' || Array.isArray(p)) throw new Error('Payload must be a JSON object.');
      const payload: Record<string, unknown> = { ...(p as object) };
      const now = Math.floor(Date.now() / 1000);
      if (o.iat) payload.iat = now;
      if (Number(o.exp) > 0) payload.exp = now + Number(o.exp);
      const head = b64u(JSON.stringify({ alg: o.alg, typ: 'JWT' }));
      const body = b64u(JSON.stringify(payload));
      const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(String(o.secret)), { name: 'HMAC', hash: 'SHA-' + String(o.alg).slice(2) }, false, ['sign']);
      const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(`${head}.${body}`));
      return `${head}.${body}.${b64u(sig)}`;
    },
  },
};
