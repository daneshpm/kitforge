import { useCallback, useEffect, useRef, useState } from 'react';
import { AlertCircle, ClipboardPaste, Upload } from 'lucide-react';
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
  const [errors, setErrors] = useState<string[]>([]);

  const processIncoming = useCallback(
    (fileList: FileList | File[]) => {
      const incoming = Array.from(fileList);
      if (incoming.length === 0) return;

      const { valid, errors: validationErrors } = validateFiles(
        multiple ? incoming : [incoming[0]],
        { acceptedExtensions, acceptedMimeTypes, maxSizeMB }
      );
      setErrors(validationErrors);
      if (valid.length > 0) {
        onFiles(valid);
      }
    },
    [acceptedExtensions, acceptedMimeTypes, maxSizeMB, multiple, onFiles]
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
    setIsDragging(false);
    if (e.dataTransfer.files?.length) {
      processIncoming(e.dataTransfer.files);
    }
  };

  return (
    <div className="space-y-2">
      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={(e) => {
          e.preventDefault();
          setIsDragging(false);
        }}
        onDrop={handleDrop}
        className={`group relative flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed transition-colors ${
          compact ? 'px-4 py-6' : 'px-6 py-10'
        } ${
          isDragging
            ? 'border-indigo-500 bg-indigo-50/70 dark:border-indigo-400 dark:bg-indigo-950/30'
            : 'border-zinc-300 bg-zinc-50/60 hover:border-indigo-400 hover:bg-zinc-100/70 dark:border-zinc-700 dark:bg-zinc-900/40 dark:hover:border-indigo-500 dark:hover:bg-zinc-900'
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
        <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-white shadow-xs ring-1 ring-zinc-200 transition-transform group-hover:scale-105 dark:bg-zinc-800 dark:ring-zinc-700">
          <Upload className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
        </div>
        <p className="text-center text-sm font-medium text-zinc-900 dark:text-zinc-100">{label}</p>
        <p className="mt-1 text-center text-xs text-zinc-500 dark:text-zinc-400">
          {sublabel ??
            `${multiple ? 'Multiple files supported • ' : ''}Max ${formatBytes(
              maxSizeMB * 1024 * 1024
            )} • Processed locally`}
        </p>
        {enablePaste && (
          <span className="mt-2.5 inline-flex items-center gap-1 rounded-md bg-zinc-200/70 px-2 py-0.5 text-[11px] font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
            <ClipboardPaste className="h-3 w-3" />
            Tip: You can also paste (Ctrl+V)
          </span>
        )}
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
