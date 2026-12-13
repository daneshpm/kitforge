import { useCallback, useEffect, useRef, useState } from 'react';
import { Camera, Circle, Download, Square } from 'lucide-react';
import type { ToolDefinition } from '../../types/tool';
import { downloadBlob } from '../../utils/fileUtils';
import { decodeFile, encodeWav } from './mediaLib';

type Mode = 'voice' | 'webcam' | 'photo' | 'screen';
const btn = 'inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50';

export default function RecorderTool({ tool, mode }: { tool: ToolDefinition; mode: Mode }) {
  const [error, setError] = useState<string | null>(null);
  const [live, setLive] = useState(false);
  const [recording, setRecording] = useState(false);
  const [secs, setSecs] = useState(0);
  const [result, setResult] = useState<{ blob: Blob; url: string } | null>(null);
  const [shots, setShots] = useState<{ url: string; blob: Blob }[]>([]);
  const [level, setLevel] = useState(0);
  const stream = useRef<MediaStream | null>(null);
  const rec = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);
  const video = useRef<HTMLVideoElement>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const raf = useRef(0);
  const urls = useRef<string[]>([]);
  const actx = useRef<AudioContext | null>(null);

  const stopStream = useCallback(() => {
    stream.current?.getTracks().forEach((t) => t.stop());
    stream.current = null;
    cancelAnimationFrame(raf.current);
    void actx.current?.close().catch(() => {});
    actx.current = null;
    if (video.current) video.current.srcObject = null;
    setLive(false);
    setLevel(0);
  }, []);

  useEffect(() => {
    const u = urls.current;
    return () => {
      stopStream();
      if (timer.current) clearInterval(timer.current);
      u.forEach((x) => URL.revokeObjectURL(x));
    };
  }, [stopStream]);

  const track = (b: Blob) => {
    const u = URL.createObjectURL(b);
    urls.current.push(u);
    return u;
  };

  const start = async () => {
    setError(null);
    if (mode === 'screen' && !navigator.mediaDevices?.getDisplayMedia) {
      setError('Screen capture is not supported in this browser (it needs a desktop browser with getDisplayMedia).');
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia && mode !== 'screen') {
      setError('Media capture is not available. Use a modern browser over HTTPS or localhost.');
      return;
    }
    try {
      const s =
        mode === 'screen'
          ? await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true })
          : await navigator.mediaDevices.getUserMedia(mode === 'voice' ? { audio: true } : { video: true, audio: mode === 'webcam' });
      stream.current = s;
      setLive(true);
      if (video.current) {
        video.current.srcObject = s;
        void video.current.play().catch(() => {});
      }
      if (mode === 'screen') s.getVideoTracks()[0]?.addEventListener('ended', () => stopRecording());
      if (mode === 'voice' && s.getAudioTracks().length) {
        const ctx = new AudioContext();
        actx.current = ctx;
        const an = ctx.createAnalyser();
        ctx.createMediaStreamSource(s).connect(an);
        const buf = new Uint8Array(an.fftSize);
        const tick = () => {
          an.getByteTimeDomainData(buf);
          let m = 0;
          for (const v of buf) m = Math.max(m, Math.abs(v - 128));
          setLevel(m / 128);
          raf.current = requestAnimationFrame(tick);
        };
        tick();
      }
    } catch (e) {
      const n = e instanceof DOMException ? e.name : '';
      setError(n === 'NotAllowedError' ? 'Permission was denied. Allow access in your browser and try again.' : n === 'NotFoundError' ? 'No camera or microphone was found.' : 'Could not start capture: ' + (e instanceof Error ? e.message : 'unknown error'));
    }
  };

  const startRecording = () => {
    const s = stream.current;
    if (!s) return;
    setResult(null);
    chunks.current = [];
    const mime = (mode === 'voice' ? ['audio/webm;codecs=opus', 'audio/webm'] : ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm']).find((m) => MediaRecorder.isTypeSupported(m));
    try {
      const r = new MediaRecorder(s, mime ? { mimeType: mime } : undefined);
      r.ondataavailable = (e) => e.data.size && chunks.current.push(e.data);
      r.onstop = () => {
        const b = new Blob(chunks.current, { type: r.mimeType || mime || 'video/webm' });
        setResult({ blob: b, url: track(b) });
        setRecording(false);
        if (timer.current) clearInterval(timer.current);
        stopStream();
      };
      r.start(500);
      rec.current = r;
      setRecording(true);
      setSecs(0);
      timer.current = setInterval(() => setSecs((x) => x + 1), 1000);
    } catch (e) {
      setError('Recording failed: ' + (e instanceof Error ? e.message : 'unsupported'));
    }
  };

  function stopRecording() {
    if (rec.current && rec.current.state !== 'inactive') rec.current.stop();
  }

  const snap = () => {
    const v = video.current;
    if (!v || !v.videoWidth) return;
    const c = document.createElement('canvas');
    c.width = v.videoWidth;
    c.height = v.videoHeight;
    c.getContext('2d')!.drawImage(v, 0, 0);
    c.toBlob((b) => b && setShots((x) => [...x, { blob: b, url: track(b) }]), 'image/png');
  };

  const toWav = async () => {
    if (!result) return;
    try {
      downloadBlob(encodeWav(await decodeFile(result.blob)), 'voice-recording.wav');
    } catch {
      setError('Could not convert this recording to WAV.');
    }
  };

  const isAudio = mode === 'voice';
  const t = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
  return (
    <div className="space-y-4">
      <p className="text-xs text-gray-500">Everything stays in your browser. {mode === 'screen' ? 'Your browser will ask which screen or window to share.' : 'Your browser will ask for permission.'}</p>
      {!isAudio && <video ref={video} muted playsInline className={`w-full max-h-96 rounded-lg bg-black ${live ? '' : 'hidden'}`} />}
      {isAudio && live && (
        <div className="h-3 rounded bg-gray-200 dark:bg-gray-800 overflow-hidden"><div className="h-full bg-green-500" style={{ width: `${Math.min(100, level * 100)}%` }} /></div>
      )}
      {error && <div className="rounded-lg bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 text-sm p-3">{error}</div>}
      <div className="flex flex-wrap items-center gap-2">
        {!live && !recording && <button className={btn} onClick={start}>{mode === 'photo' ? 'Start camera' : mode === 'screen' ? 'Choose screen' : mode === 'voice' ? 'Enable microphone' : 'Enable camera'}</button>}
        {live && mode === 'photo' && (<><button className={btn} onClick={snap}><Camera size={16} /> Take photo</button><button className={btn} onClick={stopStream}>Stop camera</button></>)}
        {live && mode !== 'photo' && !recording && <button className={btn} onClick={startRecording}><Circle size={16} /> Start recording</button>}
        {recording && <button className={btn} onClick={stopRecording}><Square size={16} /> Stop ({t})</button>}
      </div>
      {result && (
        <div className="space-y-2 rounded-lg border border-gray-200 dark:border-gray-800 p-3">
          {isAudio ? <audio controls src={result.url} className="w-full" /> : <video controls src={result.url} className="w-full max-h-96 rounded bg-black" />}
          <div className="text-xs text-gray-500">{(result.blob.size / 1024).toFixed(0)} KB · {result.blob.type}</div>
          <div className="flex gap-2">
            <button className={btn} onClick={() => downloadBlob(result.blob, `${tool.id}.webm`)}><Download size={16} /> Download WebM</button>
            {isAudio && <button className={btn} onClick={toWav}><Download size={16} /> Download WAV</button>}
          </div>
        </div>
      )}
      {shots.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {shots.map((s, i) => (
            <div key={i} className="space-y-1">
              <img src={s.url} alt={`Photo ${i + 1}`} className="rounded-lg w-full" />
              <button className="text-xs text-indigo-600" onClick={() => downloadBlob(s.blob, `webcam-photo-${i + 1}.png`)}>Download PNG</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
