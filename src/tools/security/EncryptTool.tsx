import { useState } from 'react';
import { FileDropzone } from '../../components/ui/FileDropzone';
import { useStagedFiles } from '../../hooks/useStagedFiles';
import { downloadBlob, formatBytes, readFileAsArrayBuffer } from '../../utils/fileUtils';
import { decryptBytes, decryptText, encryptBytes, encryptText } from '../utilkit/crypto';
import { CopyBtn, ErrorMsg, Field, btnCls, btn2Cls, cardCls, inputCls } from '../utilkit/kit';

export type EncryptMode = 'text' | 'file';

export default function EncryptTool({ mode = 'text' }: { mode?: EncryptMode }) {
  const [dir, setDir] = useState<'encrypt' | 'decrypt'>('encrypt');
  const [pass, setPass] = useState('');
  const [show, setShow] = useState(false);
  const [text, setText] = useState('');
  const [out, setOut] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  useStagedFiles((f) => { if (mode === 'file' && f[0]) setFile(f[0]); });

  const run = async () => {
    setErr(null); setMsg(null); setOut('');
    if (!pass) { setErr('Enter a password first.'); return; }
    setBusy(true);
    try {
      if (mode === 'text') {
        if (!text.trim()) throw new Error('Enter some text.');
        setOut(dir === 'encrypt' ? await encryptText(text, pass) : await decryptText(text, pass));
      } else {
        if (!file) throw new Error('Choose a file.');
        const data = new Uint8Array(await readFileAsArrayBuffer(file));
        if (dir === 'encrypt') {
          downloadBlob(new Blob([(await encryptBytes(data, pass)) as BlobPart]), `${file.name}.kfenc`);
          setMsg(`Encrypted ${file.name} (${formatBytes(file.size)}). Keep the password safe: it cannot be recovered.`);
        } else {
          const plain = await decryptBytes(data, pass);
          downloadBlob(new Blob([plain as BlobPart]), file.name.replace(/\.kfenc$/i, '') || 'decrypted');
          setMsg(`Decrypted ${file.name} successfully.`);
        }
      }
    } catch (e) { setErr((e as Error).message); } finally { setBusy(false); }
  };

  return (
    <div className="space-y-4">
      <div className={`${cardCls} space-y-3`}>
        <div className="flex gap-2">
          {(['encrypt', 'decrypt'] as const).map((d) => <button key={d} type="button" className={dir === d ? btnCls : btn2Cls} onClick={() => { setDir(d); setOut(''); setErr(null); setMsg(null); }}>{d === 'encrypt' ? 'Encrypt' : 'Decrypt'}</button>)}
        </div>
        {mode === 'text' ? (
          <Field label={dir === 'encrypt' ? 'Text to encrypt' : 'Encrypted text (Base64)'}><textarea className={`${inputCls} h-36 font-mono`} value={text} onChange={(e) => { setText(e.target.value); setOut(''); setErr(null); }} data-testid="enc-in" /></Field>
        ) : (
          <>
            <FileDropzone onFiles={(f) => setFile(f[0] ?? null)} label={dir === 'encrypt' ? 'Drop a file to encrypt' : 'Drop a .kfenc file to decrypt'} maxSizeMB={500} />
            {file && <div className="text-sm">{file.name} ({formatBytes(file.size)})</div>}
          </>
        )}
        <Field label="Password"><div className="flex gap-2"><input type={show ? 'text' : 'password'} className={inputCls} value={pass} onChange={(e) => setPass(e.target.value)} data-testid="enc-pass" autoComplete="off" /><button type="button" className={btn2Cls} onClick={() => setShow(!show)}>{show ? 'Hide' : 'Show'}</button></div></Field>
        <button type="button" className={btnCls} disabled={busy} onClick={run}>{busy ? 'Working...' : dir === 'encrypt' ? 'Encrypt' : 'Decrypt'}</button>
        <p className="text-xs text-zinc-500">AES-256-GCM with a PBKDF2-SHA256 key (250,000 iterations), random salt and IV. Everything runs locally.</p>
      </div>
      <ErrorMsg msg={err} />
      {msg && <div role="status" className="rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-2 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300">{msg}</div>}
      {out && <div className={cardCls}><div className="mb-2 flex justify-between"><span className="text-sm font-medium">Result</span><CopyBtn text={out} /></div><pre className="max-h-60 overflow-auto whitespace-pre-wrap break-all rounded-lg bg-zinc-100 p-3 font-mono text-xs dark:bg-zinc-950" data-testid="enc-out">{out}</pre></div>}
    </div>
  );
}
