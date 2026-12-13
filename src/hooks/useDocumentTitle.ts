import { useEffect } from 'react';

const BASE = 'KitForge';

/** Sets the browser tab title for the current page (e.g. "JSON Formatter — KitForge"). */
export function useDocumentTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} — ${BASE}` : `${BASE} — Local-First Browser Utility Suite`;
  }, [title]);
}
