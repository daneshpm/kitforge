import { useState } from 'react';
import { downloadText } from '../../utils/fileUtils';
import { toPem } from '../utilkit/crypto';
import { CopyBtn, ErrorMsg, SelectField, btnCls, btn2Cls, cardCls } from '../utilkit/kit';

const ALGOS = ['RSA-2048', 'RSA-3072', 'RSA-4096', 'ECDSA P-256', 'ECDSA P-384', 'ECDSA P-521', 'Ed25519'] as const;
type Algo = (typeof ALGOS)[number];

export async function generatePair(a: Algo): Promise<{ pub: string; priv: string }> {
  let params: RsaHashedKeyGenParams | EcKeyGenParams | { name: string };
  let usages: KeyUsage[] = ['sign', 'verify'];
  if (a.startsWith('RSA')) params = { name: 'RSASSA-PKCS1-v1_5', modulusLength: Number(a.split('-')[1]), publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' };
  else if (a.startsWith('ECDSA')) params = { name: 'ECDSA', namedCurve: a.split(' ')[1] };
  else { params = { name: 'Ed25519' }; usages = ['sign', 'verify']; }
  const kp = (await crypto.subtle.generateKey(params as Algorithm, true, usages)) as CryptoKeyPair;
  const pub = await crypto.subtle.exportKey('spki', kp.publicKey);
  const priv = await crypto.subtle.exportKey('pkcs8', kp.privateKey);
  return { pub: toPem(pub, 'PUBLIC KEY'), priv: toPem(priv, 'PRIVATE KEY') };
}

export default function KeyPairTool() {
  const [algo, setAlgo] = useState<Algo>('ECDSA P-256');
  const [res, setRes] = useState<{ pub: string; priv: string } | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const run = async () => {
    setBusy(true); setErr(null); setRes(null);
    try { setRes(await generatePair(algo)); } catch (e) { setErr(algo === 'Ed25519' ? 'Ed25519 is not supported by this browser. Try an ECDSA or RSA key.' : `Key generation failed: ${(e as Error).message}`); } finally { setBusy(false); }
  };
  const base = algo.replace(/\s/g, '-').toLowerCase();
  return (
    <div className="space-y-4">
      <div className={`${cardCls} flex flex-wrap items-end gap-3`}>
        <div className="w-60"><SelectField label="Algorithm" value={algo} onChange={setAlgo} options={ALGOS as unknown as Algo[]} /></div>
        <button type="button" className={btnCls} disabled={busy} onClick={run}>{busy ? 'Generating...' : 'Generate key pair'}</button>
      </div>
      <p className="text-xs text-zinc-500">Keys are generated in your browser and never leave it. Public key is SPKI PEM, private key is PKCS#8 PEM.</p>
      <ErrorMsg msg={err} />
      {res && (['pub', 'priv'] as const).map((k) => (
        <div key={k} className={cardCls}>
          <div className="mb-2 flex items-center justify-between"><span className="text-sm font-medium">{k === 'pub' ? 'Public key' : 'Private key (keep secret)'}</span>
            <span className="flex gap-2"><CopyBtn text={res[k]} /><button type="button" className={btn2Cls} onClick={() => downloadText(res[k], `${base}-${k === 'pub' ? 'public' : 'private'}.pem`)}>Download</button></span></div>
          <pre className="max-h-48 overflow-auto rounded-lg bg-zinc-100 p-3 font-mono text-xs dark:bg-zinc-950" data-testid={`pem-${k}`}>{res[k]}</pre>
        </div>
      ))}
    </div>
  );
}
