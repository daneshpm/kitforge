import { useMemo, useState } from 'react';
import { Check, Copy, Download, Plus, Trash2 } from 'lucide-react';
import { downloadBlob, downloadText } from '../../../utils/fileUtils';
import { useCopy } from '../../developer/useCopy';
import { CanvasDownload, CanvasView, ColorInput, ErrorMsg, Field, Panel, Select, SingleImageShell, Slider, Split, btnGhost, btnPrimary, inputCls, useSingleImage } from './ui';
import type { LoadedImage } from './ui';
import { baseName, ctx2d, exportCanvas, imageToCanvas, imgSize, makeCanvas, scaleTo } from './lib';

/* ---------------- Meme generator ---------------- */
function wrap(x: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const lines: string[] = [];
  for (const para of text.split('\n')) {
    let line = '';
    for (const word of para.split(/\s+/).filter(Boolean)) {
      const t = line ? `${line} ${word}` : word;
      if (x.measureText(t).width > maxW && line) { lines.push(line); line = word; } else line = t;
    }
    lines.push(line);
  }
  return lines.filter((l, _i, a) => l || a.length === 1);
}

function MemeInner({ item }: { item: LoadedImage }) {
  const [top, setTop] = useState('WHEN THE CODE WORKS');
  const [bottom, setBottom] = useState('ON THE FIRST TRY');
  const [size, setSize] = useState(100);
  const [upper, setUpper] = useState(true);
  const [fill, setFill] = useState('#ffffff');
  const [stroke, setStroke] = useState('#000000');
  const canvas = useMemo(() => {
    const base = imageToCanvas(item.img, 3000);
    const x = ctx2d(base);
    const W = base.width;
    const H = base.height;
    const maxW = W * 0.94;
    x.textAlign = 'center';
    x.lineJoin = 'round';
    const draw = (raw: string, atTop: boolean) => {
      const text = upper ? raw.toUpperCase() : raw;
      if (!text.trim()) return;
      let fs = Math.max(10, Math.min(W, H * 1.3) * 0.11 * (size / 100));
      let lines: string[] = [];
      for (let i = 0; i < 40; i++) {
        x.font = `${fs}px Impact, "Arial Black", "Anton", sans-serif`;
        lines = wrap(x, text, maxW);
        if (lines.length <= 3 && lines.every((l) => x.measureText(l).width <= maxW) && lines.length * fs * 1.1 <= H * 0.4) break;
        fs *= 0.92;
      }
      x.lineWidth = Math.max(2, fs / 7);
      x.strokeStyle = stroke;
      x.fillStyle = fill;
      x.textBaseline = 'top';
      const total = lines.length * fs * 1.08;
      let y = atTop ? H * 0.02 : H - total - H * 0.02;
      for (const l of lines) {
        x.strokeText(l, W / 2, y);
        x.fillText(l, W / 2, y);
        y += fs * 1.08;
      }
    };
    draw(top, true);
    draw(bottom, false);
    return base;
  }, [item, top, bottom, size, upper, fill, stroke]);
  return (
    <Split
      controls={
        <>
          <Field label="Top text"><textarea rows={2} value={top} onChange={(e) => setTop(e.target.value)} className={inputCls} /></Field>
          <Field label="Bottom text"><textarea rows={2} value={bottom} onChange={(e) => setBottom(e.target.value)} className={inputCls} /></Field>
          <Slider label="Text size" value={size} min={40} max={200} onChange={setSize} unit="%" />
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={upper} onChange={(e) => setUpper(e.target.checked)} /> UPPERCASE</label>
          <ColorInput label="Text colour" value={fill} onChange={setFill} />
          <ColorInput label="Outline colour" value={stroke} onChange={setStroke} />
        </>
      }
      preview={<><CanvasView canvas={canvas} /><CanvasDownload getCanvas={() => canvas} name={`${baseName(item.file.name)}-meme`} formats={['png', 'jpg', 'webp']} /></>}
    />
  );
}
export function MemeGeneratorTool() {
  const single = useSingleImage();
  return <SingleImageShell single={single} dropLabel="Drop a meme template image">{(item) => <MemeInner key={item.url} item={item} />}</SingleImageShell>;
}

/* ---------------- Add text to image ---------------- */
interface Layer {
  id: number; text: string; x: number; y: number; size: number; color: string; font: string;
  bold: boolean; italic: boolean; stroke: number; strokeColor: string; bg: string; bgOn: boolean; rotate: number; opacity: number;
}
const FONTS = ['sans-serif', 'serif', 'monospace', 'Impact', 'Georgia', 'Arial', 'Courier New', 'Comic Sans MS', 'cursive'];
let layerSeq = 1;
const newLayer = (y = 50): Layer => ({ id: layerSeq++, text: 'Your text', x: 50, y, size: 8, color: '#ffffff', font: 'sans-serif', bold: true, italic: false, stroke: 0, strokeColor: '#000000', bg: '#000000', bgOn: false, rotate: 0, opacity: 100 });

function AddTextInner({ item }: { item: LoadedImage }) {
  const [layers, setLayers] = useState<Layer[]>(() => [newLayer()]);
  const [sel, setSel] = useState(0);
  const cur = layers[Math.min(sel, layers.length - 1)];
  const upd = (patch: Partial<Layer>) => setLayers((ls) => ls.map((l) => (l.id === cur.id ? { ...l, ...patch } : l)));
  const canvas = useMemo(() => {
    const c = imageToCanvas(item.img, 3000);
    const x = ctx2d(c);
    for (const l of layers) {
      if (!l.text) continue;
      const fs = (l.size / 100) * c.height;
      x.save();
      x.globalAlpha = l.opacity / 100;
      x.translate((l.x / 100) * c.width, (l.y / 100) * c.height);
      x.rotate((l.rotate * Math.PI) / 180);
      x.font = `${l.italic ? 'italic ' : ''}${l.bold ? 'bold ' : ''}${fs}px ${l.font.includes(' ') ? `"${l.font}"` : l.font}`;
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      const lines = l.text.split('\n');
      const lh = fs * 1.2;
      const startY = (-(lines.length - 1) * lh) / 2;
      if (l.bgOn) {
        const tw = Math.max(...lines.map((t) => x.measureText(t).width));
        x.fillStyle = l.bg;
        x.fillRect(-tw / 2 - fs * 0.3, startY - lh / 2 - fs * 0.1, tw + fs * 0.6, lines.length * lh + fs * 0.2);
      }
      lines.forEach((t, i) => {
        if (l.stroke > 0) { x.lineJoin = 'round'; x.lineWidth = fs * (l.stroke / 100); x.strokeStyle = l.strokeColor; x.strokeText(t, 0, startY + i * lh); }
        x.fillStyle = l.color;
        x.fillText(t, 0, startY + i * lh);
      });
      x.restore();
    }
    return c;
  }, [item, layers]);
  return (
    <Split
      controls={
        <>
          <div className="flex flex-wrap items-center gap-1.5">
            {layers.map((l, i) => (
              <button key={l.id} type="button" onClick={() => setSel(i)} className={`rounded-md border px-2 py-1 text-xs ${i === sel ? 'border-indigo-500 bg-indigo-50 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-300' : 'border-zinc-200 dark:border-zinc-700'}`}>Text {i + 1}</button>
            ))}
            <button type="button" className={btnGhost} onClick={() => { setLayers((ls) => [...ls, newLayer(20 + ((ls.length * 15) % 60))]); setSel(layers.length); }}><Plus className="h-3.5 w-3.5" /> Add</button>
            {layers.length > 1 && <button type="button" className={btnGhost} onClick={() => { setLayers((ls) => ls.filter((l) => l.id !== cur.id)); setSel(0); }}><Trash2 className="h-3.5 w-3.5" /></button>}
          </div>
          <Field label="Text"><textarea rows={2} value={cur.text} onChange={(e) => upd({ text: e.target.value })} className={inputCls} /></Field>
          <Select label="Font" value={cur.font} onChange={(v) => upd({ font: v })} options={FONTS.map((f) => ({ value: f, label: f }))} />
          <div className="flex gap-4 text-sm">
            <label className="flex items-center gap-1"><input type="checkbox" checked={cur.bold} onChange={(e) => upd({ bold: e.target.checked })} /> Bold</label>
            <label className="flex items-center gap-1"><input type="checkbox" checked={cur.italic} onChange={(e) => upd({ italic: e.target.checked })} /> Italic</label>
            <label className="flex items-center gap-1"><input type="checkbox" checked={cur.bgOn} onChange={(e) => upd({ bgOn: e.target.checked })} /> Box</label>
          </div>
          <Slider label="Size (% of height)" value={cur.size} min={1} max={40} step={0.5} onChange={(v) => upd({ size: v })} />
          <Slider label="Horizontal position" value={cur.x} min={0} max={100} onChange={(v) => upd({ x: v })} unit="%" />
          <Slider label="Vertical position" value={cur.y} min={0} max={100} onChange={(v) => upd({ y: v })} unit="%" />
          <Slider label="Rotation" value={cur.rotate} min={-180} max={180} onChange={(v) => upd({ rotate: v })} unit="deg" />
          <Slider label="Opacity" value={cur.opacity} min={5} max={100} onChange={(v) => upd({ opacity: v })} unit="%" />
          <ColorInput label="Text colour" value={cur.color} onChange={(v) => upd({ color: v })} />
          <Slider label="Outline" value={cur.stroke} min={0} max={30} onChange={(v) => upd({ stroke: v })} unit="%" />
          {cur.stroke > 0 && <ColorInput label="Outline colour" value={cur.strokeColor} onChange={(v) => upd({ strokeColor: v })} />}
          {cur.bgOn && <ColorInput label="Box colour" value={cur.bg} onChange={(v) => upd({ bg: v })} />}
        </>
      }
      preview={<><CanvasView canvas={canvas} /><CanvasDownload getCanvas={() => canvas} name={`${baseName(item.file.name)}-text`} /></>}
    />
  );
}
export function AddTextTool() {
  const single = useSingleImage();
  return <SingleImageShell single={single}>{(item) => <AddTextInner key={item.url} item={item} />}</SingleImageShell>;
}

/* ---------------- Placeholder generator ---------------- */
export function PlaceholderImageTool() {
  const [w, setW] = useState(800);
  const [h, setH] = useState(600);
  const [bg, setBg] = useState('#cbd5e1');
  const [fg, setFg] = useState('#475569');
  const [text, setText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const cw = Math.min(8000, Math.max(1, w));
  const ch = Math.min(8000, Math.max(1, h));
  const label = text || `${cw} x ${ch}`;
  const canvas = useMemo(() => {
    const c = makeCanvas(cw, ch);
    const x = ctx2d(c);
    x.fillStyle = bg;
    x.fillRect(0, 0, cw, ch);
    x.strokeStyle = fg;
    x.globalAlpha = 0.25;
    x.lineWidth = Math.max(1, Math.min(cw, ch) / 200);
    x.beginPath(); x.moveTo(0, 0); x.lineTo(cw, ch); x.moveTo(cw, 0); x.lineTo(0, ch); x.stroke();
    x.globalAlpha = 1;
    x.fillStyle = fg;
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    let fs = Math.min(cw, ch) * 0.16;
    x.font = `600 ${fs}px system-ui, sans-serif`;
    const tw = x.measureText(label).width;
    if (tw > cw * 0.9) { fs *= (cw * 0.9) / tw; x.font = `600 ${fs}px system-ui, sans-serif`; }
    x.fillText(label, cw / 2, ch / 2);
    return c;
  }, [cw, ch, bg, fg, label]);
  const svg = () => {
    const esc = label.replace(/&/g, '&amp;').replace(/</g, '&lt;');
    const fs = Math.min(Math.min(cw, ch) * 0.16, (cw * 0.9) / Math.max(1, label.length * 0.6));
    downloadText(`<svg xmlns="http://www.w3.org/2000/svg" width="${cw}" height="${ch}" viewBox="0 0 ${cw} ${ch}"><rect width="100%" height="100%" fill="${bg}"/><path d="M0 0L${cw} ${ch}M${cw} 0L0 ${ch}" stroke="${fg}" stroke-opacity=".25" stroke-width="${Math.max(1, Math.min(cw, ch) / 200)}"/><text x="50%" y="50%" fill="${fg}" font-family="system-ui,sans-serif" font-weight="600" font-size="${fs}" text-anchor="middle" dominant-baseline="central">${esc}</text></svg>`, `placeholder-${cw}x${ch}.svg`, 'image/svg+xml');
  };
  const presets: [number, number][] = [[150, 150], [300, 200], [640, 480], [800, 600], [1280, 720], [1920, 1080], [1200, 630], [1080, 1080]];
  return (
    <Split
      controls={
        <>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Width (px)"><input type="number" min={1} max={8000} value={w} onChange={(e) => setW(Number(e.target.value) || 1)} className={inputCls} /></Field>
            <Field label="Height (px)"><input type="number" min={1} max={8000} value={h} onChange={(e) => setH(Number(e.target.value) || 1)} className={inputCls} /></Field>
          </div>
          <div className="flex flex-wrap gap-1.5">{presets.map(([a, b]) => <button key={`${a}x${b}`} type="button" className={btnGhost} onClick={() => { setW(a); setH(b); }}>{a}x{b}</button>)}</div>
          <ColorInput label="Background" value={bg} onChange={setBg} />
          <ColorInput label="Text colour" value={fg} onChange={setFg} />
          <Field label="Custom text (default: dimensions)"><input value={text} onChange={(e) => setText(e.target.value)} className={inputCls} /></Field>
          <button type="button" className={btnGhost} onClick={svg}><Download className="h-3.5 w-3.5" /> Download SVG</button>
          <ErrorMsg error={error} />
        </>
      }
      preview={<><CanvasView canvas={canvas} checker={false} /><CanvasDownload getCanvas={() => { setError(null); return canvas; }} name={`placeholder-${cw}x${ch}`} /></>}
    />
  );
}

/* ---------------- Image to ASCII ---------------- */
const RAMPS: Record<string, string> = {
  standard: '@%#*+=-:. ',
  detailed: '$@B%8&WM#*oahkbdpqwmZO0QLCJUYXzcvunxrjft/\\|()1{}[]?-_+~<>i!lI;:,"^`\'. ',
  blocks: '█▓▒░ ',
  binary: '01 ',
  simple: '#. ',
};

function AsciiInner({ item }: { item: LoadedImage }) {
  const [cols, setCols] = useState(100);
  const [ramp, setRamp] = useState('standard');
  const [invert, setInvert] = useState(false);
  const [contrast, setContrast] = useState(100);
  const { copy, copied, failed } = useCopy();
  const ascii = useMemo(() => {
    const { w, h } = imgSize(item.img);
    const rows = Math.max(1, Math.round(cols * (h / w) * 0.5));
    const c = scaleTo(item.img, w, h, cols, rows);
    const d = ctx2d(c).getImageData(0, 0, cols, rows).data;
    const chars = RAMPS[ramp];
    const cf = contrast / 100;
    let out = '';
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const i = (y * cols + x) * 4;
        const a = d[i + 3] / 255;
        let l = (0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]) * a + 255 * (1 - a);
        l = Math.min(255, Math.max(0, (l - 128) * cf + 128));
        if (invert) l = 255 - l;
        out += chars[Math.min(chars.length - 1, Math.floor((l / 256) * chars.length))];
      }
      out += '\n';
    }
    return out;
  }, [item, cols, ramp, invert, contrast]);
  const fontPx = Math.max(3, Math.min(12, 900 / cols));
  const png = async () => {
    const lines = ascii.split('\n').slice(0, -1);
    const fs = 12;
    const c = makeCanvas(cols * fs * 0.6, lines.length * fs);
    const x = ctx2d(c);
    x.fillStyle = invert ? '#000' : '#fff';
    x.fillRect(0, 0, c.width, c.height);
    x.fillStyle = invert ? '#fff' : '#000';
    x.font = `${fs}px monospace`;
    x.textBaseline = 'top';
    lines.forEach((l, i) => x.fillText(l, 0, i * fs));
    downloadBlob(await exportCanvas(c, 'png'), `${baseName(item.file.name)}-ascii.png`);
  };
  return (
    <Split
      controls={
        <>
          <Slider label="Width (characters)" value={cols} min={20} max={250} onChange={setCols} />
          <Select label="Character set" value={ramp} onChange={setRamp} options={Object.keys(RAMPS).map((k) => ({ value: k, label: k[0].toUpperCase() + k.slice(1) }))} />
          <Slider label="Contrast" value={contrast} min={40} max={250} onChange={setContrast} unit="%" />
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={invert} onChange={(e) => setInvert(e.target.checked)} /> Invert brightness</label>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={btnPrimary} onClick={() => copy(ascii)}>{copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />} {copied ? 'Copied' : failed ? 'Copy failed' : 'Copy text'}</button>
            <button type="button" className={btnGhost} onClick={() => downloadText(ascii, `${baseName(item.file.name)}-ascii.txt`)}>Download .txt</button>
            <button type="button" className={btnGhost} onClick={png}>Download PNG</button>
          </div>
        </>
      }
      preview={
        <Panel className="overflow-auto">
          <pre data-testid="ascii-out" className="font-mono leading-none text-zinc-900 dark:text-zinc-100" style={{ fontSize: fontPx, lineHeight: 1, letterSpacing: 0 }}>{ascii}</pre>
        </Panel>
      }
    />
  );
}
export function ImageToAsciiTool() {
  const single = useSingleImage();
  return <SingleImageShell single={single}>{(item) => <AsciiInner key={item.url} item={item} />}</SingleImageShell>;
}
