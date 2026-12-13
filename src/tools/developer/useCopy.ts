import { useCallback, useEffect, useRef, useState } from 'react';
import { copyToClipboard } from '../../utils/fileUtils';

/** Copy helper: `copied` is true only when the copy really succeeded; `failed` when it did not. */
export function useCopy(resetMs = 1500) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    []
  );

  const copy = useCallback(
    async (text: string) => {
      let ok = false;
      try {
        ok = await copyToClipboard(text);
      } catch {
        ok = false;
      }
      setState(ok ? 'copied' : 'failed');
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setState('idle'), resetMs);
      return ok;
    },
    [resetMs]
  );

  return { copied: state === 'copied', failed: state === 'failed', copy };
}
