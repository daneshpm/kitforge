import { useEffect, useRef, useState } from 'react';
import { Download, RotateCcw } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useStagedFiles } from '../../hooks/useStagedFiles';
import { downloadBlob, readFileAsArrayBuffer } from '../../utils/fileUtils';
import { FileDropzone } from '../../components/ui/FileDropzone';

function encodeWav(audioBuffer: AudioBuffer, startSec: number, endSec: number): Blob {
  const sr = audioBuffer.sampleRate;
  const startSample = Math.max(0, Math.floor(startSec * sr));
  const endSample = Math.min(audioBuffer.length, Math.floor(endSec * sr));
  const length = Math.max(1, endSample - startSample);
  const numChannels = audioBuffer.numberOfChannels;
  const bytesPerSample = 2;
  const dataSize = length * numChannels * bytesPerSample;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sr, true);
  view.setUint32(28, sr * numChannels * bytesPerSample, true);
  view.setUint16(32, numChannels * bytesPerSample, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, dataSize, true);

  let offset = 44;
  for (let i = 0; i < length; i++) {
    for (let ch = 0; ch < numChannels; ch++) {
      const sample = Math.max(-1, Math.min(1, audioBuffer.getChannelData(ch)[startSample + i]));
      view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
      offset += 2;
    }
  }
  return new Blob([buffer], { type: 'audio/wav' });
}

export default function AudioInspectorTool() {
  const { recordProcessedFile } = useApp();
  const [file, setFile] = useState<File | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioBuffer, setAudioBuffer] = useState<AudioBuffer | null>(null);
  const [startSec, setStartSec] = useState(0);
  const [endSec, setEndSec] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const loadAudio = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    const buf = await readFileAsArrayBuffer(f);
    const ctx = new AudioContext();
    const decoded = await ctx.decodeAudioData(buf);
    await ctx.close();

    setFile(f);
    setAudioUrl(URL.createObjectURL(f));
    setAudioBuffer(decoded);
    setStartSec(0);
    setEndSec(Number(decoded.duration.toFixed(2)));
    recordProcessedFile(f, 'audio-inspector');
  };

  useStagedFiles(loadAudio);

  useEffect(() => {
    if (!audioBuffer || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d')!;
    const data = audioBuffer.getChannelData(0);
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#4f46e5';

    const step = Math.ceil(data.length / w);
    const amp = h / 2;
    for (let i = 0; i < w; i++) {
      let min = 1.0;
      let max = -1.0;
      for (let j = 0; j < step; j++) {
        const datum = data[i * step + j] ?? 0;
        if (datum < min) min = datum;
        if (datum > max) max = datum;
      }
      ctx.fillRect(i, (1 + min) * amp, 1, Math.max(1, (max - min) * amp));
    }
  }, [audioBuffer]);

  const exportTrimmedWav = () => {
    if (!audioBuffer || !file) return;
    const wav = encodeWav(audioBuffer, startSec, endSec);
    downloadBlob(wav, `trimmed-${file.name.replace(/\.[^.]+$/, '')}.wav`);
  };

  return (
    <div className="space-y-6">
      {!file ? (
        <FileDropzone
          accept="audio/*"
          acceptedMimeTypes={['audio/*']}
          acceptedExtensions={['.mp3', '.wav', '.ogg', '.m4a', '.aac', '.flac']}
          onFiles={loadAudio}
          label="Drop an audio file to inspect waveform & trim to WAV"
        />
      ) : (
        audioBuffer && (
          <div className="space-y-5 rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/70">
            <div className="flex items-center justify-between">
              <div className="text-sm font-semibold">{file.name}</div>
              <button
                type="button"
                onClick={() => {
                  if (audioUrl) URL.revokeObjectURL(audioUrl);
                  setFile(null);
                  setAudioBuffer(null);
                }}
                className="rounded-lg border border-zinc-200 p-1.5 text-zinc-500 dark:border-zinc-700"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-3 text-xs">
              <div className="rounded-lg bg-zinc-50 p-3 dark:bg-zinc-800/60">
                <div className="text-zinc-400">Duration</div>
                <div className="font-semibold">{audioBuffer.duration.toFixed(2)}s</div>
              </div>
              <div className="rounded-lg bg-zinc-50 p-3 dark:bg-zinc-800/60">
                <div className="text-zinc-400">Sample Rate</div>
                <div className="font-semibold">{audioBuffer.sampleRate} Hz</div>
              </div>
              <div className="rounded-lg bg-zinc-50 p-3 dark:bg-zinc-800/60">
                <div className="text-zinc-400">Channels</div>
                <div className="font-semibold">{audioBuffer.numberOfChannels}</div>
              </div>
            </div>

            <canvas ref={canvasRef} width={800} height={140} className="w-full rounded-xl bg-zinc-50 dark:bg-zinc-800/50" />

            {audioUrl && <audio controls src={audioUrl} className="w-full" />}

            <div className="flex flex-wrap items-end gap-4 border-t border-zinc-200 pt-4 dark:border-zinc-800">
              <div>
                <label className="text-xs text-zinc-500">Start (sec)</label>
                <input
                  type="number"
                  min={0}
                  max={endSec}
                  step="0.1"
                  value={startSec}
                  onChange={(e) => setStartSec(Number(e.target.value))}
                  className="mt-1 block w-28 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-800"
                />
              </div>
              <div>
                <label className="text-xs text-zinc-500">End (sec)</label>
                <input
                  type="number"
                  min={startSec}
                  max={audioBuffer.duration}
                  step="0.1"
                  value={endSec}
                  onChange={(e) => setEndSec(Number(e.target.value))}
                  className="mt-1 block w-28 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-800"
                />
              </div>
              <button
                type="button"
                onClick={exportTrimmedWav}
                className="ml-auto inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-700"
              >
                <Download className="h-4 w-4" />
                Export Trimmed WAV
              </button>
            </div>
          </div>
        )
      )}
    </div>
  );
}
