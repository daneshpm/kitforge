import * as pdfjsLib from 'pdfjs-dist';
import pdfjsWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker;

export { pdfjsLib };

/**
 * Parse a page selection such as "1,3,5-7", "3-" (page 3 to the end), "-4" (first four pages)
 * or a reversed range "5-2" (treated as 2-5). Pages are clamped to 1..maxPages; invalid parts
 * are ignored. Returns unique page numbers in ascending order.
 */
export function parsePageRange(input: string, maxPages: number): number[] {
  const pages = new Set<number>();
  const parts = input
    .split(',')
    .map((p) => p.trim())
    .filter(Boolean);

  for (const part of parts) {
    if (part.includes('-')) {
      const [startStr, endStr = ''] = part.split('-').map((s) => s.trim());
      const parsedStart = startStr === '' ? 1 : parseInt(startStr, 10);
      const parsedEnd = endStr === '' ? maxPages : parseInt(endStr, 10);
      if (Number.isNaN(parsedStart) || Number.isNaN(parsedEnd)) continue;
      if (endStr === '' && parsedStart > maxPages) continue;
      const lo = Math.max(1, Math.min(parsedStart, parsedEnd));
      const hi = Math.min(maxPages, Math.max(parsedStart, parsedEnd));
      for (let i = lo; i <= hi; i++) pages.add(i);
    } else {
      const num = parseInt(part, 10);
      if (!Number.isNaN(num) && num >= 1 && num <= maxPages) {
        pages.add(num);
      }
    }
  }
  return Array.from(pages).sort((a, b) => a - b);
}
