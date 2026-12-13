export type Json = unknown;

export function flatten(value: Json, prefix: string, out: Record<string, string | number | boolean | null>) {
  if (Array.isArray(value)) {
    out[prefix] = JSON.stringify(value);
  } else if (value && typeof value === 'object') {
    const entries = Object.entries(value as Record<string, Json>);
    if (entries.length === 0 && prefix) out[prefix] = '{}';
    for (const [k, v] of entries) flatten(v, prefix ? `${prefix}.${k}` : k, out);
  } else {
    out[prefix] = (value ?? null) as string | number | boolean | null;
  }
}

export function unflatten(row: Record<string, unknown>): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  for (const [key, raw] of Object.entries(row)) {
    if (raw === null || raw === undefined || raw === '') continue; // empty CSV cell = missing key
    let val: unknown = raw;
    if (typeof raw === 'string') {
      const t = raw.trim();
      if ((t.startsWith('[') && t.endsWith(']')) || t === '{}') {
        try {
          val = JSON.parse(t);
        } catch {
          val = raw;
        }
      }
    }
    const parts = key.split('.');
    let cur = result;
    parts.forEach((part, i) => {
      if (i === parts.length - 1) {
        cur[part] = val;
      } else {
        if (typeof cur[part] !== 'object' || cur[part] === null) cur[part] = {};
        cur = cur[part] as Record<string, unknown>;
      }
    });
  }
  return result;
}
