import { useMemo, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { downloadText } from '../../utils/fileUtils';
import { useCopy } from '../developer/useCopy';

export default function TextRedactorTool() {
  const [input, setInput] = useState(
    'User Jane Doe (jane.doe@example.com, +1-555-234-5678) logged in from 192.168.1.45 with card 4111-2222-3333-4444.'
  );
  const [maskEmails, setMaskEmails] = useState(true);
  const [maskPhones, setMaskPhones] = useState(true);
  const [maskIps, setMaskIps] = useState(true);
  const [maskCards, setMaskCards] = useState(true);
  const [maskSsn, setMaskSsn] = useState(true);
  const [custom, setCustom] = useState('');
  const { copied, failed, copy } = useCopy();

  const redacted = useMemo(() => {
    let out = input;
    const escape = (t: string) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const terms = custom
      .split(/[\n,]/)
      .map((t) => t.trim())
      .filter(Boolean);
    if (terms.length) {
      out = out.replace(new RegExp(terms.map(escape).sort((a, b) => b.length - a.length).join('|'), 'gi'), '[REDACTED]');
    }
    if (maskEmails) out = out.replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, '[REDACTED_EMAIL]');
    if (maskCards) out = out.replace(/(?<![\d-])(?:\d[ -]?){12,18}\d(?![\d-])/g, '[REDACTED_CARD]');
    if (maskSsn) out = out.replace(/(?<!\d)\d{3}-\d{2}-\d{4}(?!\d)/g, '[REDACTED_SSN]');
    if (maskIps) out = out.replace(/\b(?:\d{1,3}\.){3}\d{1,3}\b/g, '[REDACTED_IP]');
    if (maskPhones) {
      out = out.replace(/(?<![\w.-])\+\d{1,3}(?:[ .-]?\(?\d{1,4}\)?){2,5}(?![\w-])/g, '[REDACTED_PHONE]');
      out = out.replace(
        /(?<![\w.-])(?:\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}(?![\w-])/g,
        '[REDACTED_PHONE]'
      );
    }
    return out;
  }, [input, maskEmails, maskPhones, maskIps, maskCards, maskSsn, custom]);

  const handleCopy = () => {
    void copy(redacted);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-white p-3.5 dark:border-zinc-800 dark:bg-zinc-900/70">
        <div className="flex flex-wrap gap-4 text-xs">
          <label className="flex items-center gap-1.5">
            <input type="checkbox" checked={maskEmails} onChange={(e) => setMaskEmails(e.target.checked)} /> Emails
          </label>
          <label className="flex items-center gap-1.5">
            <input type="checkbox" checked={maskPhones} onChange={(e) => setMaskPhones(e.target.checked)} /> Phones
          </label>
          <label className="flex items-center gap-1.5">
            <input type="checkbox" checked={maskIps} onChange={(e) => setMaskIps(e.target.checked)} /> IPv4
          </label>
          <label className="flex items-center gap-1.5">
            <input type="checkbox" checked={maskSsn} onChange={(e) => setMaskSsn(e.target.checked)} /> SSN
          </label>
          <label className="flex items-center gap-1.5">
            <input type="checkbox" checked={maskCards} onChange={(e) => setMaskCards(e.target.checked)} /> Cards
          </label>
        </div>

        <div className="flex gap-2">
        <button
          type="button"
          onClick={() => downloadText(redacted, 'redacted.txt')}
          className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium dark:border-zinc-700"
        >
          Save
        </button>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700"
        >
          {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? 'Copied' : failed ? 'Copy failed' : 'Copy Redacted'}
        </button>
        </div>
      </div>

      <input
        type="text"
        value={custom}
        onChange={(e) => setCustom(e.target.value)}
        placeholder="Custom words or names to redact (comma separated)"
        className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-xs outline-none focus:border-indigo-500 dark:border-zinc-800 dark:bg-zinc-900"
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          rows={10}
          className="w-full rounded-xl border border-zinc-200 bg-white p-3.5 text-sm outline-none focus:border-indigo-500 dark:border-zinc-800 dark:bg-zinc-900"
        />
        <textarea
          value={redacted}
          readOnly
          rows={10}
          className="w-full rounded-xl border border-zinc-200 bg-zinc-50 p-3.5 font-mono text-xs outline-none dark:border-zinc-800 dark:bg-zinc-900/60"
        />
      </div>
    </div>
  );
}
