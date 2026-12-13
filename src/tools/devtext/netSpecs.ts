import { prettyHtml, minifyCss } from '../developer/markupFormat';
import { chk, num, sel, txt, area, type Spec } from './types';

const ip2n = (s: string) => {
  const p = s.trim().split('.');
  if (p.length !== 4 || p.some((x) => !/^\d{1,3}$/.test(x) || Number(x) > 255)) throw new Error(`Invalid IPv4 address: ${s.trim()}`);
  return p.reduce((a, x) => a * 256 + Number(x), 0);
};
const n2ip = (n: number) => [24, 16, 8, 0].map((sft) => Math.floor(n / 2 ** sft) % 256).join('.');
const maskOf = (len: number) => (len === 0 ? 0 : (0xffffffff << (32 - len)) >>> 0);
function rangeToCidr(a: number, b: number): string[] {
  const res: string[] = [];
  while (a <= b) {
    let size = a === 0 ? 2 ** 32 : Number(BigInt(a) & -BigInt(a));
    while (a + size - 1 > b) size /= 2;
    res.push(`${n2ip(a)}/${32 - Math.log2(size)}`);
    a += size;
  }
  return res;
}

interface SV { major: number; minor: number; patch: number; pre: string[]; build: string }
const SEMVER = /^v?(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?(?:\+([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?$/;
function parseSv(s: string): SV {
  const m = SEMVER.exec(s.trim());
  if (!m) throw new Error(`Invalid semantic version: "${s.trim()}"`);
  return { major: +m[1], minor: +m[2], patch: +m[3], pre: m[4] ? m[4].split('.') : [], build: m[5] ?? '' };
}
const fmtSv = (v: SV) => `${v.major}.${v.minor}.${v.patch}${v.pre.length ? '-' + v.pre.join('.') : ''}${v.build ? '+' + v.build : ''}`;
function cmpSv(a: SV, b: SV): number {
  for (const k of ['major', 'minor', 'patch'] as const) if (a[k] !== b[k]) return a[k] < b[k] ? -1 : 1;
  if (!a.pre.length || !b.pre.length) return a.pre.length === b.pre.length ? 0 : a.pre.length ? -1 : 1;
  for (let i = 0; i < Math.max(a.pre.length, b.pre.length); i++) {
    const x = a.pre[i];
    const y = b.pre[i];
    if (x === undefined) return -1;
    if (y === undefined) return 1;
    const nx = /^\d+$/.test(x);
    const ny = /^\d+$/.test(y);
    if (nx && ny) {
      if (+x !== +y) return +x < +y ? -1 : 1;
    } else if (nx !== ny) return nx ? -1 : 1;
    else if (x !== y) return x < y ? -1 : 1;
  }
  return 0;
}
function bump(v: SV, kind: string, id: string): SV {
  const n = { ...v, pre: [...v.pre], build: '' };
  const wasPre = v.pre.length > 0;
  switch (kind) {
    case 'major': if (!(wasPre && v.minor === 0 && v.patch === 0)) n.major++; n.minor = 0; n.patch = 0; n.pre = []; break;
    case 'minor': if (!(wasPre && v.patch === 0)) n.minor++; n.patch = 0; n.pre = []; break;
    case 'patch': if (!wasPre) n.patch++; n.pre = []; break;
    case 'premajor': n.major++; n.minor = 0; n.patch = 0; n.pre = [id, '0']; break;
    case 'preminor': n.minor++; n.patch = 0; n.pre = [id, '0']; break;
    case 'prepatch': n.patch++; n.pre = [id, '0']; break;
    default:
      if (!wasPre) { n.patch++; n.pre = [id, '0']; }
      else if (/^\d+$/.test(v.pre[v.pre.length - 1])) n.pre[n.pre.length - 1] = String(+v.pre[v.pre.length - 1] + 1);
      else n.pre.push('0');
  }
  return n;
}

const GI: Record<string, string> = {
  node: '# Node\nnode_modules/\nnpm-debug.log*\nyarn-debug.log*\nyarn-error.log*\n.pnpm-store/\n.eslintcache\ndist/\nbuild/\ncoverage/\n.env\n.env.*\n!.env.example\n*.tsbuildinfo\n.next/\n.nuxt/\n.cache/',
  python: '# Python\n__pycache__/\n*.py[cod]\n*.so\nbuild/\ndist/\n*.egg-info/\n.venv/\nvenv/\n.pytest_cache/\n.mypy_cache/\n.ipynb_checkpoints/\n.coverage\nhtmlcov/\n.env',
  java: '# Java\n*.class\n*.jar\n*.war\nhs_err_pid*\ntarget/\nbuild/\n.gradle/\nout/\n*.log',
  go: '# Go\n*.exe\n*.dll\n*.so\n*.dylib\n*.test\n*.out\nvendor/\ngo.work',
  rust: '# Rust\ntarget/\nCargo.lock\n**/*.rs.bk',
  dotnet: '# .NET\nbin/\nobj/\n*.user\n*.suo\n.vs/\npackages/\n*.nupkg',
  php: '# PHP\nvendor/\ncomposer.phar\n.env\n*.log\n.phpunit.result.cache',
  ruby: '# Ruby\n*.gem\n*.rbc\n.bundle/\nvendor/bundle/\nlog/\ntmp/',
  c: '# C / C++\n*.o\n*.obj\n*.a\n*.lib\n*.so\n*.dll\n*.exe\n*.out\nbuild/\nCMakeFiles/\nCMakeCache.txt',
  unity: '# Unity\n[Ll]ibrary/\n[Tt]emp/\n[Oo]bj/\n[Bb]uild/\n[Ll]ogs/\n*.csproj\n*.sln',
  macos: '# macOS\n.DS_Store\n.AppleDouble\n.LSOverride\n._*\n.Spotlight-V100\n.Trashes',
  windows: '# Windows\nThumbs.db\nehthumbs.db\nDesktop.ini\n$RECYCLE.BIN/\n*.lnk',
  linux: '# Linux\n*~\n.fuse_hidden*\n.directory\n.Trash-*\n.nfs*',
  vscode: '# VS Code\n.vscode/*\n!.vscode/settings.json\n!.vscode/tasks.json\n!.vscode/launch.json\n!.vscode/extensions.json\n*.code-workspace',
  jetbrains: '# JetBrains\n.idea/\n*.iml\n*.iws\nout/',
  vim: '# Vim\n*.swp\n*.swo\n*~\n.netrwhist',
  terraform: '# Terraform\n.terraform/\n*.tfstate\n*.tfstate.*\ncrash.log\n*.tfvars\n.terraform.lock.hcl',
  docker: '# Docker\n.docker/\ndocker-compose.override.yml',
  flutter: '# Flutter / Dart\n.dart_tool/\n.packages\nbuild/\n.flutter-plugins\n.flutter-plugins-dependencies\npubspec.lock',
  android: '# Android\n*.apk\n*.aab\n.gradle/\nlocal.properties\nbuild/\n.idea/\n*.iml\ncaptures/',
  swift: '# Swift / Xcode\nxcuserdata/\n*.xcworkspace\nDerivedData/\n.build/\nPods/',
};

function minifySql(sql: string): string {
  let out = '';
  let i = 0;
  const n = sql.length;
  const keep: string[] = [];
  while (i < n) {
    const c = sql[i];
    if (c === '-' && sql[i + 1] === '-') {
      while (i < n && sql[i] !== '\n') i++;
      out += ' ';
    } else if (c === '/' && sql[i + 1] === '*') {
      const e = sql.indexOf('*/', i + 2);
      i = e < 0 ? n : e + 2;
      out += ' ';
    } else if (c === "'" || c === '"' || c === '`') {
      let j = i + 1;
      while (j < n) {
        if (sql[j] === c) {
          if (sql[j + 1] === c) j += 2;
          else break;
        } else j++;
      }
      keep.push(sql.slice(i, j + 1));
      out += `\uE000${keep.length - 1}\uE000`;
      i = j + 1;
    } else out += sql[i++];
  }
  out = out.replace(/\s+/g, ' ').replace(/\s*([(),;=<>+*/%])\s*/g, '$1').trim();
  return out.replace(/\uE000(\d+)\uE000/g, (_m, k: string) => keep[+k]);
}

export const NET_SPECS: Record<string, Spec> = {
  'chmod-calculator': {
    input: { label: 'Octal (e.g. 755) or symbolic (e.g. rwxr-xr-x)', sample: '755', rows: 2 },
    run: (a) => {
      const t = a.trim();
      let oct: string;
      const s = /^[-dl][-rwxsStT]{9}$/.test(t) ? t.slice(1) : t;
      if (/^[0-7]{3,4}$/.test(t)) oct = t.slice(-3).padStart(3, '0');
      else if (/^[-rwxsStT]{9}$/.test(s)) oct = [0, 3, 6].map((i) => (s[i] === 'r' ? 4 : 0) + (s[i + 1] === 'w' ? 2 : 0) + (/[xst]/.test(s[i + 2]) ? 1 : 0)).join('');
      else throw new Error('Enter an octal mode like 644 / 0755 or a 9-character symbolic mode like rw-r--r--.');
      const d = [...oct].map(Number);
      const sym = d.map((x) => (x & 4 ? 'r' : '-') + (x & 2 ? 'w' : '-') + (x & 1 ? 'x' : '-')).join('');
      const who = ['Owner', 'Group', 'Others'];
      const words = (x: number) => [x & 4 ? 'read' : '', x & 2 ? 'write' : '', x & 1 ? 'execute' : ''].filter(Boolean).join(', ') || 'no access';
      const u = ['u', 'g', 'o'].map((w, i) => `${w}=${[d[i] & 4 ? 'r' : '', d[i] & 2 ? 'w' : '', d[i] & 1 ? 'x' : ''].join('')}`).join(',');
      return [`Octal: ${oct}`, `Symbolic: -${sym}`, '', ...who.map((w, i) => `${w.padEnd(7)} ${d[i]}  ${sym.slice(i * 3, i * 3 + 3)}  ${words(d[i])}`), '', `chmod ${oct} file`, `chmod ${u} file`].join('\n');
    },
  },
  'subnet-calculator': {
    input: { label: 'IPv4 CIDR (one per line, e.g. 192.168.1.10/24)', sample: '192.168.1.10/24\n10.0.0.0/8', rows: 4 },
    run: (a) =>
      a.split('\n').map((l) => l.trim()).filter(Boolean).map((l) => {
        const m = /^([\d.]+)\s*(?:\/\s*(\d{1,2})|\s+([\d.]+))?$/.exec(l);
        if (!m) throw new Error(`Use the form 192.168.1.10/24 (got "${l}")`);
        const ip = ip2n(m[1]);
        const len = m[2] !== undefined ? +m[2] : m[3] ? 32 - Math.log2(2 ** 32 - ip2n(m[3])) : 32;
        if (!Number.isInteger(len) || len < 0 || len > 32) throw new Error(`Invalid prefix length / mask in "${l}"`);
        const mask = maskOf(len);
        const net = (ip & mask) >>> 0;
        const bc = (net | (~mask >>> 0)) >>> 0;
        const total = 2 ** (32 - len);
        const usable = len >= 31 ? total : total - 2;
        return [l, `  Network:    ${n2ip(net)}/${len}`, `  Netmask:    ${n2ip(mask)}`, `  Wildcard:   ${n2ip(~mask >>> 0)}`, `  Broadcast:  ${n2ip(bc)}`, `  First host: ${n2ip(len >= 31 ? net : net + 1)}`, `  Last host:  ${n2ip(len >= 31 ? bc : bc - 1)}`, `  Total addresses: ${total.toLocaleString('en-US')}`, `  Usable hosts:    ${usable.toLocaleString('en-US')}`].join('\n');
      }).join('\n\n'),
  },
  'ip-range-to-cidr': {
    input: { label: 'IPv4 ranges (start - end, one per line)', sample: '192.168.0.1 - 192.168.0.200\n10.0.0.0 - 10.0.3.255', rows: 4 },
    run: (a) =>
      a.split('\n').map((l) => l.trim()).filter(Boolean).map((l) => {
        const p = l.split(/\s*(?:-|to|,)\s*/);
        if (p.length !== 2) throw new Error(`Use "start - end" (got "${l}")`);
        const s = ip2n(p[0]);
        const e = ip2n(p[1]);
        if (s > e) throw new Error(`Start is after end in "${l}"`);
        return `${l}\n${rangeToCidr(s, e).map((c) => '  ' + c).join('\n')}`;
      }).join('\n\n'),
  },
  'number-base-converter': {
    input: { label: 'Numbers (one per line; 0x, 0b, 0o prefixes allowed)', sample: '255\n0xFF\n0b1010', rows: 4 },
    opts: [sel('from', 'Input base', ['Auto', '2', '8', '10', '16', '36'])],
    run: (a, _b, o) =>
      a.split('\n').map((l) => l.trim()).filter(Boolean).map((l) => {
        const forced = /^\d+$/.test(String(o.from)) ? +o.from : 0;
        let base = forced || 10;
        let s = l.toLowerCase().replace(/[_\s]/g, '');
        let neg = false;
        if (s.startsWith('-')) {
          neg = true;
          s = s.slice(1);
        }
        const pre = /^0([xbo])/.exec(s);
        if (pre) {
          const pb = pre[1] === 'x' ? 16 : pre[1] === 'b' ? 2 : 8;
          if (!forced || forced === pb) {
            base = pb;
            s = s.slice(2);
          }
        }
        const digits = '0123456789abcdefghijklmnopqrstuvwxyz'.slice(0, base);
        if (!s || [...s].some((c) => !digits.includes(c))) throw new Error(`"${l}" is not a valid base-${base} number.`);
        let v = 0n;
        for (const c of s) v = v * BigInt(base) + BigInt(digits.indexOf(c));
        if (neg) v = -v;
        return [`Input: ${l} (base ${base})`, `  Binary:      ${v.toString(2)}`, `  Octal:       ${v.toString(8)}`, `  Decimal:     ${v.toString(10)}`, `  Hexadecimal: ${v.toString(16).toUpperCase()}`, `  Base 36:     ${v.toString(36)}`].join('\n');
      }).join('\n\n'),
  },
  'ascii-table': {
    input: null,
    opts: [sel('range', 'Range', ['Printable (32-126)', 'Standard (0-127)', 'Extended Latin-1 (128-255)']), txt('q', 'Search (char, decimal or name)', '')],
    run: (_a, _b, o) => {
      const NAMES = ['NUL', 'SOH', 'STX', 'ETX', 'EOT', 'ENQ', 'ACK', 'BEL', 'BS', 'TAB', 'LF', 'VT', 'FF', 'CR', 'SO', 'SI', 'DLE', 'DC1', 'DC2', 'DC3', 'DC4', 'NAK', 'SYN', 'ETB', 'CAN', 'EM', 'SUB', 'ESC', 'FS', 'GS', 'RS', 'US'];
      const r = String(o.range);
      const [lo, hi] = r.startsWith('Printable') ? [32, 126] : r.startsWith('Standard') ? [0, 127] : [128, 255];
      const rows = ['Dec  Hex  Oct  Binary    Char'];
      const qq = String(o.q).trim().toLowerCase();
      for (let i = lo; i <= hi; i++) {
        const ch = i < 32 ? NAMES[i] : i === 32 ? 'SPACE' : i === 127 ? 'DEL' : i >= 128 && i < 160 ? '(control)' : i === 160 ? 'NBSP' : i === 173 ? 'SHY' : String.fromCharCode(i);
        const line = `${String(i).padEnd(4)} ${i.toString(16).toUpperCase().padStart(2, '0').padEnd(4)} ${i.toString(8).padStart(3, '0')}  ${i.toString(2).padStart(8, '0')}  ${ch}`;
        if (!qq || line.toLowerCase().includes(qq) || String(i) === qq) rows.push(line);
      }
      return rows.join('\n');
    },
  },
  'gitignore-generator': {
    input: { label: 'Templates (comma-separated). Available: ' + Object.keys(GI).join(', '), sample: 'node, macos, vscode', rows: 3 },
    ext: 'gitignore',
    run: (a) => {
      const names = a.split(/[,\s]+/).map((s) => s.trim().toLowerCase()).filter(Boolean);
      if (!names.length) throw new Error('Enter at least one template name.');
      const bad = names.filter((n) => !GI[n]);
      if (bad.length) throw new Error(`Unknown template(s): ${bad.join(', ')}. Available: ${Object.keys(GI).join(', ')}`);
      return [...new Set(names)].map((n) => GI[n]).join('\n\n') + '\n';
    },
  },
  'conventional-commit-builder': {
    input: null,
    opts: [sel('type', 'Type', ['feat', 'fix', 'docs', 'style', 'refactor', 'perf', 'test', 'build', 'ci', 'chore', 'revert']), txt('scope', 'Scope (optional)', 'api'), txt('desc', 'Description', 'add pagination to the users endpoint'), area('body', 'Body (optional)', ''), chk('breaking', 'Breaking change'), txt('bdesc', 'Breaking change description', ''), txt('footer', 'Footer (e.g. Closes #123)', '')],
    run: (_a, _b, o) => {
      const d = String(o.desc).trim();
      if (!d) throw new Error('Description is required.');
      const head = `${o.type}${String(o.scope).trim() ? `(${String(o.scope).trim()})` : ''}${o.breaking ? '!' : ''}: ${d}`;
      const parts = [head];
      if (String(o.body).trim()) parts.push(String(o.body).trim());
      const foot = [o.breaking ? `BREAKING CHANGE: ${String(o.bdesc).trim() || d}` : '', String(o.footer).trim()].filter(Boolean).join('\n');
      if (foot) parts.push(foot);
      return parts.join('\n\n') + (head.length > 72 ? '\n\n(Note: subject line is longer than 72 characters)' : '');
    },
  },
  'semver-calculator': {
    input: { label: 'Versions (one per line)', sample: '1.4.2\n2.0.0-beta.1\n1.10.0\n1.4.2-rc.1', rows: 6 },
    opts: [sel('action', 'Action', ['Parse & validate', 'Bump major', 'Bump minor', 'Bump patch', 'Bump premajor', 'Bump preminor', 'Bump prepatch', 'Bump prerelease', 'Sort ascending', 'Sort descending', 'Compare first two']), txt('id', 'Prerelease id', 'beta')],
    run: (a, _b, o) => {
      const vs = a.split('\n').map((l) => l.trim()).filter(Boolean).map(parseSv);
      if (!vs.length) throw new Error('Enter at least one version.');
      const act = String(o.action);
      if (act === 'Parse & validate') return vs.map((v) => `${fmtSv(v)}\n  major ${v.major}  minor ${v.minor}  patch ${v.patch}  prerelease ${v.pre.join('.') || '-'}  build ${v.build || '-'}`).join('\n');
      if (act.startsWith('Bump')) return vs.map((v) => `${fmtSv(v)} -> ${fmtSv(bump(v, act.slice(5), String(o.id) || 'beta'))}`).join('\n');
      if (act.startsWith('Sort')) return [...vs].sort((x, y) => (act.endsWith('ascending') ? cmpSv(x, y) : cmpSv(y, x))).map(fmtSv).join('\n');
      if (vs.length < 2) throw new Error('Enter two versions to compare.');
      const c = cmpSv(vs[0], vs[1]);
      return `${fmtSv(vs[0])} ${c < 0 ? '<' : c > 0 ? '>' : '='} ${fmtSv(vs[1])}\n${c === 0 ? 'Equal precedence' : c < 0 ? 'First is older' : 'First is newer'}`;
    },
  },
  'sql-minifier': { input: { label: 'SQL', sample: "-- users\nSELECT id,   name\nFROM users /* main */\nWHERE name = 'a  b'\n  AND age >= 18;\n" }, ext: 'sql', run: (a) => minifySql(a) },
  'html-formatter': {
    input: { label: 'HTML', sample: '<div><h1>Title</h1><p>Hello <b>world</b></p><ul><li>One</li><li>Two</li></ul></div>' },
    opts: [num('indent', 'Indent spaces', 2)],
    ext: 'html',
    run: (a, _b, o) => prettyHtml(a, ' '.repeat(Math.max(1, Math.min(8, Number(o.indent) || 2)))),
  },
  'css-minifier': { input: { label: 'CSS', sample: '/* header */\n.card {\n  color: #ff0000;\n  margin: 0 auto;\n}\n' }, ext: 'css', run: (a) => minifyCss(a) },
};
