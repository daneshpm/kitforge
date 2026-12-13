import { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import { downloadBlob, downloadText } from '../../utils/fileUtils';
import { CopyBtn, ErrorMsg, Field, btn2Cls, cardCls, inputCls } from '../utilkit/kit';

const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');
export function buildVCard(f: Record<string, string>): string {
  const lines = ['BEGIN:VCARD', 'VERSION:3.0', `N:${esc(f.last)};${esc(f.first)};;;`, `FN:${esc(`${f.first} ${f.last}`.trim())}`];
  if (f.org) lines.push(`ORG:${esc(f.org)}`);
  if (f.title) lines.push(`TITLE:${esc(f.title)}`);
  if (f.phone) lines.push(`TEL;TYPE=CELL:${esc(f.phone)}`);
  if (f.email) lines.push(`EMAIL:${esc(f.email)}`);
  if (f.url) lines.push(`URL:${esc(f.url)}`);
  if (f.addr) lines.push(`ADR;TYPE=WORK:;;${esc(f.addr)};;;;`);
  lines.push('END:VCARD');
  return lines.join('\r\n');
}

export default function ContactQrTool() {
  const [f, setF] = useState({ first: 'Jane', last: 'Doe', org: 'Acme Inc', title: 'Designer', phone: '+1 555 0100', email: 'jane@acme.example', url: 'https://acme.example', addr: '1 Main St, Springfield' });
  const [png, setPng] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const vcard = useMemo(() => buildVCard(f), [f]);
  useEffect(() => {
    let alive = true;
    QRCode.toDataURL(vcard, { width: 360, margin: 2, errorCorrectionLevel: 'M' }).then((u) => { if (alive) { setPng(u); setErr(null); } }).catch((e: Error) => { if (alive) { setPng(null); setErr(`Too much data for a QR code: ${e.message}`); } });
    return () => { alive = false; };
  }, [vcard]);
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value });
  const labels: [string, string][] = [['first', 'First name'], ['last', 'Last name'], ['org', 'Company'], ['title', 'Job title'], ['phone', 'Phone'], ['email', 'Email'], ['url', 'Website'], ['addr', 'Address']];
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className={`${cardCls} grid gap-3 sm:grid-cols-2`}>
        {labels.map(([k, l]) => <Field key={k} label={l}><input className={inputCls} value={f[k as keyof typeof f]} onChange={set(k)} /></Field>)}
      </div>
      <div className={`${cardCls} space-y-3`}>
        <ErrorMsg msg={err} />
        {png && <img src={png} alt="Contact QR code" data-testid="qr-img" className="mx-auto h-60 w-60" />}
        <div className="flex flex-wrap gap-2">
          <button type="button" className={btn2Cls} disabled={!png} onClick={async () => { if (png) { const b = atob(png.split(',')[1]); downloadBlob(new Blob([Uint8Array.from(b, (ch) => ch.charCodeAt(0))], { type: 'image/png' }), 'contact-qr.png'); }; }}>Download PNG</button>
          <button type="button" className={btn2Cls} onClick={() => downloadText(vcard, `${`${f.first}-${f.last}`.replace(/[\\/:*?"<>|\s]+/g, "-").replace(/^-+|-+$/g, "") || "contact"}.vcf`, 'text/vcard')}>Download .vcf</button>
          <CopyBtn text={vcard} label="Copy vCard" />
        </div>
        <pre className="max-h-40 overflow-auto rounded-lg bg-zinc-100 p-2 text-xs dark:bg-zinc-950" data-testid="vcard">{vcard}</pre>
      </div>
    </div>
  );
}
