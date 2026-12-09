import { useMemo, useState } from 'react';
import { marked } from 'marked';
import { Download } from 'lucide-react';
import { useStagedFiles } from '../../hooks/useStagedFiles';
import { downloadText, readFileAsText } from '../../utils/fileUtils';

const SAMPLE_MD = `# KitForge Markdown Editor

Write **Markdown** on the left and see live HTML preview on the right.

- 100% local rendering
- Export to \`.md\` or \`.html\`

\`\`\`ts
const privacy = "local-first";
\`\`\`
`;

export default function MarkdownEditorTool() {
  const [md, setMd] = useState(SAMPLE_MD);

  useStagedFiles(async (files) => {
    if (files[0]) setMd(await readFileAsText(files[0]));
  });

  const html = useMemo(() => marked.parse(md, { async: false }) as string, [md]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap justify-end gap-2">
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
          onClick={() => downloadText(html, 'document.html', 'text/html')}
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
