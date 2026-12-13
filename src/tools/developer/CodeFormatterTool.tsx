import { useState } from 'react';
import * as yaml from 'js-yaml';
import { Check, Copy, Download, Minimize2, Sparkles } from 'lucide-react';
import { useStagedFiles } from '../../hooks/useStagedFiles';
import type { ToolDefinition } from '../../types/tool';
import { downloadText, readFileAsText } from '../../utils/fileUtils';
import { useCopy } from './useCopy';
import { beautifyCss, formatSql, minifyCss, minifyHtml, minifyXml, prettyHtml, prettyMarkup } from './markupFormat';

const EXT: Record<string, string> = {
  'xml-formatter': 'xml',
  'yaml-formatter': 'yaml',
  'sql-formatter': 'sql',
  'css-formatter': 'css',
  'html-minifier': 'html',
};

function checkXml(xml: string) {
  const doc = new DOMParser().parseFromString(xml, 'application/xml');
  const err = doc.querySelector('parsererror');
  if (err) {
    const msg = /error on line[^\n]*/i.exec(err.textContent || '')?.[0];
    throw new Error(msg ? `Invalid XML: ${msg}` : 'Invalid XML');
  }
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
  const { copied, failed, copy } = useCopy();

  useStagedFiles(async (files) => {
    if (files[0]) setInput(await readFileAsText(files[0]));
  });

  const run = (mode: 'format' | 'minify' | 'to-json') => {
    setError(null);
    if (!input.trim()) {
      setOutput('');
      setError('Input is empty.');
      return;
    }
    try {
      if (tool.id === 'xml-formatter') {
        checkXml(input);
        setOutput(mode === 'minify' ? minifyXml(input) : prettyMarkup(input.replace(/>\s+</g, '><'), false));
      } else if (tool.id === 'yaml-formatter') {
        const docs = yaml.loadAll(input);
        if (mode === 'to-json') {
          setOutput(JSON.stringify(docs.length === 1 ? docs[0] : docs, null, 2) ?? 'null');
        } else {
          setOutput(docs.map((d) => yaml.dump(d, { indent: 2, lineWidth: -1 }).trimEnd()).join('\n---\n'));
        }
      } else if (tool.id === 'sql-formatter') {
        setOutput(formatSql(input));
      } else if (tool.id === 'css-formatter') {
        setOutput(mode === 'minify' ? minifyCss(input) : beautifyCss(input));
      } else if (tool.id === 'html-minifier') {
        setOutput(mode === 'minify' ? minifyHtml(input) : prettyHtml(input));
      }
    } catch (err) {
      setOutput('');
      setError(err instanceof Error ? err.message : 'Formatting failed');
    }
  };

  const handleCopy = () => {
    void copy(output || input);
  };

  const sizeNote =
    output && tool.id !== 'yaml-formatter' && tool.id !== 'sql-formatter'
      ? `${input.length.toLocaleString()} -> ${output.length.toLocaleString()} chars`
      : '';

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-900/70">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => run(tool.id === 'html-minifier' ? 'minify' : 'format')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-indigo-700"
          >
            {tool.id === 'html-minifier' ? <Minimize2 className="h-3.5 w-3.5" /> : <Sparkles className="h-3.5 w-3.5" />}
            {tool.id === 'html-minifier' ? 'Minify' : 'Format'}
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
              onClick={() => run(tool.id === 'html-minifier' ? 'format' : 'minify')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-800"
            >
              {tool.id === 'html-minifier' ? <Sparkles className="h-3.5 w-3.5" /> : <Minimize2 className="h-3.5 w-3.5" />}
              {tool.id === 'html-minifier' ? 'Beautify' : 'Minify'}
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
            {copied ? 'Copied' : failed ? 'Copy failed' : 'Copy'}
          </button>
          <button
            type="button"
            onClick={() => downloadText(output || input, `${tool.id}-output.${tool.id === 'yaml-formatter' && output.trimStart().startsWith('{') ? 'json' : EXT[tool.id] ?? 'txt'}`)}
            className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-2.5 py-1.5 text-xs font-medium dark:border-zinc-700"
          >
            <Download className="h-3.5 w-3.5" />
            Save
          </button>
        </div>
      </div>

      {sizeNote && !error && <p className="text-xs text-zinc-500">{sizeNote}</p>}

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
