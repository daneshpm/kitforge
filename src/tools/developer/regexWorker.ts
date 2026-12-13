// Runs regex matching off the main thread so catastrophic backtracking can be terminated.

export interface RegexRequest {
  id: number;
  pattern: string;
  flags: string;
  text: string;
  maxMatches: number;
}

export interface RegexMatch {
  value: string;
  index: number;
  groups: string[];
  named: [string, string][];
}

export type RegexResponse =
  | { id: number; ok: true; matches: RegexMatch[]; segments: { text: string; match: boolean }[]; truncated: boolean }
  | { id: number; ok: false; error: string };

self.onmessage = (ev: MessageEvent<RegexRequest>) => {
  const { id, pattern, flags, text, maxMatches } = ev.data;
  let res: RegexResponse;
  try {
    const uniqueFlags = Array.from(new Set(flags.split(''))).join('');
    const global = uniqueFlags.includes('g');
    const regex = new RegExp(pattern, global ? uniqueFlags : `${uniqueFlags}g`);
    const matches: RegexMatch[] = [];
    const segments: { text: string; match: boolean }[] = [];
    let lastIdx = 0;
    let truncated = false;
    let m: RegExpExecArray | null;
    while ((m = regex.exec(text)) !== null) {
      if (matches.length >= maxMatches) {
        truncated = true;
        break;
      }
      if (m[0] === '') {
        regex.lastIndex++;
        if (!global) break;
        continue;
      }
      if (m.index > lastIdx) segments.push({ text: text.slice(lastIdx, m.index), match: false });
      segments.push({ text: m[0], match: true });
      matches.push({
        value: m[0],
        index: m.index,
        groups: m.slice(1).map((g) => (g === undefined ? '(unmatched)' : g)),
        named: Object.entries(m.groups ?? {}).map(([k, v]) => [k, v === undefined ? '(unmatched)' : v]),
      });
      lastIdx = m.index + m[0].length;
      if (!global) break;
    }
    if (lastIdx < text.length) segments.push({ text: text.slice(lastIdx), match: false });
    res = { id, ok: true, matches, segments, truncated };
  } catch (err) {
    res = { id, ok: false, error: err instanceof Error ? err.message : 'Invalid regular expression' };
  }
  self.postMessage(res);
};
