import { useState } from 'react';
import { Check, Copy, RefreshCw } from 'lucide-react';
import { copyToClipboard } from '../../utils/fileUtils';

const WORDS = [
  'amber', 'anchor', 'atlas', 'beacon', 'breeze', 'canyon', 'cedar', 'cipher', 'cobalt', 'comet',
  'coral', 'delta', 'ember', 'falcon', 'fjord', 'forest', 'glacier', 'granite', 'harbor', 'horizon',
  'indigo', 'island', 'jasper', 'kestrel', 'lagoon', 'lantern', 'marble', 'meadow', 'nebula', 'nectar',
  'nordic', 'obsidian', 'orbit', 'osprey', 'pebble', 'phoenix', 'prism', 'quartz', 'raven', 'ridge',
  'ripple', 'saffron', 'sequoia', 'signal', 'silver', 'solstice', 'spruce', 'summit', 'timber', 'zephyr',
];

function secureRandomInt(max: number): number {
  const arr = new Uint32Array(1);
  crypto.getRandomValues(arr);
  return arr[0] % max;
}

export default function PasswordGeneratorTool() {
  const [mode, setMode] = useState<'password' | 'passphrase'>('password');
  const [length, setLength] = useState(18);
  const [wordCount, setWordCount] = useState(5);
  const [upper, setUpper] = useState(true);
  const [lower, setLower] = useState(true);
  const [digits, setDigits] = useState(true);
  const [symbols, setSymbols] = useState(true);
  const [copied, setCopied] = useState(false);

  const buildPassword = (): string => {
    if (mode === 'passphrase') {
      return Array.from({ length: wordCount }, () => WORDS[secureRandomInt(WORDS.length)]).join('-');
    }
    let charset = '';
    if (upper) charset += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    if (lower) charset += 'abcdefghijklmnopqrstuvwxyz';
    if (digits) charset += '0123456789';
    if (symbols) charset += '!@#$%^&*()-_=+[]{};:,.<>?';
    if (!charset) charset = 'abcdefghijklmnopqrstuvwxyz0123456789';
    return Array.from({ length }, () => charset[secureRandomInt(charset.length)]).join('');
  };

  const [value, setValue] = useState<string>(() => buildPassword());

  const regenerate = () => setValue(buildPassword());

  const entropyBits =
    mode === 'passphrase'
      ? Math.round(wordCount * Math.log2(WORDS.length))
      : Math.round(
          length *
            Math.log2(
              (upper ? 26 : 0) + (lower ? 26 : 0) + (digits ? 10 : 0) + (symbols ? 24 : 0) || 36
            )
        );

  const handleCopy = async () => {
    await copyToClipboard(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div className="flex items-center justify-between gap-3 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="min-w-0 flex-1 break-all font-mono text-lg font-bold text-zinc-900 dark:text-zinc-50">
          {value}
        </div>
        <div className="flex shrink-0 gap-2">
          <button
            type="button"
            onClick={regenerate}
            className="rounded-xl border border-zinc-200 p-2.5 hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-800"
            aria-label="Regenerate"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-700"
          >
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>
      </div>

      <div className="space-y-4 rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/70">
        <div className="flex items-center justify-between">
          <div className="flex gap-2">
            {(['password', 'passphrase'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize ${
                  mode === m ? 'bg-indigo-600 text-white' : 'border border-zinc-200 dark:border-zinc-700'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
          <span className="rounded-md bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
            ~{entropyBits} bits entropy
          </span>
        </div>

        {mode === 'password' ? (
          <>
            <div>
              <label className="flex justify-between text-xs text-zinc-500">
                <span>Length</span>
                <span>{length} chars</span>
              </label>
              <input
                type="range"
                min="8"
                max="64"
                value={length}
                onChange={(e) => setLength(Number(e.target.value))}
                className="mt-1 w-full accent-indigo-600"
              />
            </div>
            <div className="flex flex-wrap gap-4 text-xs">
              <label className="flex items-center gap-1.5">
                <input type="checkbox" checked={upper} onChange={(e) => setUpper(e.target.checked)} /> A-Z
              </label>
              <label className="flex items-center gap-1.5">
                <input type="checkbox" checked={lower} onChange={(e) => setLower(e.target.checked)} /> a-z
              </label>
              <label className="flex items-center gap-1.5">
                <input type="checkbox" checked={digits} onChange={(e) => setDigits(e.target.checked)} /> 0-9
              </label>
              <label className="flex items-center gap-1.5">
                <input type="checkbox" checked={symbols} onChange={(e) => setSymbols(e.target.checked)} /> Symbols
              </label>
            </div>
          </>
        ) : (
          <div>
            <label className="flex justify-between text-xs text-zinc-500">
              <span>Words</span>
              <span>{wordCount} words</span>
            </label>
            <input
              type="range"
              min="3"
              max="10"
              value={wordCount}
              onChange={(e) => setWordCount(Number(e.target.value))}
              className="mt-1 w-full accent-indigo-600"
            />
          </div>
        )}
      </div>
    </div>
  );
}
