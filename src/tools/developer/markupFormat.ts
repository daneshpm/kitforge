// Formatters for XML, HTML, CSS and SQL used by CodeFormatterTool.

const VOID_HTML = new Set([
  'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr',
]);
const RAW_HTML = new Set(['script', 'style', 'pre', 'textarea']);
const BLOCK_HTML = new Set([
  'html', 'head', 'body', 'title', 'meta', 'link', 'script', 'style', 'div', 'p', 'ul', 'ol', 'li', 'dl', 'dt', 'dd',
  'table', 'thead', 'tbody', 'tfoot', 'tr', 'td', 'th', 'section', 'article', 'header', 'footer', 'nav', 'main',
  'aside', 'form', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'br', 'hr', 'blockquote', 'pre', 'fieldset', 'figure',
  'figcaption', 'select', 'option', 'canvas', 'video', 'audio', 'template',
]);

const TOKEN_RE = /<!--[\s\S]*?-->|<!\[CDATA\[[\s\S]*?\]\]>|<\?[\s\S]*?\?>|<![^>]*>|<\/[^>\s]+\s*>|<[a-zA-Z_][^>]*>|[^<]+|</g;

type Tok = { kind: 'open' | 'close' | 'self' | 'text' | 'other'; raw: string; name: string };

function tagName(raw: string): string {
  const m = /^<\/?\s*([^\s/>]+)/.exec(raw);
  return m ? m[1] : '';
}

function tokenize(src: string, html: boolean): Tok[] {
  const toks: Tok[] = [];
  const re = new RegExp(TOKEN_RE.source, 'g');
  let m: RegExpExecArray | null;
  while ((m = re.exec(src)) !== null) {
    const raw = m[0];
    if (raw.startsWith('<!--') || raw.startsWith('<![CDATA[') || raw.startsWith('<?') || raw.startsWith('<!')) {
      toks.push({ kind: 'other', raw, name: '' });
    } else if (raw.startsWith('</')) {
      toks.push({ kind: 'close', raw: raw.replace(/\s+>$/, '>'), name: tagName(raw) });
    } else if (raw.startsWith('<') && raw.length > 1) {
      const name = tagName(raw);
      const self = /\/\s*>$/.test(raw) || (html && VOID_HTML.has(name.toLowerCase()));
      toks.push({ kind: self ? 'self' : 'open', raw, name });
      if (html && !self && RAW_HTML.has(name.toLowerCase())) {
        // swallow raw content up to matching close tag verbatim
        const closeRe = new RegExp(`</${name}\\s*>`, 'ig');
        closeRe.lastIndex = re.lastIndex;
        const c = closeRe.exec(src);
        const end = c ? c.index : src.length;
        const body = src.slice(re.lastIndex, end);
        if (body) toks.push({ kind: 'text', raw: body, name: '\uE000raw' });
        re.lastIndex = end;
      }
    } else {
      toks.push({ kind: 'text', raw, name: '' });
    }
  }
  return toks;
}

export function prettyMarkup(src: string, html: boolean, unit = '  '): string {
  const toks = tokenize(src, html);
  const lines: string[] = [];
  let depth = 0;
  const pad = () => unit.repeat(Math.max(0, depth));
  for (let i = 0; i < toks.length; i++) {
    const t = toks[i];
    if (t.kind === 'text') {
      if (t.name === '\uE000raw') {
        // raw block (script/style/pre): keep verbatim, re-indent trimmed lines for script/style only
        lines.push(t.raw.replace(/^\n+|\s+$/g, ''));
        continue;
      }
      const text = t.raw.replace(/\s+/g, ' ').trim();
      if (text) lines.push(pad() + text);
    } else if (t.kind === 'open') {
      const next = toks[i + 1];
      const after = toks[i + 2];
      const isRaw = html && RAW_HTML.has(t.name.toLowerCase());
      // collapse <a>text</a> on one line
      if (!isRaw && next && next.kind === 'text' && next.name !== '\uE000raw' && after && after.kind === 'close' && after.name === t.name) {
        lines.push(pad() + t.raw + next.raw.replace(/\s+/g, ' ').trim() + after.raw);
        i += 2;
      } else if (next && next.kind === 'close' && next.name === t.name) {
        lines.push(pad() + t.raw + next.raw);
        i += 1;
      } else if (isRaw && next && next.name === '\uE000raw' && after && after.kind === 'close') {
        lines.push(pad() + t.raw);
        lines.push(next.raw);
        lines.push(pad() + after.raw);
        i += 2;
      } else {
        lines.push(pad() + t.raw);
        depth++;
      }
    } else if (t.kind === 'close') {
      depth--;
      lines.push(pad() + t.raw);
    } else {
      lines.push(pad() + t.raw);
    }
  }
  return lines.join('\n');
}

export function prettyHtml(src: string, unit = '  '): string {
  const toks = tokenize(src, true);
  const lines: string[] = [];
  let depth = 0;
  let buf = '';
  const pad = () => unit.repeat(Math.max(0, depth));
  const flush = () => {
    const t = buf.replace(/\s+/g, ' ').trim();
    if (t) lines.push(pad() + t);
    buf = '';
  };
  const isRawTok = (t?: Tok) => !!t && t.kind === 'text' && t.name === '\uE000raw';
  const inlineTok = (t: Tok) => (t.kind === 'text' && !isRawTok(t)) || (t.kind !== 'other' && t.kind !== 'text' && !BLOCK_HTML.has(t.name.toLowerCase()));
  for (let i = 0; i < toks.length; i++) {
    const t = toks[i];
    const lname = t.name.toLowerCase();
    if (t.kind === 'text' || (t.kind !== 'other' && !BLOCK_HTML.has(lname))) {
      buf += t.raw;
      continue;
    }
    flush();
    if (t.kind === 'other') {
      lines.push(pad() + t.raw);
    } else if (t.kind === 'open') {
      const next = toks[i + 1];
      const after = toks[i + 2];
      if (RAW_HTML.has(lname) && isRawTok(next)) {
        const close = after && after.kind === 'close' ? after.raw : '';
        if (lname === 'pre') {
          lines.push(pad() + t.raw + next.raw + close);
        } else {
          lines.push(pad() + t.raw);
          lines.push(next.raw.replace(/^\s*\n|\s+$/g, ''));
          lines.push(pad() + close);
        }
        i += close ? 2 : 1;
        continue;
      }
      let j = i + 1;
      let inner = '';
      while (j < toks.length && inlineTok(toks[j])) {
        inner += toks[j].raw;
        j++;
      }
      const flat = inner.replace(/\s+/g, ' ').trim();
      if (j < toks.length && toks[j].kind === 'close' && toks[j].name === t.name && flat.length < 80) {
        lines.push(pad() + t.raw + flat + toks[j].raw);
        i = j;
      } else {
        lines.push(pad() + t.raw);
        depth++;
      }
    } else if (t.kind === 'close') {
      depth--;
      lines.push(pad() + t.raw);
    } else {
      lines.push(pad() + t.raw);
    }
  }
  flush();
  return lines.join('\n');
}

export function minifyXml(src: string): string {
  return src
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/>\s+</g, '><')
    .trim();
}

export function minifyHtml(src: string): string {
  const stash: string[] = [];
  let out = src.replace(/<(pre|textarea|script|style)\b[\s\S]*?<\/\1\s*>/gi, (m, tag: string) => {
    stash.push(m);
    return `<${tag.toLowerCase()}\uE000${stash.length - 1}>`;
  });
  out = out.replace(/<!--(?!\[if)[\s\S]*?-->/g, '');
  out = out.replace(/\s+/g, ' ');
  // drop whitespace next to block-level tags
  out = out.replace(/\s+(<\/?\s*([a-zA-Z0-9]+)[^>]*>)/g, (m, tag: string, name: string) =>
    BLOCK_HTML.has(name.toLowerCase()) ? tag : m
  );
  out = out.replace(/(<\/?\s*([a-zA-Z0-9]+)[^>]*>)\s+/g, (m, tag: string, name: string) =>
    BLOCK_HTML.has(name.toLowerCase()) ? tag : m
  );
  out = out.replace(/<[a-z]+\uE000(\d+)>/g, (_m, n: string) => stash[Number(n)]);
  return out.trim();
}

// ---------------- CSS ----------------

function protectCss(css: string) {
  const stash: string[] = [];
  const keep = (s: string) => `\uE001${stash.push(s) - 1}\uE001`;
  const text = css
    .replace(/\/\*[\s\S]*?\*\//g, (m) => keep(m))
    .replace(/"(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*'/g, (m) => keep(m))
    .replace(/url\(\s*([^'")][^)]*)\)/gi, (_m, u: string) => keep(`url(${u.trim()})`));
  return { text, restore: (s: string) => s.replace(/\uE001(\d+)\uE001/g, (_m, n: string) => stash[Number(n)]) };
}

export function minifyCss(css: string): string {
  const stash: string[] = [];
  const keep = (x: string) => `\uE001${stash.push(x) - 1}\uE001`;
  const t = css
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/"(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*'/g, (m) => keep(m))
    .replace(/url\(\s*([^'")][^)]*)\)/gi, (_m, u: string) => keep(`url(${u.trim()})`));
  const out = t
    .replace(/\s+/g, ' ')
    .replace(/\s*([{};,>~])\s*/g, '$1')
    .replace(/([^\s(]):\s+/g, '$1:')
    .replace(/\s+:(?=[^{}]*;|[^{}]*})/g, ':')
    .replace(/;}/g, '}')
    .replace(/\(\s+/g, '(')
    .replace(/\s+\)/g, ')')
    .trim();
  return out.replace(/\uE001(\d+)\uE001/g, (_m, n: string) => stash[Number(n)]);
}

export function beautifyCss(css: string): string {
  const { text, restore } = protectCss(css);
  let out = '';
  let depth = 0;
  let paren = 0;
  let buf = '';
  const ind = () => '  '.repeat(Math.max(0, depth));
  const flush = () => {
    const s = buf.replace(/\s+/g, ' ').trim();
    buf = '';
    return s;
  };
  for (const ch of text) {
    if (ch === '(') paren++;
    if (ch === ')') paren = Math.max(0, paren - 1);
    if (paren === 0 && ch === '{') {
      const sel = flush().replace(/\s*,\s*/g, ', ');
      out += `${ind()}${sel} {\n`;
      depth++;
    } else if (paren === 0 && ch === ';') {
      const d = flush();
      if (d) out += `${ind()}${d.replace(/\s*:\s*/, ': ')};\n`;
    } else if (paren === 0 && ch === '}') {
      const d = flush();
      if (d) out += `${ind()}${d.replace(/\s*:\s*/, ': ')};\n`;
      depth = Math.max(0, depth - 1);
      out += `${ind()}}\n`;
      if (depth === 0) out += '\n';
    } else {
      buf += ch;
    }
  }
  const rest = flush();
  if (rest) out += `${ind()}${rest}\n`;
  return restore(out.replace(/\n{3,}/g, '\n\n').trim());
}

// ---------------- SQL ----------------

const SQL_BREAK = [
  'UNION ALL', 'UNION', 'INTERSECT', 'EXCEPT', 'SELECT', 'FROM', 'WHERE', 'GROUP BY', 'ORDER BY', 'HAVING', 'LIMIT',
  'OFFSET', 'INSERT INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE FROM', 'RETURNING',
];
const SQL_JOIN = /\b((?:NATURAL\s+)?(?:(?:INNER|LEFT|RIGHT|FULL|CROSS)(?:\s+OUTER)?\s+)?JOIN)\b/gi;
const SQL_UPPER = [
  'AS', 'ON', 'AND', 'OR', 'NOT', 'IN', 'IS', 'NULL', 'LIKE', 'BETWEEN', 'DISTINCT', 'ASC', 'DESC', 'CASE', 'WHEN',
  'THEN', 'ELSE', 'END', 'EXISTS', 'COUNT', 'SUM', 'AVG', 'MIN', 'MAX',
];

export function formatSql(sql: string): string {
  const stash: string[] = [];
  const keep = (s: string) => `\uE002${stash.push(s) - 1}\uE002`;
  let out = sql
    .replace(/--[^\n]*/g, (m) => keep(m) + '\uE003')
    .replace(/\/\*[\s\S]*?\*\//g, (m) => keep(m))
    .replace(/'(?:''|[^'])*'|"(?:""|[^"])*"|`[^`]*`/g, (m) => keep(m));
  out = out.replace(/\s+/g, ' ').trim();
  out = out.replace(SQL_JOIN, (_m, j: string) => `\n${j.replace(/\s+/g, ' ').toUpperCase()}`);
  out = out.replace(new RegExp(`\\b(${SQL_BREAK.map((k) => k.replace(' ', '\\s+')).join('|')})\\b`, 'gi'), (m) => `\n${m.replace(/\s+/g, ' ').toUpperCase()}`);
  out = out.replace(/\b(AND|OR)\b/gi, (m) => `\n  ${m.toUpperCase()}`);
  out = out.replace(/\bON\b/gi, '\n  ON');
  out = out.replace(new RegExp(`\\b(${SQL_UPPER.join('|')})\\b`, 'gi'), (m) => m.toUpperCase());
  // top-level commas in SELECT lists and SET/VALUES go on their own lines
  let depth = 0;
  let res = '';
  for (const ch of out) {
    if (ch === '(') depth++;
    if (ch === ')') depth = Math.max(0, depth - 1);
    res += ch === ',' && depth === 0 ? ',\n  ' : ch;
  }
  res = res
    .split('\n')
    .map((l) => l.replace(/\s+$/, ''))
    .filter((l) => l.trim() !== '')
    .join('\n')
    .replace(/(SELECT|SET|GROUP BY|ORDER BY)\s+(?=\S)/gi, (_m, k: string) => `${k.toUpperCase()}\n  `)
    .replace(/\n  \s+/g, '\n  ')
    .replace(/\uE003\s*/g, '\n')
    .replace(/;[ \t]*(?=\S)(?!\n)/g, ';\n\n');
  res = res.replace(/\uE002(\d+)\uE002/g, (_m, n: string) => stash[Number(n)]);
  return res.trim();
}
