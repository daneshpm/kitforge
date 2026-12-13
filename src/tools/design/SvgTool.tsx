import { useEffect, useMemo, useState } from 'react';
import { FileDropzone } from '../../components/ui/FileDropzone';
import { useStagedFiles } from '../../hooks/useStagedFiles';
import { downloadText, formatBytes, readFileAsText } from '../../utils/fileUtils';
import { CopyBtn, ErrorMsg, NumField, Stat, btnCls, btn2Cls, cardCls, inputCls } from '../utilkit/kit';

export type SvgMode = 'viewer' | 'optimizer' | 'inspector';

const SAMPLE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="200" height="200">
  <!-- sample -->
  <circle cx="50" cy="50" r="40.123456" fill="#6366f1"/>
  <rect x="25" y="25" width="50" height="50" fill="none" stroke="#ec4899" stroke-width="3"/>
</svg>`;

export function parseSvg(src: string): { doc: Document; svg: SVGSVGElement } | { error: string } {
  const doc = new DOMParser().parseFromString(src, 'image/svg+xml');
  if (doc.querySelector('parsererror')) return { error: 'Invalid SVG/XML: ' + (doc.querySelector('parsererror')?.textContent ?? '').split('\n')[0].slice(0, 160) };
  const root = doc.documentElement;
  if (root.localName !== 'svg') return { error: 'Root element is not <svg>.' };
  return { doc, svg: root as unknown as SVGSVGElement };
}

export function optimizeSvg(src: string, precision: number, opts: { comments: boolean; metadata: boolean; editor: boolean }): string {
  const p = parseSvg(src);
  if ('error' in p) throw new Error(p.error);
  const { doc, svg } = p;
  const walk = (n: Node) => {
    for (const c of Array.from(n.childNodes)) {
      if (c.nodeType === 8 && opts.comments) { n.removeChild(c); continue; }
      if (c.nodeType === 3) {
        const inText = /^(text|tspan|textPath)$/.test(n.nodeName.replace(/^.*:/, ''));
        if (!inText && !(c.textContent ?? '').trim()) { n.removeChild(c); continue; }
        // inside <text> keep edge spaces: "Hello <tspan>world</tspan>" must not become "Helloworld"
        c.textContent = inText ? (c.textContent ?? '').replace(/\s+/g, ' ') : (c.textContent ?? '').replace(/\s+/g, ' ').trim();
        continue;
      }
      if (c.nodeType === 1) {
        const el = c as Element;
        if (opts.metadata && el.localName === 'metadata') { n.removeChild(c); continue; }
        if (opts.editor && /^(sodipodi|inkscape)$/.test(el.prefix ?? '')) { n.removeChild(c); continue; }
        for (const a of Array.from(el.attributes)) {
          if (opts.editor && (/^(inkscape|sodipodi)/.test(a.name) || a.name.startsWith('xmlns:') && /inkscape|sodipodi|rdf|cc|dc/.test(a.name))) { el.removeAttributeNode(a); continue; }
          if (/^(d|points|transform|viewBox|x|y|cx|cy|r|rx|ry|width|height|x1|x2|y1|y2|stroke-width)$/.test(a.name)) {
            a.value = a.value.replace(/-?\d*\.\d+(?:e-?\d+)?/gi, (m) => String(+Number(m).toFixed(precision))).replace(/\s+/g, ' ').trim();
          }
        }
        walk(el);
      }
    }
  };
  walk(doc);
  return new XMLSerializer().serializeToString(svg);
}

export function inspectSvg(src: string) {
  const p = parseSvg(src);
  if ('error' in p) return { error: p.error };
  const { svg } = p;
  const counts: Record<string, number> = {};
  const colors = new Set<string>();
  const ids: string[] = [];
  const warnings: string[] = [];
  for (const el of Array.from(svg.querySelectorAll('*')).concat(svg as unknown as Element)) {
    counts[el.localName] = (counts[el.localName] ?? 0) + 1;
    for (const a of Array.from(el.attributes)) {
      if (['fill', 'stroke', 'stop-color', 'color'].includes(a.name) && a.value && !/^(none|currentColor|inherit|url)/.test(a.value)) colors.add(a.value.toLowerCase());
      if (a.name === 'id') ids.push(a.value);
      if (/^on/i.test(a.name)) warnings.push(`Event handler attribute "${a.name}" on <${el.localName}>`);
      if (/javascript:/i.test(a.value)) warnings.push(`javascript: URL on <${el.localName}>`);
    }
    if (el.localName === 'script') warnings.push('Contains <script> (removed when displayed as an image, but unsafe if inlined)');
    if (el.localName === 'foreignObject') warnings.push('Contains <foreignObject> (poor compatibility)');
  }
  const dup = ids.filter((v, i) => ids.indexOf(v) !== i);
  if (dup.length) warnings.push(`Duplicate ids: ${[...new Set(dup)].join(', ')}`);
  if (!svg.getAttribute('xmlns')) warnings.push('Missing xmlns attribute');
  if (!svg.getAttribute('viewBox')) warnings.push('No viewBox (will not scale responsively)');
  return {
    width: svg.getAttribute('width') ?? '-',
    height: svg.getAttribute('height') ?? '-',
    viewBox: svg.getAttribute('viewBox') ?? '-',
    total: svg.querySelectorAll('*').length,
    counts,
    colors: [...colors],
    ids,
    warnings,
    bytes: new Blob([src]).size,
  };
}

export default function SvgTool({ mode = 'viewer' }: { mode?: SvgMode }) {
  const [src, setSrc] = useState(SAMPLE);
  const [bgc, setBgc] = useState<'checker' | 'white' | 'dark'>('checker');
  const [precision, setPrecision] = useState(2);
  const [opts, setOpts] = useState({ comments: true, metadata: true, editor: true });
  const [err, setErr] = useState<string | null>(null);
  const [name, setName] = useState('image.svg');

  useStagedFiles(async (f) => { if (f[0]) { setSrc(await readFileAsText(f[0])); setName(f[0].name); } });

  const optimized = useMemo(() => {
    if (mode !== 'optimizer') return { text: '', error: null as string | null };
    try { return { text: optimizeSvg(src, precision, opts), error: null }; } catch (e) { return { text: '', error: (e as Error).message }; }
  }, [mode, src, precision, opts]);
  const info = useMemo(() => (mode === 'inspector' ? inspectSvg(src) : null), [mode, src]);
  const shown = mode === 'optimizer' ? optimized.text : src;

  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    if (!shown.trim()) { setUrl(null); return; }
    const u = URL.createObjectURL(new Blob([shown], { type: 'image/svg+xml' }));
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [shown]);

  const load = async (files: File[]) => {
    try { setSrc(await readFileAsText(files[0])); setName(files[0].name); setErr(null); } catch { setErr('Could not read that file.'); }
  };
  const parsed = useMemo(() => parseSvg(src), [src]);
  const parseErr = 'error' in parsed ? parsed.error : null;
  const origBytes = new Blob([src]).size;
  const optBytes = new Blob([optimized.text]).size;
  const bg = bgc === 'white' ? '#fff' : bgc === 'dark' ? '#18181b' : 'repeating-conic-gradient(#d4d4d8 0% 25%, #fff 0% 50%) 50% / 16px 16px';

  return (
    <div className="space-y-4">
      <FileDropzone onFiles={load} accept=".svg,image/svg+xml" acceptedExtensions={['.svg']} compact label="Drop an SVG file or paste code below" />
      <ErrorMsg msg={err ?? (mode === 'optimizer' ? optimized.error : parseErr)} />
      <div className="grid gap-4 lg:grid-cols-2">
        <div className={`${cardCls} space-y-2`}>
          <textarea aria-label="SVG source" className={`${inputCls} h-72 font-mono text-xs`} value={src} onChange={(e) => setSrc(e.target.value)} spellCheck={false} />
          {mode === 'optimizer' && (
            <div className="flex flex-wrap items-center gap-4 text-sm">
              <label className="flex items-center gap-1"><input type="checkbox" checked={opts.comments} onChange={(e) => setOpts({ ...opts, comments: e.target.checked })} />Remove comments</label>
              <label className="flex items-center gap-1"><input type="checkbox" checked={opts.metadata} onChange={(e) => setOpts({ ...opts, metadata: e.target.checked })} />Remove metadata</label>
              <label className="flex items-center gap-1"><input type="checkbox" checked={opts.editor} onChange={(e) => setOpts({ ...opts, editor: e.target.checked })} />Remove editor data</label>
              <div className="w-32"><NumField label="Decimals" value={precision} onChange={(n) => setPrecision(Number.isFinite(n) ? Math.max(0, Math.min(8, Math.round(n))) : 2)} /></div>
            </div>
          )}
        </div>
        <div className={`${cardCls} space-y-2`}>
          <div className="flex gap-2">
            {(['checker', 'white', 'dark'] as const).map((b) => (
              <button key={b} type="button" className={bgc === b ? btnCls : btn2Cls} onClick={() => setBgc(b)}>{b}</button>
            ))}
          </div>
          <div className="flex h-72 items-center justify-center overflow-auto rounded-lg border border-zinc-200 p-2 dark:border-zinc-700" style={{ background: bg }}>
            {url && !(mode === 'optimizer' ? optimized.error : parseErr) ? <img src={url} alt="SVG preview" data-testid="svg-preview" className="max-h-full max-w-full" /> : <span className="text-sm text-zinc-500">Nothing to preview</span>}
          </div>
        </div>
      </div>
      {mode === 'optimizer' && (
        <div className={`${cardCls} space-y-2`}>
          <div className="grid grid-cols-3 gap-3">
            <Stat label="Original" value={formatBytes(origBytes)} />
            <Stat label="Optimized" value={formatBytes(optBytes)} />
            <Stat label="Saved" value={origBytes ? `${(((origBytes - optBytes) / origBytes) * 100).toFixed(1)}%` : '0%'} />
          </div>
          <pre data-testid="code-out" className="max-h-48 overflow-auto whitespace-pre-wrap break-all rounded-lg bg-zinc-100 p-3 font-mono text-xs dark:bg-zinc-950">{optimized.text}</pre>
          <div className="flex gap-2">
            <CopyBtn text={optimized.text} />
            <button type="button" className={btnCls} disabled={!optimized.text} onClick={() => downloadText(optimized.text, name.replace(/\.svg$/i, '') + '.min.svg', 'image/svg+xml')}>Download SVG</button>
          </div>
        </div>
      )}
      {mode === 'inspector' && info && ('error' in info ? null : (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Stat label="Width" value={info.width} /><Stat label="Height" value={info.height} /><Stat label="viewBox" value={info.viewBox} /><Stat label="File size" value={formatBytes(info.bytes)} />
            <Stat label="Elements" value={info.total} /><Stat label="Colors" value={info.colors.length} /><Stat label="IDs" value={info.ids.length} />
          </div>
          <div className={cardCls}>
            <div className="mb-1 text-sm font-medium">Element counts</div>
            <div className="flex flex-wrap gap-2 text-xs">{Object.entries(info.counts).map(([k, v]) => <span key={k} className="rounded bg-zinc-100 px-2 py-1 dark:bg-zinc-800">{k}: {v}</span>)}</div>
            <div className="mb-1 mt-3 text-sm font-medium">Colors</div>
            <div className="flex flex-wrap gap-2 text-xs">{info.colors.map((c) => <span key={c} className="flex items-center gap-1 rounded bg-zinc-100 px-2 py-1 dark:bg-zinc-800"><i className="inline-block h-3 w-3 rounded border" style={{ background: c }} />{c}</span>)}{info.colors.length === 0 && <span className="text-zinc-500">None declared as attributes</span>}</div>
            <div className="mb-1 mt-3 text-sm font-medium">Warnings</div>
            <ul className="list-disc pl-5 text-xs" data-testid="svg-warnings">{info.warnings.length ? info.warnings.map((w) => <li key={w}>{w}</li>) : <li>None</li>}</ul>
          </div>
        </div>
      ))}
    </div>
  );
}
