import { useEffect, useRef, useState } from 'react';
import { Camera, RotateCcw } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useStagedFiles } from '../../hooks/useStagedFiles';
import { downloadBlob, formatBytes } from '../../utils/fileUtils';
import { canvasToBlob } from '../../utils/imageUtils';
import { FileDropzone } from '../../components/ui/FileDropzone';

export default function VideoInspectorTool() {
  const { recordProcessedFile } = useApp();
  const [file, setFile] = useState<File | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [meta, setMeta] = useState<{ width: number; height: number; duration: number } | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const [error, setError] = useState<string | null>(null);
  const urlRef = useRef<string | null>(null);
  useEffect(
    () => () => {
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    },
    []
  );

  const handleFiles = (files: File[]) => {
    const f = files[0];
    if (!f) return;
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    const url = URL.createObjectURL(f);
    urlRef.current = url;
    setError(null);
    setMeta(null);
    setFile(f);
    setVideoUrl(url);
    recordProcessedFile(f, 'video-inspector');
  };

  useStagedFiles(handleFiles);

  const captureFrame = async () => {
    const video = videoRef.current;
    if (!video || !file) return;
    if (!video.videoWidth || !video.videoHeight) {
      setError('No decoded video frame is available yet.');
      return;
    }
    setError(null);
    try {
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d')!.drawImage(video, 0, 0);
    const blob = await canvasToBlob(canvas, 'image/png');
    downloadBlob(blob, `frame-${video.currentTime.toFixed(2)}s.png`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not capture frame.');
    }
  };

  return (
    <div className="space-y-6">
      {!file ? (
        <FileDropzone
          accept="video/*"
          acceptedMimeTypes={['video/*']}
          acceptedExtensions={['.mp4', '.webm', '.mov']}
          onFiles={handleFiles}
          label="Drop an MP4, WebM, or MOV video to inspect & capture frames"
        />
      ) : (
        <div className="space-y-4 rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/70">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-sm font-semibold">{file.name}</div>
              <div className="text-xs text-zinc-500">
                {formatBytes(file.size)}
                {meta ? ` • ${meta.width}×${meta.height} • ${meta.duration.toFixed(2)}s` : ''}
              </div>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={captureFrame}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-700"
              >
                <Camera className="h-4 w-4" />
                Capture Frame (PNG)
              </button>
              <button
                type="button"
                onClick={() => {
                  if (videoUrl) URL.revokeObjectURL(videoUrl);
                  urlRef.current = null;
                  setError(null);
                  setFile(null);
                  setVideoUrl(null);
                  setMeta(null);
                }}
                className="rounded-lg border border-zinc-200 p-2 text-zinc-500 dark:border-zinc-700"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>
          </div>

          {error && <p className="text-xs text-red-600">{error}</p>}
          {videoUrl && (
            <video
              ref={videoRef}
              src={videoUrl}
              controls
              onError={() => setError('This browser cannot decode this video (unsupported container or codec).')}
              onLoadedMetadata={(e) => {
                const v = e.currentTarget;
                setMeta({ width: v.videoWidth, height: v.videoHeight, duration: v.duration });
              }}
              className="max-h-[460px] w-full rounded-xl bg-black"
            />
          )}
        </div>
      )}
    </div>
  );
}
