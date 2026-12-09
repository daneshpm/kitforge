import { useEffect, useState } from 'react';
import * as yaml from 'js-yaml';
import { Check, Copy, Download, Minimize2, Sparkles } from 'lucide-react';
import { useStagedFiles } from '../../hooks/useStagedFiles';
import type { ToolDefinition } from '../../types/tool';
import { copyToClipboard, downloadText, readFileAsText } from '../../utils/fileUtils';

function formatXml(xml: string): string {
  const parser = new DOMParser();
  const doc = parser.parseFromString(xml, 'application/xml');
  const err = doc.querySelector('parsererror');
  if (err) throw new Error(err.textContent || 'Invalid XML');

  let formatted = '';
  const reg = /(>)(<)(\/*)/g;
  const cleaned = xml.replace(/>\s+</g, '><').replace(reg, '$1\n$2$3');
  let pad = 0;
  for (const node of cleaned.split('\n')) {
    let indent = 0;
    if (node.match(/.+<\/\w[^>]*>$/)) indent = 0;
    else if (node.match(/^<\/\w/) && pad > 0) pad -= 1;
    else if (node.match(/^<\w[^>]*[^/]>.*$/)) indent = 1;
    formatted += `${'  '.repeat(pad)}${node}\n`;
    pad += indent;
  }
  return formatted.trim();
}

function formatSql(sql: string): string {
  const keywords = [
    'SELECT', 'FROM', 'WHERE', 'INNER JOIN', 'LEFT JOIN', 'RIGHT JOIN', 'JOIN',
    'ON', 'GROUP BY', 'ORDER BY', 'HAVING', 'LIMIT', 'INSERT INTO', 'VALUES',
    'UPDATE', 'SET', 'DELETE FROM', 'AND', 'OR',
  ];
  let out = sql.replace(/\s+/g, ' ').trim();
  for (const kw of keywords) {
    const regex = new RegExp(`\\b${kw}\\b`, 'gi');
    out = out.replace(regex, `\n${kw}`);
  }
  return out.trim();
}

function formatCss(css: string, minify: boolean): string {
  if (minify) {
    return css
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/\s+/g, ' ')
      .replace(/\s*([{}:;,])\s*/g, '$1')
      .replace(/;}/g, '}')
      .trim();
  }
  return css
    .replace(/\s*{\s*/g, ' {\n  ')
    .replace(/;\s*/g, ';\n  ')
    .replace(/\s*}\s*/g, '\n}\n\n')
    .replace(/  \n}/g, '}')
    .trim();
}

function formatHtml(html: string, minify: boolean): string {
  if (minify) {
    return html
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/>\s+</g, '><')
      .replace(/\s+/g, ' ')
      .trim();
  }
  return html.replace(/>\s*</g, '>\n<').trim();
}

const SAMPLES: Record<string, string> = {
  'xml-formatter': '<kitforge><tool id="1">XML Formatter</tool><local>true</local></kitforge>',
  'yaml-formatter': 'service: KitForge\nversion: 1\nfeatures:\n  - yaml\n  - json\n',
  'sql-formatter': 'select id, name, email from users where active = 1 and role = "admin" order by created_at desc limit 20',
  'css-formatter': '.card{display:flex;padding:16px;border-radius:12px;background:#fff;}',
  'html-minifier': '<div class="card">\n  <h1>Hello World</h1>\n  <p>Local processing</p>\n</div>',
};

export default function CodeFormatterTool({ tool }: { tool: ToolDefinition }) {
  const [input, setInput] = useState(SAMPLES[tool.id] ?? '');
  const [output, setOutput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setInput(SAMPLES[tool.id] ?? '');
    setOutput('');
    setError(null);
  }, [tool.id]);

  useStagedFiles(async (files) => {
    if (files[0]) setInput(await readFileAsText(files[0]));
  });

  const run = (mode: 'format' | 'minify' | 'to-json') => {
    setError(null);
    try {
      if (tool.id === 'xml-formatter') {
        setOutput(mode === 'minify' ? input.replace(/>\s+</g, '><').trim() : formatXml(input));
      } else if (tool.id === 'yaml-formatter') {
        const parsed = yaml.load(input);
        setOutput(mode === 'to-json' ? JSON.stringify(parsed, null, 2) : yaml.dump(parsed, { indent: 2 }));
      } else if (tool.id === 'sql-formatter') {
        setOutput(formatSql(input));
      } else if (tool.id === 'css-formatter') {
        setOutput(formatCss(input, mode === 'minify'));
      } else if (tool.id === 'html-minifier') {
        setOutput(formatHtml(input, mode === 'minify'));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Formatting failed');
    }
  };

  const handleCopy = async () => {
    await copyToClipboard(output || input);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-900/70">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => run('format')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-indigo-700"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Format
          </button>
          {tool.id === 'yaml-formatter' ? (
            <button
              type="button"
              onClick={() => run('to-json')}
              className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-800"
            >
              Convert to JSON
            </button>
          ) : tool.id !== 'sql-formatter' ? (
            <button
              type="button"
              onClick={() => run('minify')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-800"
            >
              <Minimize2 className="h-3.5 w-3.5" />
              Minify
            </button>
          ) : null}
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-2.5 py-1.5 text-xs font-medium dark:border-zinc-700"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'Copied' : 'Copy'}
          </button>
          <button
            type="button"
            onClick={() => downloadText(output || input, `${tool.id}-output.txt`)}
            className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-2.5 py-1.5 text-xs font-medium dark:border-zinc-700"
          >
            <Download className="h-3.5 w-3.5" />
            Save
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-xs text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          rows={15}
          spellCheck={false}
          className="w-full rounded-xl border border-zinc-200 bg-white p-3.5 font-mono text-xs outline-none focus:border-indigo-500 dark:border-zinc-800 dark:bg-zinc-900"
        />
        <textarea
          value={output}
          readOnly
          rows={15}
          spellCheck={false}
          placeholder="Output will appear here..."
          className="w-full rounded-xl border border-zinc-200 bg-zinc-50 p-3.5 font-mono text-xs outline-none dark:border-zinc-800 dark:bg-zinc-900/60"
        />
      </div>
    </div>
  );
}
