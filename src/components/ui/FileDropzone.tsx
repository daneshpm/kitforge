import { useCallback, useEffect, useRef, useState } from 'react';
import { AlertCircle, Check, ClipboardPaste, RotateCcw, Upload } from 'lucide-react';
import { formatBytes, validateFiles } from '../../utils/fileUtils';

interface FileDropzoneProps {
  onFiles: (files: File[]) => void;
  accept?: string;
  acceptedExtensions?: string[];
  acceptedMimeTypes?: string[];
  multiple?: boolean;
  maxSizeMB?: number;
  label?: string;
  sublabel?: string;
  enablePaste?: boolean;
  compact?: boolean;
}

type Phase = 'idle' | 'reading' | 'done' | 'error';

const MIN_READ_MS = 550;
const DONE_HOLD_MS = 450;

function prefersReducedMotion(): boolean {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

/** Reads a file end to end (data is discarded) so the orb can show real progress. */
async function readWithProgress(file: File, onBytes: (n: number) => void): Promise<void> {
  if (typeof file.stream !== 'function') {
    await file.arrayBuffer();
    onBytes(file.size);
    return;
  }
  const reader = file.stream().getReader();
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    onBytes(value.byteLength);
  }
}

function ForgeOrb({
  phase,
  awake,
  progress,
  small,
}: {
  phase: Phase;
  awake: boolean;
  progress: number;
  small: boolean;
}) {
  const size = small ? 'h-[72px] w-[72px]' : 'h-[112px] w-[112px]';
  const fillClass =
    phase === 'done'
      ? 'from-emerald-400 to-emerald-600'
      : phase === 'error'
        ? 'from-rose-400 to-rose-600'
        : 'from-indigo-400 via-indigo-500 to-violet-600';
  const fillPct = phase === 'done' ? 100 : phase === 'error' ? 100 : Math.round(progress * 100);

  return (
    <div className={`relative ${size} shrink-0 ${phase === 'error' ? 'kf-shake' : ''}`}>
      {/* soft glow */}
      <div
        aria-hidden="true"
        className={`absolute -inset-4 rounded-full blur-2xl transition-all duration-500 ${
          phase === 'done'
            ? 'bg-emerald-400/40 opacity-100'
            : phase === 'error'
              ? 'bg-rose-400/30 opacity-100'
              : awake || phase === 'reading'
                ? 'kf-glow bg-indigo-500/45 opacity-100'
                : 'bg-indigo-400/20 opacity-60'
        }`}
      />
      {/* orbit ring while awake */}
      <div
        aria-hidden="true"
        className={`absolute -inset-1.5 rounded-full border border-indigo-400/50 transition-all duration-300 ${
          awake || phase === 'reading' ? 'scale-100 opacity-100' : 'scale-90 opacity-0'
        } ${awake && phase === 'idle' ? 'kf-ring' : ''}`}
      />
      {/* glass sphere */}
      <div
        className={`kf-orb relative h-full w-full overflow-hidden rounded-full border border-white/60 bg-gradient-to-b from-white/90 to-indigo-100/70 shadow-[inset_0_-10px_22px_rgba(79,70,229,0.28),inset_0_8px_16px_rgba(255,255,255,0.9),0_10px_30px_-8px_rgba(79,70,229,0.45)] dark:border-white/15 dark:from-zinc-700/70 dark:to-indigo-950/80 dark:shadow-[inset_0_-10px_22px_rgba(99,102,241,0.35),inset_0_8px_16px_rgba(255,255,255,0.12),0_10px_30px_-8px_rgba(99,102,241,0.5)] ${
          phase === 'idle' && !awake ? 'kf-float' : ''
        }`}
      >
        {/* liquid fill */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 transition-[height] duration-500 ease-out"
          style={{ height: `${fillPct}%` }}
        >
          <svg
            viewBox="0 0 200 12"
            preserveAspectRatio="none"
            className="kf-wave absolute -top-2.5 left-0 h-3 w-[200%]"
          >
            <path
              d="M0 6 Q 25 0 50 6 T 100 6 T 150 6 T 200 6 V12 H0 Z"
              className={
                phase === 'done'
                  ? 'fill-emerald-400'
                  : phase === 'error'
                    ? 'fill-rose-400'
                    : 'fill-indigo-400'
              }
            />
          </svg>
          <div className={`h-full w-full bg-gradient-to-b ${fillClass}`} />
        </div>

        {/* glass highlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-[14%] top-[8%] h-[34%] w-[46%] rounded-full bg-gradient-to-br from-white/90 to-white/0 blur-[2px]"
        />

        {/* centre icon */}
        <div className="absolute inset-0 flex items-center justify-center">
          {phase === 'done' ? (
            <Check
              strokeWidth={3}
              className={`kf-pop text-white drop-shadow ${small ? 'h-7 w-7' : 'h-11 w-11'}`}
            />
          ) : phase === 'error' ? (
            <AlertCircle className={`kf-pop text-white drop-shadow ${small ? 'h-6 w-6' : 'h-9 w-9'}`} />
          ) : phase === 'reading' ? (
            <span
              className={`font-semibold tabular-nums text-white drop-shadow ${small ? 'text-sm' : 'text-lg'}`}
            >
              {Math.round(progress * 100)}%
            </span>
          ) : (
            <Upload
              className={`text-indigo-600 transition-transform duration-300 dark:text-indigo-300 ${
                awake ? '-translate-y-1.5 scale-110' : ''
              } ${small ? 'h-6 w-6' : 'h-9 w-9'}`}
            />
          )}
        </div>
      </div>
    </div>
  );
}

export function FileDropzone({
  onFiles,
  accept,
  acceptedExtensions,
  acceptedMimeTypes,
  multiple = false,
  maxSizeMB = 250,
  label = 'Drop files here or click to browse',
  sublabel,
  enablePaste = true,
  compact = false,
}: FileDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const dragDepth = useRef(0);
  const [errors, setErrors] = useState<string[]>([]);
  const [phase, setPhase] = useState<Phase>('idle');
  const [progress, setProgress] = useState(0);
  const [intake, setIntake] = useState<File[]>([]);
  const [readError, setReadError] = useState<string | null>(null);

  const onFilesRef = useRef(onFiles);
  const pendingRef = useRef<File[]>([]);
  const busyRef = useRef(false);
  const mountedRef = useRef(true);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    onFilesRef.current = onFiles;
  }, [onFiles]);

  useEffect(() => {
    mountedRef.current = true;
    const pending = timers.current;
    return () => {
      mountedRef.current = false;
      pending.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(() => mountedRef.current && fn(), ms));
  };

  const runIntake = useCallback(async (files: File[]) => {
    pendingRef.current = files;
    if (prefersReducedMotion()) {
      onFilesRef.current(files);
      return;
    }
    busyRef.current = true;
    setReadError(null);
    setIntake(files);
    setProgress(0);
    setPhase('reading');

    const total = files.reduce((sum, f) => sum + f.size, 0) || 1;
    let loaded = 0;
    let raf = 0;
    let running = true;
    const started = performance.now();
    // Shown progress follows real bytes read, but never lags behind a short eased ramp,
    // so tiny files still animate smoothly instead of jumping from 0 to done.
    const tick = () => {
      if (!running || !mountedRef.current) return;
      const ramp = Math.min(1, (performance.now() - started) / MIN_READ_MS) * 0.92;
      setProgress(Math.min(0.97, Math.max(loaded / total, ramp)));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    try {
      for (const file of files) {
        await readWithProgress(file, (n) => {
          loaded += n;
        });
      }
    } catch {
      running = false;
      cancelAnimationFrame(raf);
      busyRef.current = false;
      if (!mountedRef.current) return;
      setReadError('Could not read this file. It may be locked, moved or corrupted.');
      setPhase('error');
      return;
    }

    // keep the animation readable even for tiny files
    const wait = Math.max(0, MIN_READ_MS - (performance.now() - started));
    later(() => {
      running = false;
      cancelAnimationFrame(raf);
      setProgress(1);
      setPhase('done');
      later(() => {
        busyRef.current = false;
        onFilesRef.current(files);
        setPhase('idle');
        setIntake([]);
        setProgress(0);
      }, DONE_HOLD_MS);
    }, wait);
  }, []);

  const processIncoming = useCallback(
    (fileList: FileList | File[]) => {
      if (busyRef.current) return;
      const incoming = Array.from(fileList);
      if (incoming.length === 0) return;

      const { valid, errors: validationErrors } = validateFiles(
        multiple ? incoming : [incoming[0]],
        { acceptedExtensions, acceptedMimeTypes, maxSizeMB }
      );
      setErrors(validationErrors);
      if (valid.length > 0) void runIntake(valid);
    },
    [acceptedExtensions, acceptedMimeTypes, maxSizeMB, multiple, runIntake]
  );

  useEffect(() => {
    if (!enablePaste) return;
    const handlePaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.files;
      if (items && items.length > 0) {
        processIncoming(items);
      }
    };
    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [enablePaste, processIncoming]);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dragDepth.current = 0;
    setIsDragging(false);
    if (e.dataTransfer.files?.length) {
      processIncoming(e.dataTransfer.files);
    }
  };

  const retry = () => {
    if (pendingRef.current.length > 0) void runIntake(pendingRef.current);
  };
  const cancelError = () => {
    setPhase('idle');
    setReadError(null);
    setIntake([]);
    pendingRef.current = [];
  };

  const awake = isDragging && phase === 'idle';
  const busy = phase !== 'idle';
  const totalBytes = intake.reduce((s, f) => s + f.size, 0);

  let title = label;
  let subtitle =
    sublabel ??
    `${multiple ? 'Multiple files supported • ' : ''}Max ${formatBytes(maxSizeMB * 1024 * 1024)} • Processed locally`;
  if (awake) {
    title = multiple ? 'Release to forge your files' : 'Release to forge your file';
    subtitle = 'Nothing is uploaded — it stays on your device';
  } else if (phase === 'reading') {
    title = intake.length === 1 ? intake[0].name : `${intake.length} files`;
    subtitle = `Reading ${formatBytes(totalBytes)} on your device…`;
  } else if (phase === 'done') {
    title = intake.length === 1 ? 'File ready' : `${intake.length} files ready`;
    subtitle = 'Processed on your device — never uploaded';
  } else if (phase === 'error') {
    title = 'Something went wrong';
    subtitle = readError ?? 'Could not read the file.';
  }

  return (
    <div className="space-y-2">
      <div
        role="button"
        tabIndex={0}
        aria-busy={busy}
        aria-label={label}
        onClick={() => {
          if (!busy) inputRef.current?.click();
        }}
        onKeyDown={(e) => {
          if ((e.key === 'Enter' || e.key === ' ') && !busy) {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragEnter={(e) => {
          e.preventDefault();
          dragDepth.current += 1;
          setIsDragging(true);
        }}
        onDragOver={(e) => {
          e.preventDefault();
          if (!isDragging) setIsDragging(true);
        }}
        onDragLeave={(e) => {
          e.preventDefault();
          dragDepth.current = Math.max(0, dragDepth.current - 1);
          if (dragDepth.current === 0) setIsDragging(false);
        }}
        onDrop={handleDrop}
        className={`group relative flex flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed text-center outline-none transition-all duration-300 focus-visible:ring-2 focus-visible:ring-indigo-500 ${
          busy ? 'cursor-progress' : 'cursor-pointer'
        } ${compact ? 'gap-3 px-4 py-6' : 'gap-4 px-6 py-10'} ${
          phase === 'done'
            ? 'border-emerald-400 bg-emerald-50/60 dark:border-emerald-500/70 dark:bg-emerald-950/20'
            : phase === 'error'
              ? 'border-rose-300 bg-rose-50/60 dark:border-rose-500/60 dark:bg-rose-950/20'
              : awake || phase === 'reading'
                ? 'border-indigo-500 bg-indigo-50/70 shadow-[0_0_0_4px_rgba(99,102,241,0.12)] dark:border-indigo-400 dark:bg-indigo-950/30'
                : 'border-zinc-300 bg-zinc-50/60 hover:border-indigo-400 hover:bg-indigo-50/40 dark:border-zinc-700 dark:bg-zinc-900/40 dark:hover:border-indigo-500 dark:hover:bg-zinc-900'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          className="hidden"
          onChange={(e) => {
            if (e.target.files?.length) {
              processIncoming(e.target.files);
              e.target.value = '';
            }
          }}
        />

        {/* background shimmer */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 bg-[radial-gradient(60%_60%_at_50%_40%,rgba(99,102,241,0.10),transparent)] transition-opacity duration-500 ${
            awake || phase === 'reading' ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
          }`}
        />

        <div className="relative">
          <ForgeOrb phase={phase} awake={awake} progress={progress} small={compact} />

          {/* files flying into the orb */}
          {phase === 'reading' &&
            intake.slice(0, 5).map((file, i) => {
              const angle = (-150 + i * 60) * (Math.PI / 180);
              const dx = Math.round(Math.cos(angle) * (compact ? 120 : 170));
              const dy = Math.round(Math.sin(angle) * (compact ? 50 : 70)) - 20;
              return (
                <div
                  key={`${file.name}-${i}`}
                  aria-hidden="true"
                  className="kf-fly pointer-events-none absolute left-1/2 top-1/2 flex max-w-[140px] items-center gap-1.5 rounded-lg bg-white px-2 py-1 text-[10px] font-medium text-zinc-700 shadow-lg ring-1 ring-zinc-200 dark:bg-zinc-800 dark:text-zinc-200 dark:ring-zinc-700"
                  style={
                    {
                      '--kf-x': `${dx}px`,
                      '--kf-y': `${dy}px`,
                      animationDelay: `${i * 90}ms`,
                    } as React.CSSProperties
                  }
                >
                  <span className="h-2 w-2 shrink-0 rounded-sm bg-indigo-500" />
                  <span className="truncate">{file.name}</span>
                </div>
              );
            })}
        </div>

        <div className="relative max-w-full" role="status" aria-live="polite">
          <p
            className={`truncate text-sm font-semibold ${
              phase === 'done'
                ? 'text-emerald-700 dark:text-emerald-300'
                : phase === 'error'
                  ? 'text-rose-700 dark:text-rose-300'
                  : 'text-zinc-900 dark:text-zinc-100'
            }`}
          >
            {title}
          </p>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">{subtitle}</p>

          {phase === 'error' && (
            <div className="mt-3 flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  retry();
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-rose-700"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Retry
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  cancelError();
                }}
                className="rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                Cancel
              </button>
            </div>
          )}

          {enablePaste && phase === 'idle' && !awake && (
            <span className="mt-2.5 inline-flex items-center gap-1 rounded-md bg-zinc-200/70 px-2 py-0.5 text-[11px] font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
              <ClipboardPaste className="h-3 w-3" />
              Tip: You can also paste (Ctrl+V)
            </span>
          )}
        </div>
      </div>

      {errors.length > 0 && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
          {errors.map((err, idx) => (
            <div key={idx} className="flex items-center gap-1.5 py-0.5">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              <span>{err}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
