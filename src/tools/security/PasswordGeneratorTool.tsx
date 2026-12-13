import { useState } from 'react';
import { Check, Copy, RefreshCw } from 'lucide-react';
import { useCopy } from '../developer/useCopy';

const WORDS = [
  'amber', 'anchor', 'atlas', 'beacon', 'breeze', 'canyon', 'cedar', 'cipher', 'cobalt', 'comet',
  'coral', 'delta', 'ember', 'falcon', 'fjord', 'forest', 'glacier', 'granite', 'harbor', 'horizon',
  'indigo', 'island', 'jasper', 'kestrel', 'lagoon', 'lantern', 'marble', 'meadow', 'nebula', 'nectar',
  'nordic', 'obsidian', 'orbit', 'osprey', 'pebble', 'phoenix', 'prism', 'quartz', 'raven', 'ridge',
  'ripple', 'saffron', 'sequoia', 'signal', 'silver', 'solstice', 'spruce', 'summit', 'timber', 'zephyr',
];

// Unbiased secure random integer in [0, max) using rejection sampling.
function secureRandomInt(max: number): number {
  const limit = Math.floor(0x100000000 / max) * max;
  const arr = new Uint32Array(1);
  do {
    crypto.getRandomValues(arr);
  } while (arr[0] >= limit);
  return arr[0] % max;
}

const SETS = {
  upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  lower: 'abcdefghijklmnopqrstuvwxyz',
  digits: '0123456789',
  symbols: '!@#$%^&*()-_=+[]{};:,.<>?',
};

type Settings = {
  mode: 'password' | 'passphrase';
  length: number;
  wordCount: number;
  upper: boolean;
  lower: boolean;
  digits: boolean;
  symbols: boolean;
};

function build(c: Settings): string {
  if (c.mode === 'passphrase') {
    return Array.from({ length: c.wordCount }, () => WORDS[secureRandomInt(WORDS.length)]).join('-');
  }
  const pools = (['upper', 'lower', 'digits', 'symbols'] as const).filter((k) => c[k]).map((k) => SETS[k]);
  if (pools.length === 0) return '';
  const all = pools.join('');
  const chars = pools.map((p) => p[secureRandomInt(p.length)]); // guarantee one of each selected class
  while (chars.length < c.length) chars.push(all[secureRandomInt(all.length)]);
  for (let i = chars.length - 1; i > 0; i--) {
    const j = secureRandomInt(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join('');
}

export default function PasswordGeneratorTool() {
  const [cfg, setCfg] = useState<Settings>({
    mode: 'password',
    length: 18,
    wordCount: 5,
    upper: true,
    lower: true,
    digits: true,
    symbols: true,
  });
  const [value, setValue] = useState<string>(() =>
    build({ mode: 'password', length: 18, wordCount: 5, upper: true, lower: true, digits: true, symbols: true })
  );
  const { copied, failed, copy } = useCopy();
  const { mode, length, wordCount, upper, lower, digits, symbols } = cfg;
  const noClass = mode === 'password' && !upper && !lower && !digits && !symbols;

  const change = (patch: Partial<Settings>) => {
    const next = { ...cfg, ...patch };
    setCfg(next);
    setValue(build(next));
  };
  const setMode = (m: Settings['mode']) => change({ mode: m });
  const setLength = (n: number) => change({ length: n });
  const setWordCount = (n: number) => change({ wordCount: n });
  const setUpper = (v: boolean) => change({ upper: v });
  const setLower = (v: boolean) => change({ lower: v });
  const setDigits = (v: boolean) => change({ digits: v });
  const setSymbols = (v: boolean) => change({ symbols: v });

  const regenerate = () => setValue(build(cfg));

  const poolSize =
    (upper ? 26 : 0) + (lower ? 26 : 0) + (digits ? 10 : 0) + (symbols ? SETS.symbols.length : 0);
  const entropyBits =
    mode === 'passphrase'
      ? Math.round(wordCount * Math.log2(WORDS.length))
      : poolSize
        ? Math.round(length * Math.log2(poolSize))
        : 0;

  const handleCopy = () => {
    if (value) void copy(value);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div className="flex items-center justify-between gap-3 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="min-w-0 flex-1 break-all font-mono text-lg font-bold text-zinc-900 dark:text-zinc-50">
          {value || 'Select at least one character type'}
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
            disabled={!value}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 disabled:opacity-40 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-700"
          >
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            {copied ? 'Copied' : failed ? 'Copy failed' : 'Copy'}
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
            {noClass && <p className="text-xs text-red-600">Select at least one character type.</p>}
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
