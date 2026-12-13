import { useState } from 'react';
import { Lock } from 'lucide-react';

interface Props {
  fileName: string;
  /** True when a previous attempt was rejected. */
  incorrect: boolean;
  onSubmit: (password: string) => void;
  onCancel: () => void;
}

export function PdfPasswordPrompt({ fileName, incorrect, onSubmit, onCancel }: Props) {
  const [value, setValue] = useState('');
  return (
    <form
      role="dialog"
      aria-label="PDF password required"
      onSubmit={(e) => {
        e.preventDefault();
        if (value) onSubmit(value);
      }}
      className="space-y-3 rounded-xl border border-amber-300 bg-amber-50 p-4 dark:border-amber-700/60 dark:bg-amber-950/30"
    >
      <p className="flex items-center gap-2 text-sm font-semibold">
        <Lock className="h-4 w-4" />
        &quot;{fileName}&quot; is password-protected
      </p>
      <p className="text-xs text-zinc-600 dark:text-zinc-400">
        Enter the password to open it. It is used only in your browser and is never uploaded or stored.
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <input
          type="password"
          autoFocus
          autoComplete="off"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          aria-label="PDF password"
          aria-invalid={incorrect}
          className="min-w-[14rem] flex-1 rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-sm outline-none focus:border-indigo-500 dark:border-zinc-700 dark:bg-zinc-900"
        />
        <button
          type="submit"
          disabled={!value}
          className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          Unlock
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg border border-zinc-300 px-3 py-1.5 text-xs font-medium dark:border-zinc-700"
        >
          Cancel
        </button>
      </div>
      {incorrect && (
        <p role="alert" className="text-xs text-red-600">
          Incorrect password. Please try again.
        </p>
      )}
    </form>
  );
}
