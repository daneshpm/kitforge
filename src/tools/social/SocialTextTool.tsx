import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { copyToClipboard } from '../../utils/fileUtils';

const PLATFORMS = [
  { name: 'X / Twitter', limit: 280 },
  { name: 'Instagram Caption', limit: 2200 },
  { name: 'LinkedIn Post', limit: 3000 },
  { name: 'YouTube Title', limit: 100 },
];

export default function SocialTextTool() {
  const [caption, setCaption] = useState('Launching our new privacy-first browser toolkit today! Zero uploads, instant results.');
  const [keywords, setKeywords] = useState('webdev, privacy, productivity, opensource');
  const [copied, setCopied] = useState(false);

  const formattedTags = Array.from(
    new Set(
      keywords
        .split(/[,\s]+/)
        .map((k) => k.trim().replace(/^#+/, ''))
        .filter(Boolean)
    )
  )
    .map((k) => `#${k}`)
    .join(' ');

  const [copyFailed, setCopyFailed] = useState(false);
  const copyAll = async () => {
    const ok = await copyToClipboard(`${caption}\n\n${formattedTags}`.trim());
    setCopyFailed(!ok);
    setCopied(ok);
    setTimeout(() => {
      setCopied(false);
      setCopyFailed(false);
    }, 1500);
  };
  const charCount = Array.from(caption).length;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {PLATFORMS.map((p) => {
          const remaining = p.limit - charCount;
          return (
            <div key={p.name} className="rounded-xl border border-zinc-200 bg-white p-3.5 dark:border-zinc-800 dark:bg-zinc-900/70">
              <div className="text-xs font-medium text-zinc-500">{p.name}</div>
              <div
                className={`mt-1 text-lg font-bold ${
                  remaining < 0 ? 'text-red-600' : 'text-zinc-900 dark:text-zinc-50'
                }`}
              >
                {charCount} / {p.limit}
              </div>
            </div>
          );
        })}
      </div>

      <div className="space-y-4 rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/70">
        <div>
          <label className="text-xs font-medium text-zinc-500">Post Caption</label>
          <textarea
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            rows={5}
            className="mt-1 w-full rounded-xl border border-zinc-200 bg-zinc-50 p-3 text-sm outline-none focus:border-indigo-500 dark:border-zinc-700 dark:bg-zinc-800"
          />
        </div>

        <div>
          <label className="text-xs font-medium text-zinc-500">Hashtag Keywords (comma or space separated)</label>
          <input
            type="text"
            value={keywords}
            onChange={(e) => setKeywords(e.target.value)}
            className="mt-1 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-800"
          />
          <div className="mt-2 font-mono text-xs text-indigo-600 dark:text-indigo-400">{formattedTags}</div>
        </div>

        <button
          type="button"
          onClick={copyAll}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-700"
        >
          {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? 'Copied Post + Hashtags' : copyFailed ? 'Copy failed' : 'Copy Post + Hashtags'}
        </button>
      </div>
    </div>
  );
}
