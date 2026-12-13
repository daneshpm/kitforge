export class RawNum {
  raw: string;
  constructor(raw: string) {
    this.raw = raw;
  }
}

export function parseJson(text: string): unknown {
  return JSON.parse(text, function (_key, value, context?: { source?: string }) {
    if (typeof value === 'number' && context?.source !== undefined && context.source !== String(value)) {
      return new RawNum(context.source);
    }
    return value;
  });
}

export function serialize(val: unknown, indent: number, sort: boolean, depth = 0): string {
  if (val instanceof RawNum) return val.raw;
  if (val === null || typeof val !== 'object') return JSON.stringify(val);
  const nl = indent ? `\n${' '.repeat(indent * (depth + 1))}` : '';
  const end = indent ? `\n${' '.repeat(indent * depth)}` : '';
  if (Array.isArray(val)) {
    if (val.length === 0) return '[]';
    return `[${nl}${val.map((v) => serialize(v, indent, sort, depth + 1)).join(`,${nl}`)}${end}]`;
  }
  let keys = Object.keys(val as Record<string, unknown>);
  if (keys.length === 0) return '{}';
  if (sort) keys = keys.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
  const sep = indent ? ': ' : ':';
  return `{${nl}${keys
    .map((k) => `${JSON.stringify(k)}${sep}${serialize((val as Record<string, unknown>)[k], indent, sort, depth + 1)}`)
    .join(`,${nl}`)}${end}}`;
}
