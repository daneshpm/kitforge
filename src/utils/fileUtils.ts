export function formatBytes(bytes: number, decimals = 1): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
}

export function getFileExtension(filename: string): string {
  const parts = filename.split('.');
  return parts.length > 1 ? `.${parts.pop()!.toLowerCase()}` : '';
}

export function detectFileKind(file: File): {
  kind: 'image' | 'pdf' | 'csv' | 'json' | 'text' | 'zip' | 'audio' | 'video' | 'svg' | 'other';
  label: string;
} {
  const ext = getFileExtension(file.name);
  const mime = file.type.toLowerCase();

  if (mime === 'image/svg+xml' || ext === '.svg') return { kind: 'svg', label: 'SVG Vector' };
  if (mime.startsWith('image/') || ['.png', '.jpg', '.jpeg', '.webp', '.gif', '.bmp', '.avif'].includes(ext)) {
    return { kind: 'image', label: 'Image' };
  }
  if (mime === 'application/pdf' || ext === '.pdf') return { kind: 'pdf', label: 'PDF Document' };
  if (mime === 'text/csv' || ext === '.csv' || ext === '.tsv') return { kind: 'csv', label: 'CSV / Tabular Data' };
  if (mime === 'application/json' || ext === '.json') return { kind: 'json', label: 'JSON Data' };
  if (mime === 'application/zip' || mime === 'application/x-zip-compressed' || ext === '.zip') {
    return { kind: 'zip', label: 'ZIP Archive' };
  }
  if (mime.startsWith('audio/') || ['.mp3', '.wav', '.ogg', '.m4a', '.flac', '.aac'].includes(ext)) {
    return { kind: 'audio', label: 'Audio' };
  }
  if (mime.startsWith('video/') || ['.mp4', '.webm', '.mov', '.mkv', '.avi'].includes(ext)) {
    return { kind: 'video', label: 'Video' };
  }
  if (
    mime.startsWith('text/') ||
    ['.txt', '.md', '.markdown', '.xml', '.yaml', '.yml', '.sql', '.html', '.css', '.js', '.ts', '.log'].includes(ext)
  ) {
    return { kind: 'text', label: 'Text / Code' };
  }
  return { kind: 'other', label: 'File' };
}

export function validateFiles(
  files: File[],
  options: {
    acceptedExtensions?: string[];
    acceptedMimeTypes?: string[];
    maxSizeMB?: number;
    maxFiles?: number;
  } = {}
): { valid: File[]; errors: string[] } {
  const { acceptedExtensions, acceptedMimeTypes, maxSizeMB = 250, maxFiles = 50 } = options;
  const valid: File[] = [];
  const errors: string[] = [];

  if (files.length > maxFiles) {
    errors.push(`Maximum ${maxFiles} files allowed at once (received ${files.length}).`);
  }

  for (const file of files.slice(0, maxFiles)) {
    if (file.size > maxSizeMB * 1024 * 1024) {
      errors.push(`"${file.name}" exceeds the ${maxSizeMB} MB limit (${formatBytes(file.size)}).`);
      continue;
    }

    const ext = getFileExtension(file.name);
    const mime = file.type.toLowerCase();

    const hasExtFilter = Boolean(acceptedExtensions?.length);
    const hasMimeFilter = Boolean(acceptedMimeTypes?.length);

    if (hasExtFilter || hasMimeFilter) {
      const extMatched = hasExtFilter && acceptedExtensions!.includes(ext);
      const mimeMatched =
        hasMimeFilter &&
        acceptedMimeTypes!.some((allowed) =>
          allowed.endsWith('/*') ? mime.startsWith(allowed.slice(0, -1)) : mime === allowed
        );
      if (!extMatched && !mimeMatched) {
        errors.push(`"${file.name}" is not a supported format.`);
        continue;
      }
    }

    valid.push(file);
  }

  return { valid, errors };
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadText(content: string, filename: string, mimeType = 'text/plain;charset=utf-8'): void {
  downloadBlob(new Blob([content], { type: mimeType }), filename);
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    document.body.removeChild(textarea);
    return ok;
  }
}

export function readFileAsText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ''));
    reader.onerror = () => reject(new Error(`Failed to read ${file.name}`));
    reader.readAsText(file);
  });
}

export function readFileAsDataURL(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ''));
    reader.onerror = () => reject(new Error(`Failed to read ${file.name}`));
    reader.readAsDataURL(file);
  });
}

export function readFileAsArrayBuffer(file: File): Promise<ArrayBuffer> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as ArrayBuffer);
    reader.onerror = () => reject(new Error(`Failed to read ${file.name}`));
    reader.readAsArrayBuffer(file);
  });
}

export function replaceExtension(filename: string, newExt: string): string {
  const cleanExt = newExt.startsWith('.') ? newExt : `.${newExt}`;
  const idx = filename.lastIndexOf('.');
  return idx > 0 ? `${filename.slice(0, idx)}${cleanExt}` : `${filename}${cleanExt}`;
}
