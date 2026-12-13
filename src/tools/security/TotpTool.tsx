import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { base32Decode, base32Encode, totp, type TotpAlgo } from '../utilkit/crypto';
import { CopyBtn, ErrorMsg, Field, NumField, SelectField, btn2Cls, cardCls, inputCls } from '../utilkit/kit';

export default function TotpTool() {
  const [secret, setSecret] = useState('JBSWY3DPEHPK3PXP');
  const [digits, setDigits] = useState(6);
  const [period, setPeriod] = useState(30);
  const [algo, setAlgo] = useState<TotpAlgo>('SHA-1');
  const [issuer, setIssuer] = useState('KitForge');
  const [account, setAccount] = useState('user@example.com');
  const [now, setNow] = useState(() => Math.floor(Date.now() / 1000));
  const [code, setCode] = useState('');
  const [err, setErr] = useState<string | null>(null);
  const [qr, setQr] = useState<string | null>(null);

  useEffect(() => { const id = setInterval(() => setNow(Math.floor(Date.now() / 1000)), 500); return () => clearInterval(id); }, []);
  const P = Math.max(1, Math.floor(period) || 30), D = Math.min(10, Math.max(4, Math.floor(digits) || 6));
  const step = Math.floor(now / P);
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const c = await totp(base32Decode(secret), step * P, D, P, algo);
        if (alive) { setCode(c); setErr(null); }
      } catch (e) { if (alive) { setCode(''); setErr((e as Error).message); } }
    })();
    return () => { alive = false; };
  }, [secret, step, P, D, algo]);

  const uri = `otpauth://totp/${encodeURIComponent(issuer)}:${encodeURIComponent(account)}?secret=${secret.replace(/\s/g, '')}&issuer=${encodeURIComponent(issuer)}&algorithm=${algo.replace('-', '')}&digits=${D}&period=${P}`;
  useEffect(() => {
    if (err) { setQr(null); return; }
    let alive = true;
    QRCode.toDataURL(uri, { width: 220, margin: 1 }).then((u) => alive && setQr(u)).catch(() => alive && setQr(null));
    return () => { alive = false; };
  }, [uri, err]);

  const remaining = P - (now % P);
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className={`${cardCls} space-y-3`}>
        <Field label="Secret (Base32)"><input className={`${inputCls} font-mono`} value={secret} onChange={(e) => setSecret(e.target.value)} data-testid="totp-secret" /></Field>
        <button type="button" className={btn2Cls} onClick={() => setSecret(base32Encode(crypto.getRandomValues(new Uint8Array(20))))}>Generate random secret</button>
        <div className="grid grid-cols-3 gap-3">
          <NumField label="Digits" value={digits} onChange={setDigits} min={4} max={10} />
          <NumField label="Period (s)" value={period} onChange={setPeriod} min={1} />
          <SelectField label="Algorithm" value={algo} onChange={setAlgo} options={['SHA-1', 'SHA-256', 'SHA-512'] as TotpAlgo[]} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Issuer"><input className={inputCls} value={issuer} onChange={(e) => setIssuer(e.target.value)} /></Field>
          <Field label="Account"><input className={inputCls} value={account} onChange={(e) => setAccount(e.target.value)} /></Field>
        </div>
      </div>
      <div className={`${cardCls} space-y-3 text-center`}>
        <ErrorMsg msg={err} />
        {code && <><div className="font-mono text-5xl font-bold tracking-widest" data-testid="totp-code">{code}</div>
          <div className="h-2 overflow-hidden rounded bg-zinc-200 dark:bg-zinc-800"><div className="h-full bg-indigo-500" style={{ width: `${(remaining / P) * 100}%` }} /></div>
          <div className="text-sm text-zinc-500">Refreshes in {remaining}s</div>
          <CopyBtn text={code} label="Copy code" /></>}
        {qr && <img src={qr} alt="otpauth QR" className="mx-auto h-44 w-44" />}
        {!err && <div className="flex justify-center"><CopyBtn text={uri} label="Copy otpauth URI" /></div>}
      </div>
    </div>
  );
}
