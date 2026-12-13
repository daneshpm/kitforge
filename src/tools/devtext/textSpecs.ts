import { marked } from 'marked';
import { diffChars, diffLines, diffWords } from 'diff';
import { chk, num, sel, txt, type Spec, type O } from './types';

const SAMPLE = 'The quick brown fox jumps over the the lazy dog.\nContact: hello@example.com or support@kitforge.dev, call +1 (555) 123-4567.\nFollow @kitforge and use #privacy #localfirst — 42 tools, 3.5x faster!\n\nSecond paragraph here. It has two sentences? Yes!';
const lines = (a: string) => a.split(/\r?\n/);
const words = (a: string) => a.match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu) ?? [];

// ---------- cases
function splitWords(s: string): string[] {
  return s.replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2').split(/[^\p{L}\p{N}]+/u).filter(Boolean);
}
const cap = (w: string) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();
const CASES: Record<string, (s: string) => string> = {
  UPPERCASE: (s) => s.toUpperCase(),
  lowercase: (s) => s.toLowerCase(),
  'Title Case': (s) => s.toLowerCase().replace(/(^|[\s\-_(])(\p{L})/gu, (_m, p: string, c: string) => p + c.toUpperCase()),
  'Sentence case': (s) => s.toLowerCase().replace(/(^\s*|[.!?]\s+)(\p{L})/gu, (_m, p: string, c: string) => p + c.toUpperCase()),
  camelCase: (s) => splitWords(s).map((w, i) => (i ? cap(w) : w.toLowerCase())).join(''),
  PascalCase: (s) => splitWords(s).map(cap).join(''),
  snake_case: (s) => splitWords(s).map((w) => w.toLowerCase()).join('_'),
  CONSTANT_CASE: (s) => splitWords(s).map((w) => w.toUpperCase()).join('_'),
  'kebab-case': (s) => splitWords(s).map((w) => w.toLowerCase()).join('-'),
  'dot.case': (s) => splitWords(s).map((w) => w.toLowerCase()).join('.'),
  'path/case': (s) => splitWords(s).map((w) => w.toLowerCase()).join('/'),
  'Train-Case': (s) => splitWords(s).map(cap).join('-'),
  'aLtErNaTiNg': (s) => [...s.toLowerCase()].map((c, i) => (i % 2 ? c.toUpperCase() : c)).join(''),
  'iNVERSE': (s) => [...s].map((c) => (c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase())).join(''),
};

function slugify(s: string, sep: string, lower: boolean) {
  let r = s.normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/ß/g, 'ss').replace(/&/g, ' and ');
  if (lower) r = r.toLowerCase();
  r = r.replace(/[^A-Za-z0-9]+/g, sep).replace(new RegExp(`^${esc(sep)}+|${esc(sep)}+$`, 'g'), '');
  return r;
}
function esc(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\/-]/g, '\\$&');
}

// ---------- fancy text
const range = (up: number, low: number, dig?: number) => (c: string) => {
  const k = c.charCodeAt(0);
  if (k >= 65 && k <= 90) return String.fromCodePoint(up + k - 65);
  if (k >= 97 && k <= 122) return String.fromCodePoint(low + k - 97);
  if (dig !== undefined && k >= 48 && k <= 57) return String.fromCodePoint(dig + k - 48);
  return c;
};
const withEx = (f: (c: string) => string, ex: Record<string, string>) => (c: string) => ex[c] ?? f(c);
const SMALL = 'ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀsᴛᴜᴠᴡxʏᴢ';
const FLIP: Record<string, string> = { a: 'ɐ', b: 'q', c: 'ɔ', d: 'p', e: 'ǝ', f: 'ɟ', g: 'ƃ', h: 'ɥ', i: 'ᴉ', j: 'ɾ', k: 'ʞ', l: 'l', m: 'ɯ', n: 'u', o: 'o', p: 'd', q: 'b', r: 'ɹ', s: 's', t: 'ʇ', u: 'n', v: 'ʌ', w: 'ʍ', x: 'x', y: 'ʎ', z: 'z', '1': 'Ɩ', '2': 'ᄅ', '3': 'Ɛ', '4': 'ㄣ', '5': 'ϛ', '6': '9', '7': 'ㄥ', '8': '8', '9': '6', '0': '0', '.': '˙', ',': "'", '?': '¿', '!': '¡', '(': ')', ')': '(', '[': ']', ']': '[', '_': '‾' };
const STYLES: Record<string, (s: string) => string> = {
  Bold: (s) => [...s].map(range(0x1d400, 0x1d41a, 0x1d7ce)).join(''),
  Italic: (s) => [...s].map(withEx(range(0x1d434, 0x1d44e), { h: 'ℎ' })).join(''),
  'Bold Italic': (s) => [...s].map(range(0x1d468, 0x1d482)).join(''),
  Script: (s) => [...s].map(withEx(range(0x1d49c, 0x1d4b6), { B: 'ℬ', E: 'ℰ', F: 'ℱ', H: 'ℋ', I: 'ℐ', L: 'ℒ', M: 'ℳ', R: 'ℛ', e: 'ℯ', g: 'ℊ', o: 'ℴ' })).join(''),
  'Bold Script': (s) => [...s].map(range(0x1d4d0, 0x1d4ea)).join(''),
  Fraktur: (s) => [...s].map(withEx(range(0x1d504, 0x1d51e), { C: 'ℭ', H: 'ℌ', I: 'ℑ', R: 'ℜ', Z: 'ℨ' })).join(''),
  'Double-struck': (s) => [...s].map(withEx(range(0x1d538, 0x1d552, 0x1d7d8), { C: 'ℂ', H: 'ℍ', N: 'ℕ', P: 'ℙ', Q: 'ℚ', R: 'ℝ', Z: 'ℤ' })).join(''),
  'Sans-serif': (s) => [...s].map(range(0x1d5a0, 0x1d5ba, 0x1d7e2)).join(''),
  'Sans-serif Bold': (s) => [...s].map(range(0x1d5d4, 0x1d5ee, 0x1d7ec)).join(''),
  Monospace: (s) => [...s].map(range(0x1d670, 0x1d68a, 0x1d7f6)).join(''),
  Circled: (s) => [...s].map((c) => { const k = c.charCodeAt(0); return k >= 65 && k <= 90 ? String.fromCodePoint(0x24b6 + k - 65) : k >= 97 && k <= 122 ? String.fromCodePoint(0x24d0 + k - 97) : k >= 49 && k <= 57 ? String.fromCodePoint(0x2460 + k - 49) : k === 48 ? '⓪' : c; }).join(''),
  Fullwidth: (s) => [...s].map((c) => { const k = c.charCodeAt(0); return k >= 33 && k <= 126 ? String.fromCodePoint(k + 0xfee0) : k === 32 ? '　' : c; }).join(''),
  'Small Caps': (s) => [...s].map((c) => { const k = c.toLowerCase().charCodeAt(0); return k >= 97 && k <= 122 ? SMALL[k - 97] : c; }).join(''),
  'Upside Down': (s) => [...s.toLowerCase()].map((c) => FLIP[c] ?? c).reverse().join(''),
  Strikethrough: (s) => [...s].map((c) => (c === ' ' ? c : c + '̶')).join(''),
  Underline: (s) => [...s].map((c) => (c === ' ' ? c : c + '̲')).join(''),
  Bubble: (s) => [...s].join(' '),
};

// ---------- html to markdown
function nodeToMd(n: Node, ctx: { list?: string[]; depth: number }): string {
  if (n.nodeType === 3) return (n.textContent ?? '').replace(/\s+/g, ' ');
  if (n.nodeType !== 1) return '';
  const el = n as HTMLElement;
  const tag = el.tagName.toLowerCase();
  const kids = (c = ctx) => Array.from(el.childNodes).map((k) => nodeToMd(k, c)).join('');
  switch (tag) {
    case 'script': case 'style': case 'head': return '';
    case 'h1': case 'h2': case 'h3': case 'h4': case 'h5': case 'h6': return `\n\n${'#'.repeat(+tag[1])} ${kids().trim()}\n\n`;
    case 'p': case 'div': case 'section': case 'article': return `\n\n${kids().trim()}\n\n`;
    case 'br': return '  \n';
    case 'hr': return '\n\n---\n\n';
    case 'strong': case 'b': return `**${kids().trim()}**`;
    case 'em': case 'i': return `*${kids().trim()}*`;
    case 'del': case 's': case 'strike': return `~~${kids().trim()}~~`;
    case 'code': return el.parentElement?.tagName.toLowerCase() === 'pre' ? kids() : `\`${el.textContent}\``;
    case 'pre': return `\n\n\`\`\`\n${(el.textContent ?? '').replace(/\n$/, '')}\n\`\`\`\n\n`;
    case 'a': return `[${kids().trim()}](${el.getAttribute('href') ?? ''})`;
    case 'img': return `![${el.getAttribute('alt') ?? ''}](${el.getAttribute('src') ?? ''})`;
    case 'blockquote': return '\n\n' + kids().trim().split('\n').map((l) => `> ${l}`).join('\n') + '\n\n';
    case 'ul': case 'ol': {
      const items = Array.from(el.children).filter((c) => c.tagName.toLowerCase() === 'li');
      const pad = '  '.repeat(ctx.depth);
      const body = items.map((li, i) => {
        const inner = Array.from(li.childNodes).map((k) => nodeToMd(k, { depth: ctx.depth + 1 })).join('').trim().replace(/\n{2,}/g, '\n');
        return `${pad}${tag === 'ol' ? `${i + 1}.` : '-'} ${inner}`;
      }).join('\n');
      return ctx.depth ? `\n${body}` : `\n\n${body}\n\n`;
    }
    case 'table': {
      const rows = Array.from(el.querySelectorAll('tr')).map((tr) => Array.from(tr.children).map((c) => (c.textContent ?? '').trim().replace(/\|/g, '\\|')));
      if (!rows.length) return '';
      const w = Math.max(...rows.map((r) => r.length));
      const fix = (r: string[]) => `| ${Array.from({ length: w }, (_, i) => r[i] ?? '').join(' | ')} |`;
      return `\n\n${fix(rows[0])}\n| ${Array(w).fill('---').join(' | ')} |\n${rows.slice(1).map(fix).join('\n')}\n\n`;
    }
    default: return kids();
  }
}
function htmlToMd(html: string): string {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  return nodeToMd(doc.body, { depth: 0 }).replace(/[ \t]+\n/g, (m) => (m.startsWith('  ') ? '  \n' : '\n')).replace(/\n{3,}/g, '\n\n').trim() + '\n';
}

// ---------- extraction
const EXTRACT: Record<string, { re: RegExp; label: string; filter?: (m: string) => boolean }> = {
  emails: { re: /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/g, label: 'email address(es)' },
  numbers: { re: /(?<![\w.])-?\d+(?:,\d{3})*(?:\.\d+)?|(?<![\w.])-?\.\d+|\d+(?:,\d{3})*(?:\.\d+)?/g, label: 'number(s)' },
  phones: { re: /(?:\+?\d{1,3}[\s.-]?)?(?:\(\d{2,4}\)|\d{2,4})[\s.-]?\d{3,4}[\s.-]?\d{3,4}/g, label: 'phone number(s)', filter: (m) => m.replace(/\D/g, '').length >= 7 && m.replace(/\D/g, '').length <= 15 },
  hashtags: { re: /(?<![\w&])#[\p{L}\p{N}_]*[\p{L}_][\p{L}\p{N}_]*/gu, label: 'hashtag(s)' },
  mentions: { re: /(?<![\w@])@[A-Za-z0-9_](?:[A-Za-z0-9_.]*[A-Za-z0-9_])?(?![\w@]*\.[A-Za-z])/g, label: 'mention(s)' },
};
const extractSpec = (kind: string, sample: string): Spec => ({
  input: { label: 'Text', sample, rows: 8 },
  opts: [chk('unique', 'Unique only', true), chk('sort', 'Sort'), sel('sep', 'Output separator', ['New line', 'Comma', 'Space'])],
  run: (a, _b, o) => {
    const x = EXTRACT[kind];
    let m = (a.match(x.re) ?? []).filter(x.filter ?? (() => true));
    if (!m.length) return `No ${x.label} found.`;
    if (o.unique) m = [...new Set(m)];
    if (o.sort) m = [...m].sort((p, q) => (kind === 'numbers' ? parseFloat(p.replace(/,/g, '')) - parseFloat(q.replace(/,/g, '')) : p.localeCompare(q)));
    const sep = o.sep === 'Comma' ? ', ' : o.sep === 'Space' ? ' ' : '\n';
    return `${sep === '\n' ? `Found ${m.length} ${x.label}\n\n` : ''}${m.join(sep)}`;
  },
});

// ---------- misc helpers
const LOREM = 'lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua ut enim ad minim veniam quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur excepteur sint occaecat cupidatat non proident sunt in culpa qui officia deserunt mollit anim id est laborum'.split(' ');
const rint = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1));
function loremSentence() {
  const n = rint(8, 16);
  const w = Array.from({ length: n }, () => LOREM[rint(0, LOREM.length - 1)]);
  const commaAt = n > 9 ? rint(3, n - 4) : -1;
  return w.map((x, i) => (i === commaAt ? x + ',' : x)).join(' ').replace(/^./, (c) => c.toUpperCase()) + '.';
}
const sentences = (a: string) => a.split(/(?<=[.!?…])["')\]]*\s+/).map((s) => s.trim()).filter(Boolean);
const paragraphs = (a: string) => a.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
const ci = (o: O) => (o.ci ? 'i' : '');

export const TEXT_SPECS: Record<string, Spec> = {
  'lorem-ipsum': {
    input: null,
    gen: true,
    opts: [num('paras', 'Paragraphs', 3), num('sents', 'Sentences per paragraph', 5), sel('fmt', 'Format', ['Plain text', 'HTML <p> tags']), chk('classic', 'Start with "Lorem ipsum dolor sit amet"', true)],
    run: (_a, _b, o) => {
      const np = Math.min(100, Math.max(1, Number(o.paras)));
      const ns = Math.min(50, Math.max(1, Number(o.sents)));
      const ps = Array.from({ length: np }, (_, i) => {
        const s = Array.from({ length: ns }, loremSentence);
        if (i === 0 && o.classic) s[0] = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit.';
        return s.join(' ');
      });
      return o.fmt === 'Plain text' ? ps.join('\n\n') : ps.map((p) => `<p>${p}</p>`).join('\n');
    },
  },
  'slug-generator': {
    input: { label: 'Text (one slug per line)', sample: 'Hello, World! This is a Title — Crème Brûlée & Co.', rows: 4 },
    opts: [sel('sep', 'Separator', ['-', '_', '.']), chk('lower', 'Lowercase', true), num('max', 'Max length (0 = no limit)', 0)],
    run: (a, _b, o) => lines(a).filter((l) => l.trim()).map((l) => { const s = slugify(l, String(o.sep), !!o.lower); return Number(o.max) > 0 ? s.slice(0, Number(o.max)).replace(new RegExp(`${esc(String(o.sep))}+$`), '') : s; }).join('\n'),
  },
  'case-converter': {
    input: { label: 'Text', sample: 'hello world from KitForge_tools', rows: 4 },
    opts: [sel('mode', 'Case', ['All cases', ...Object.keys(CASES)])],
    run: (a, _b, o) => {
      if (o.mode !== 'All cases') return CASES[String(o.mode)](a);
      const ls = lines(a);
      return Object.entries(CASES).map(([k, f]) => `${k}:\n${ls.map(f).join('\n')}`).join('\n\n');
    },
  },
  'find-replace': {
    input: { label: 'Text', sample: SAMPLE, rows: 8 },
    opts: [txt('find', 'Find', 'the'), txt('repl', 'Replace with', 'THE'), chk('regex', 'Regular expression'), chk('ci', 'Ignore case', true), chk('word', 'Whole word'), chk('all', 'Replace all', true)],
    run: (a, _b, o) => {
      const f = String(o.find);
      if (!f) return a;
      let src = o.regex ? f : esc(f).replace(/\\-/g, '-');
      if (o.word) src = `\\b(?:${src})\\b`;
      let re: RegExp;
      try {
        re = new RegExp(src, (o.all ? 'g' : '') + (o.ci ? 'i' : '') + (o.regex ? 'm' : ''));
      } catch (e) {
        throw new Error('Invalid regular expression: ' + (e instanceof Error ? e.message : String(e)));
      }
      const repl = String(o.repl);
      return o.regex ? a.replace(re, repl) : a.replace(re, () => repl);
    },
  },
  'text-diff': {
    input: { label: 'Original text', sample: 'The quick brown fox\njumps over the lazy dog.\nSame line.', rows: 8 },
    input2: { label: 'Changed text', sample: 'The quick red fox\njumps over the lazy cat.\nSame line.\nNew line.', rows: 8 },
    opts: [sel('mode', 'Compare by', ['Lines', 'Words', 'Characters']), chk('ws', 'Ignore whitespace (lines mode)')],
    run: (a, b, o) => {
      const nl = (s: string) => { const t = s.replace(/\r\n?/g, '\n'); return t && !t.endsWith('\n') ? t + '\n' : t; };
      if (o.mode === 'Lines') {
        const parts = diffLines(nl(a), nl(b), { ignoreWhitespace: !!o.ws });
        let add = 0;
        let del = 0;
        const body = parts.map((p) => { const ls = p.value.replace(/\n$/, '').split('\n'); if (p.added) add += ls.length; if (p.removed) del += ls.length; return ls.map((l) => `${p.added ? '+ ' : p.removed ? '- ' : '  '}${l}`).join('\n'); }).join('\n');
        return `${add} added, ${del} removed\n\n${body}`;
      }
      const parts = o.mode === 'Words' ? diffWords(a, b) : diffChars(a, b);
      const ch = parts.filter((p) => p.added || p.removed).length;
      return `${ch} change(s). Removed text is shown as [-text-], added text as {+text+}\n\n` + parts.map((p) => (p.added ? `{+${p.value}+}` : p.removed ? `[-${p.value}-]` : p.value)).join('');
    },
  },
  'remove-duplicate-lines': {
    input: { label: 'Lines', sample: 'apple\nBanana\napple\n\ncherry\nbanana\ncherry\n', rows: 8 },
    opts: [chk('ci', 'Ignore case'), chk('trim', 'Trim whitespace when comparing', true), chk('blank', 'Remove empty lines', true), sel('keep', 'Keep', ['First occurrence', 'Last occurrence'])],
    run: (a, _b, o) => {
      const key = (l: string) => { let k = o.trim ? l.trim() : l; if (o.ci) k = k.toLowerCase(); return k; };
      let ls = lines(a).filter((l) => !(o.blank && l.trim() === ''));
      if (o.keep === 'Last occurrence') {
        const seen = new Set<string>();
        ls = ls.reverse().filter((l) => !seen.has(key(l)) && !!seen.add(key(l))).reverse();
      } else {
        const seen = new Set<string>();
        ls = ls.filter((l) => !seen.has(key(l)) && !!seen.add(key(l)));
      }
      return ls.join('\n');
    },
  },
  'sort-lines': {
    input: { label: 'Lines', sample: 'banana\nApple\ncherry\nfile10\nfile2\n', rows: 8 },
    opts: [sel('mode', 'Sort', ['A to Z', 'Z to A', 'Natural (file2 < file10)', 'Numeric', 'By length (short first)', 'By length (long first)']), chk('ci', 'Ignore case', true), chk('blank', 'Remove empty lines', true)],
    run: (a, _b, o) => {
      const ls = lines(a).filter((l) => !(o.blank && l.trim() === ''));
      const k = (l: string) => (o.ci ? l.toLowerCase() : l);
      const cmp: Record<string, (x: string, y: string) => number> = {
        'A to Z': (x, y) => (k(x) < k(y) ? -1 : k(x) > k(y) ? 1 : 0),
        'Z to A': (x, y) => (k(x) < k(y) ? 1 : k(x) > k(y) ? -1 : 0),
        'Natural (file2 < file10)': (x, y) => k(x).localeCompare(k(y), undefined, { numeric: true }),
        Numeric: (x, y) => (parseFloat(x) || 0) - (parseFloat(y) || 0),
        'By length (short first)': (x, y) => x.length - y.length,
        'By length (long first)': (x, y) => y.length - x.length,
      };
      return ls.sort(cmp[String(o.mode)]).join('\n');
    },
  },
  'reverse-lines': {
    input: { label: 'Text', sample: 'first line\nsecond line\nthird line', rows: 8 },
    opts: [sel('mode', 'Reverse', ['Order of lines', 'Characters in each line', 'Words in each line', 'Whole text (characters)'])],
    run: (a, _b, o) => {
      const m = String(o.mode);
      if (m.startsWith('Order')) return lines(a).reverse().join('\n');
      if (m.startsWith('Characters')) return lines(a).map((l) => [...l].reverse().join('')).join('\n');
      if (m.startsWith('Words')) return lines(a).map((l) => l.split(/\s+/).reverse().join(' ')).join('\n');
      return [...a].reverse().join('');
    },
  },
  'shuffle-lines': {
    input: { label: 'Lines', sample: 'one\ntwo\nthree\nfour\nfive', rows: 8 },
    gen: true,
    opts: [chk('blank', 'Remove empty lines', true)],
    run: (a, _b, o) => {
      const ls = lines(a).filter((l) => !(o.blank && l.trim() === ''));
      for (let i = ls.length - 1; i > 0; i--) {
        const j = Math.floor((crypto.getRandomValues(new Uint32Array(1))[0] / 2 ** 32) * (i + 1));
        [ls[i], ls[j]] = [ls[j], ls[i]];
      }
      return ls.join('\n');
    },
  },
  'add-line-numbers': {
    input: { label: 'Text', sample: 'alpha\nbeta\n\ngamma', rows: 8 },
    opts: [num('start', 'Start at', 1), txt('sep', 'Separator', '. '), chk('pad', 'Pad numbers', true), chk('skip', 'Skip empty lines'), chk('remove', 'Remove existing numbers instead')],
    run: (a, _b, o) => {
      const ls = lines(a);
      if (o.remove) return ls.map((l) => l.replace(/^\s*\d+\s*[.):\-|]?\s?/, '')).join('\n');
      const start = Number(o.start) || 0;
      const w = String(start + ls.length - 1).length;
      let n = start;
      return ls.map((l) => { if (o.skip && !l.trim()) return l; const s = String(n++); return `${o.pad ? s.padStart(w) : s}${o.sep}${l}`; }).join('\n');
    },
  },
  'extract-emails': extractSpec('emails', SAMPLE),
  'extract-numbers': extractSpec('numbers', SAMPLE),
  'extract-phone-numbers': extractSpec('phones', SAMPLE),
  'extract-hashtags': extractSpec('hashtags', SAMPLE),
  'extract-mentions': extractSpec('mentions', SAMPLE),
  'strip-html-tags': {
    input: { label: 'HTML', sample: '<div><h1>Title</h1><p>Hello <b>world</b> &amp; friends</p><script>alert(1)</script><ul><li>One</li><li>Two</li></ul></div>', rows: 8 },
    opts: [chk('breaks', 'Keep line breaks between blocks', true)],
    run: (a, _b, o) => {
      const doc = new DOMParser().parseFromString(a, 'text/html');
      doc.querySelectorAll('script,style,noscript,template').forEach((n) => n.remove());
      if (o.breaks) doc.querySelectorAll('br').forEach((n) => n.replaceWith('\n'));
      if (o.breaks) doc.querySelectorAll('p,div,li,h1,h2,h3,h4,h5,h6,tr,section,article,blockquote,pre').forEach((n) => n.append('\n'));
      return (doc.body.textContent ?? '').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
    },
  },
  'markdown-to-html': {
    input: { label: 'Markdown', sample: '# Hello\n\nSome **bold**, *italic* and `code`.\n\n- one\n- two\n\n| a | b |\n|---|---|\n| 1 | 2 |\n\n[link](https://example.com)\n', rows: 10 },
    opts: [chk('gfm', 'GitHub-flavored (tables, strikethrough)', true), chk('breaks', 'Line breaks as <br>')],
    ext: 'html',
    run: (a, _b, o) => marked.parse(a, { async: false, gfm: !!o.gfm, breaks: !!o.breaks }) as string,
  },
  'html-to-markdown': {
    input: { label: 'HTML', sample: '<h1>Title</h1><p>Some <strong>bold</strong>, <em>italic</em> and <code>code</code> with a <a href="https://example.com">link</a>.</p><ul><li>One</li><li>Two<ul><li>Nested</li></ul></li></ul><blockquote>Quote</blockquote><pre><code>let x = 1;</code></pre>', rows: 8 },
    ext: 'md',
    run: (a) => htmlToMd(a),
  },
  'markdown-toc': {
    input: { label: 'Markdown', sample: '# Project\n\n## Install\n\n### npm\n\n### yarn\n\n## Usage\n\n```\n# not a heading\n```\n\n## Usage\n\n#### Deep\n', rows: 12 },
    opts: [num('min', 'Min level', 1), num('max', 'Max level', 4), chk('numbered', 'Numbered list')],
    run: (a, _b, o) => {
      let fence = false;
      const seen = new Map<string, number>();
      const out: string[] = [];
      for (const l of lines(a)) {
        if (/^\s*(```|~~~)/.test(l)) { fence = !fence; continue; }
        const m = !fence && /^(#{1,6})\s+(.+?)\s*#*\s*$/.exec(l);
        if (!m) continue;
        const lvl = m[1].length;
        const title = m[2].replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[*_`~]/g, '');
        let slug = title.toLowerCase().trim().replace(/[^\p{L}\p{N}\s_-]/gu, '').replace(/\s/g, '-');
        const c = seen.get(slug) ?? 0;
        seen.set(slug, c + 1);
        if (c) slug += `-${c}`;
        if (lvl >= Number(o.min) && lvl <= Number(o.max)) out.push(`${'  '.repeat(lvl - Number(o.min))}${o.numbered ? '1.' : '-'} [${title}](#${slug})`);
      }
      if (!out.length) throw new Error('No headings found in that level range.');
      return out.join('\n');
    },
  },
  'fancy-text-generator': {
    input: { label: 'Text', sample: 'Hello World 123', rows: 3 },
    run: (a) => Object.entries(STYLES).map(([k, f]) => `${k.padEnd(16)} ${f(a)}`).join('\n'),
  },
  'whitespace-visualizer': {
    input: { label: 'Text', sample: 'Tabs\there,  double  spaces, nbsp,​zero-width, trailing   \r\nnext line\n', rows: 6 },
    run: (a) => {
      const map: Record<string, string> = { ' ': '·', '\t': '→\t', '\n': '¶\n', '\r': '␍', ' ': '°', '​': '[ZWSP]', '‌': '[ZWNJ]', '‍': '[ZWJ]', '﻿': '[BOM]', ' ': '[EM]', ' ': '[EN]', ' ': '[THIN]', '　': '[IDEO]' };
      const NAMES: Record<string, string> = { ' ': 'space', '\t': 'tab', '\n': 'newline (LF)', '\r': 'carriage return (CR)', '\u00a0': 'non-breaking space' };
      const cnt: Record<string, number> = {};
      const vis = [...a].map((c) => {
        if (!map[c]) return c;
        const k = NAMES[c] ?? map[c];
        cnt[k] = (cnt[k] ?? 0) + 1;
        return map[c];
      }).join('');
      return `${vis}\n\n--- Legend: · space, → tab, ¶ newline, ␍ CR, ° non-breaking space ---\n` + Object.entries(cnt).map(([k, v]) => `${k}: ${v}`).join('\n');
    },
  },
  'unicode-inspector': {
    input: { label: 'Text', sample: 'A é ñ 世 😀 ₹', rows: 3 },
    run: (a) => {
      const cps = [...a];
      if (!cps.length) return '';
      const cat = (c: string) => (/\p{Lu}/u.test(c) ? 'Uppercase letter' : /\p{Ll}/u.test(c) ? 'Lowercase letter' : /\p{L}/u.test(c) ? 'Letter' : /\p{N}/u.test(c) ? 'Number' : /\p{P}/u.test(c) ? 'Punctuation' : /\p{S}/u.test(c) ? 'Symbol' : /\p{Z}/u.test(c) ? 'Separator' : /\p{M}/u.test(c) ? 'Mark' : 'Control/Other');
      const rows = cps.map((c) => {
        const cp = c.codePointAt(0) as number;
        const u8 = [...new TextEncoder().encode(c)].map((b) => b.toString(16).toUpperCase().padStart(2, '0')).join(' ');
        const esc2 = cp > 0xffff ? `\\u{${cp.toString(16).toUpperCase()}}` : `\\u${cp.toString(16).toUpperCase().padStart(4, '0')}`;
        return `${cp < 32 || cp === 127 ? '(ctl)' : c}  U+${cp.toString(16).toUpperCase().padStart(4, '0')}  dec ${cp}  UTF-8: ${u8}  UTF-16 units: ${c.length}  ${esc2}  ${cat(c)}`;
      });
      return `${cps.length} code point(s), ${a.length} UTF-16 unit(s), ${new TextEncoder().encode(a).length} UTF-8 byte(s)\n\n${rows.join('\n')}`;
    },
  },
  'reading-time-calculator': {
    input: { label: 'Text', sample: SAMPLE, rows: 8 },
    opts: [num('wpm', 'Reading speed (words/minute)', 225), num('swpm', 'Speaking speed (words/minute)', 150)],
    run: (a, _b, o) => {
      const w = words(a).length;
      const fmt = (m: number) => { const s = Math.round(m * 60); return s < 60 ? `${s} sec` : `${Math.floor(s / 60)} min ${s % 60} sec`; };
      return `Words: ${w}\nReading time: ${fmt(w / Math.max(1, Number(o.wpm)))}\nSpeaking time: ${fmt(w / Math.max(1, Number(o.swpm)))}\nSkimming (x2 speed): ${fmt(w / (2 * Math.max(1, Number(o.wpm))))}`;
    },
  },
  'character-counter': {
    input: { label: 'Text', sample: SAMPLE, rows: 8 },
    run: (a) => {
      const cs = [...a];
      const c = (re: RegExp) => (a.match(re) ?? []).length;
      return [`Characters (with spaces): ${cs.length}`, `Characters (no spaces): ${[...a.replace(/\s/g, '')].length}`, `UTF-16 length: ${a.length}`, `UTF-8 bytes: ${new TextEncoder().encode(a).length}`, `Letters: ${c(/\p{L}/gu)}`, `Digits: ${c(/\p{N}/gu)}`, `Spaces: ${c(/ /g)}`, `Tabs: ${c(/\t/g)}`, `Punctuation: ${c(/\p{P}/gu)}`, `Uppercase: ${c(/\p{Lu}/gu)}`, `Lowercase: ${c(/\p{Ll}/gu)}`, `Lines: ${a ? lines(a).length : 0}`, `Words: ${words(a).length}`].join('\n');
    },
  },
  'sentence-counter': {
    input: { label: 'Text', sample: SAMPLE, rows: 8 },
    run: (a) => {
      const s = sentences(a);
      if (!s.length) return 'Sentences: 0';
      const lens = s.map((x) => words(x).length);
      const li = lens.indexOf(Math.max(...lens));
      return `Sentences: ${s.length}\nAverage length: ${(lens.reduce((x, y) => x + y, 0) / s.length).toFixed(1)} words\nLongest: ${lens[li]} words\nShortest: ${Math.min(...lens)} words\n\n` + s.map((x, i) => `${i + 1}. ${x}`).join('\n');
    },
  },
  'paragraph-counter': {
    input: { label: 'Text', sample: SAMPLE, rows: 8 },
    run: (a) => {
      const p = paragraphs(a);
      return `Paragraphs: ${p.length}\n\n` + p.map((x, i) => `${i + 1}. ${words(x).length} words, ${sentences(x).length} sentence(s)`).join('\n');
    },
  },
  'duplicate-word-finder': {
    input: { label: 'Text', sample: SAMPLE, rows: 8 },
    opts: [chk('ci', 'Ignore case', true), num('min', 'Ignore words shorter than', 1), num('count', 'Report words used at least', 2)],
    run: (a, _b, o) => {
      const ws = words(a).map((w) => (o.ci ? w.toLowerCase() : w)).filter((w) => w.length >= Number(o.min));
      const f = new Map<string, number>();
      ws.forEach((w) => f.set(w, (f.get(w) ?? 0) + 1));
      const rep = [...f].filter(([, n]) => n >= Math.max(2, Number(o.count))).sort((x, y) => y[1] - x[1] || x[0].localeCompare(y[0]));
      const adj: string[] = [];
      const all = words(a).map((w) => w.toLowerCase());
      for (let i = 1; i < all.length; i++) if (all[i] === all[i - 1] && /[\p{L}]/u.test(all[i])) adj.push(all[i]);
      return `${rep.length} repeated word(s)\n\n` + rep.map(([w, n]) => `${w}: ${n}`).join('\n') + (adj.length ? `\n\nConsecutive duplicates (likely typos): ${[...new Set(adj)].join(', ')}` : '');
    },
  },
  'trim-extra-spaces': {
    input: { label: 'Text', sample: '  Hello    world  \n\n\n   too   many   spaces\t\there  \n', rows: 8 },
    opts: [chk('lines', 'Trim each line', true), chk('collapse', 'Collapse repeated spaces/tabs', true), chk('blank', 'Collapse multiple blank lines', true), chk('allblank', 'Remove all blank lines'), chk('join', 'Join into a single line')],
    run: (a, _b, o) => {
      let t = a.replace(/\r\n?/g, '\n');
      if (o.collapse) t = t.replace(/[^\S\n]+/g, ' ');
      if (o.lines) t = t.split('\n').map((l) => l.trim()).join('\n');
      if (o.blank) t = t.replace(/\n{3,}/g, '\n\n');
      if (o.allblank) t = t.split('\n').filter((l) => l.trim()).join('\n');
      if (o.join) t = t.split('\n').map((l) => l.trim()).filter(Boolean).join(' ');
      return o.lines ? t.trim() : t;
    },
  },
};
export { ci, txt };
