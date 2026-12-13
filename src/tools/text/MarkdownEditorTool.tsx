import { useMemo, useState } from 'react';
import { marked } from 'marked';
import { Check, Copy, Download } from 'lucide-react';
import { useStagedFiles } from '../../hooks/useStagedFiles';
import { downloadText, readFileAsText } from '../../utils/fileUtils';
import { useCopy } from '../developer/useCopy';

const SAMPLE_MD = `# KitForge Markdown Editor

Write **Markdown** on the left and see live HTML preview on the right.

- 100% local rendering
- Export to \`.md\` or \`.html\`

\`\`\`ts
const privacy = "local-first";
\`\`\`
`;

const ALLOWED_TAGS = new Set([
  'a', 'p', 'br', 'hr', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'ul', 'ol', 'li', 'strong', 'b', 'em', 'i', 'del', 's',
  'code', 'pre', 'blockquote', 'table', 'thead', 'tbody', 'tfoot', 'tr', 'th', 'td', 'img', 'span', 'div', 'sup',
  'sub', 'input', 'details', 'summary', 'kbd', 'mark', 'small', 'abbr',
]);
const ALLOWED_ATTRS = new Set(['href', 'title', 'alt', 'src', 'class', 'align', 'colspan', 'rowspan', 'type', 'checked', 'disabled', 'start']);
const SAFE_SCHEME = /^(?:https?|mailto|tel):/i;
const HAS_SCHEME = /^[a-z][a-z0-9+.-]*:/i;
const isSafeUrl = (v: string) => SAFE_SCHEME.test(v) || /^data:image\/(?:png|jpe?g|gif|webp|avif);/i.test(v) || !HAS_SCHEME.test(v);

/** Strip anything that can execute script: unknown tags (scripts, iframes, styles...), event handlers, javascript: URLs. */
function sanitizeHtml(dirty: string): string {
  const doc = new DOMParser().parseFromString(`<body>${dirty}</body>`, 'text/html');
  const walk = (node: Element) => {
    for (const child of Array.from(node.children)) {
      const tag = child.tagName.toLowerCase();
      if (!ALLOWED_TAGS.has(tag)) {
        if (['script', 'style', 'iframe', 'object', 'embed', 'noscript', 'template', 'svg', 'math', 'form'].includes(tag)) {
          child.remove();
        } else {
          walk(child);
          child.replaceWith(...Array.from(child.childNodes));
        }
        continue;
      }
      for (const attr of Array.from(child.attributes)) {
        const name = attr.name.toLowerCase();
        const val = Array.from(attr.value).filter((c) => c.charCodeAt(0) > 32 && c.charCodeAt(0) !== 127).join('');
        if (!ALLOWED_ATTRS.has(name) || ((name === 'href' || name === 'src') && !isSafeUrl(val))) {
          child.removeAttribute(attr.name);
        }
      }
      if (tag === 'input' && child.getAttribute('type') !== 'checkbox') child.remove();
      else {
        if (tag === 'input') child.setAttribute('disabled', '');
        if (tag === 'a') {
          child.setAttribute('target', '_blank');
          child.setAttribute('rel', 'noopener noreferrer');
        }
        walk(child);
      }
    }
  };
  walk(doc.body);
  return doc.body.innerHTML;
}

export default function MarkdownEditorTool() {
  const [md, setMd] = useState(SAMPLE_MD);

  useStagedFiles(async (files) => {
    if (files[0]) setMd(await readFileAsText(files[0]));
  });

  const { copied, failed, copy } = useCopy();
  const html = useMemo(() => {
    try {
      return sanitizeHtml(marked.parse(md, { async: false, gfm: true }) as string);
    } catch {
      return '<p>Could not render this Markdown.</p>';
    }
  }, [md]);
  const fullHtml = `<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<title>Document</title>\n</head>\n<body>\n${html}\n</body>\n</html>\n`;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap justify-end gap-2">
        <button
          type="button"
          onClick={() => void copy(html)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium dark:border-zinc-700"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? 'Copied' : failed ? 'Copy failed' : 'Copy HTML'}
        </button>
        <button
          type="button"
          onClick={() => downloadText(md, 'document.md', 'text/markdown')}
          className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium dark:border-zinc-700"
        >
          <Download className="h-3.5 w-3.5" />
          Export .MD
        </button>
        <button
          type="button"
          onClick={() => downloadText(fullHtml, 'document.html', 'text/html')}
          className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700"
        >
          <Download className="h-3.5 w-3.5" />
          Export .HTML
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <textarea
          value={md}
          onChange={(e) => setMd(e.target.value)}
          rows={18}
          className="w-full rounded-xl border border-zinc-200 bg-white p-4 font-mono text-xs leading-relaxed outline-none focus:border-indigo-500 dark:border-zinc-800 dark:bg-zinc-900"
        />
        <div
          className="prose prose-sm prose-zinc max-w-none overflow-y-auto rounded-xl border border-zinc-200 bg-white p-5 dark:prose-invert dark:border-zinc-800 dark:bg-zinc-900/70"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      </div>
    </div>
  );
}
