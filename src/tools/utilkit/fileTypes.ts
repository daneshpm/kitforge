export interface Sig { name: string; mime: string; ext: string; bytes: (number | null)[]; offset?: number }
const A = (s: string) => Array.from(s, (c) => c.charCodeAt(0));
export const SIGS: Sig[] = [
  { name: 'PNG image', mime: 'image/png', ext: 'png', bytes: [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a] },
  { name: 'JPEG image', mime: 'image/jpeg', ext: 'jpg', bytes: [0xff, 0xd8, 0xff] },
  { name: 'GIF image', mime: 'image/gif', ext: 'gif', bytes: A('GIF8') },
  { name: 'WebP image', mime: 'image/webp', ext: 'webp', bytes: [...A('RIFF'), null, null, null, null, ...A('WEBP')] },
  { name: 'WAV audio', mime: 'audio/wav', ext: 'wav', bytes: [...A('RIFF'), null, null, null, null, ...A('WAVE')] },
  { name: 'AVI video', mime: 'video/x-msvideo', ext: 'avi', bytes: [...A('RIFF'), null, null, null, null, ...A('AVI ')] },
  { name: 'BMP image', mime: 'image/bmp', ext: 'bmp', bytes: A('BM') },
  { name: 'ICO icon', mime: 'image/x-icon', ext: 'ico', bytes: [0, 0, 1, 0] },
  { name: 'TIFF image', mime: 'image/tiff', ext: 'tif', bytes: [0x49, 0x49, 0x2a, 0x00] },
  { name: 'TIFF image', mime: 'image/tiff', ext: 'tif', bytes: [0x4d, 0x4d, 0x00, 0x2a] },
  { name: 'MP4 video (ISO media)', mime: 'video/mp4', ext: 'mp4', bytes: [...A('ftyp')], offset: 4 },
  { name: 'PDF document', mime: 'application/pdf', ext: 'pdf', bytes: A('%PDF-') },
  { name: 'PostScript', mime: 'application/postscript', ext: 'ps', bytes: A('%!PS') },
  { name: 'ZIP archive (also docx/xlsx/pptx/jar/apk)', mime: 'application/zip', ext: 'zip', bytes: [0x50, 0x4b, 0x03, 0x04] },
  { name: 'RAR archive', mime: 'application/vnd.rar', ext: 'rar', bytes: [...A('Rar!'), 0x1a, 0x07] },
  { name: '7-Zip archive', mime: 'application/x-7z-compressed', ext: '7z', bytes: [0x37, 0x7a, 0xbc, 0xaf, 0x27, 0x1c] },
  { name: 'GZIP archive', mime: 'application/gzip', ext: 'gz', bytes: [0x1f, 0x8b, 0x08] },
  { name: 'BZip2 archive', mime: 'application/x-bzip2', ext: 'bz2', bytes: A('BZh') },
  { name: 'XZ archive', mime: 'application/x-xz', ext: 'xz', bytes: [0xfd, ...A('7zXZ'), 0x00] },
  { name: 'TAR archive', mime: 'application/x-tar', ext: 'tar', bytes: A('ustar'), offset: 257 },
  { name: 'MP3 audio (ID3)', mime: 'audio/mpeg', ext: 'mp3', bytes: A('ID3') },
  { name: 'MP3 audio', mime: 'audio/mpeg', ext: 'mp3', bytes: [0xff, 0xfb] },
  { name: 'FLAC audio', mime: 'audio/flac', ext: 'flac', bytes: A('fLaC') },
  { name: 'OGG container', mime: 'audio/ogg', ext: 'ogg', bytes: A('OggS') },
  { name: 'MIDI audio', mime: 'audio/midi', ext: 'mid', bytes: A('MThd') },
  { name: 'Matroska / WebM', mime: 'video/webm', ext: 'webm', bytes: [0x1a, 0x45, 0xdf, 0xa3] },
  { name: 'Flash video', mime: 'video/x-flv', ext: 'flv', bytes: [...A('FLV'), 0x01] },
  { name: 'Windows executable', mime: 'application/vnd.microsoft.portable-executable', ext: 'exe', bytes: A('MZ') },
  { name: 'ELF executable', mime: 'application/x-elf', ext: 'elf', bytes: [0x7f, ...A('ELF')] },
  { name: 'Mach-O executable', mime: 'application/x-mach-binary', ext: 'macho', bytes: [0xcf, 0xfa, 0xed, 0xfe] },
  { name: 'Java class', mime: 'application/java-vm', ext: 'class', bytes: [0xca, 0xfe, 0xba, 0xbe] },
  { name: 'WebAssembly', mime: 'application/wasm', ext: 'wasm', bytes: [0x00, ...A('asm')] },
  { name: 'SQLite database', mime: 'application/vnd.sqlite3', ext: 'sqlite', bytes: A('SQLite format 3') },
  { name: 'Microsoft Office (legacy OLE)', mime: 'application/msword', ext: 'doc', bytes: [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1] },
  { name: 'RTF document', mime: 'application/rtf', ext: 'rtf', bytes: A('{\\rtf') },
  { name: 'WOFF font', mime: 'font/woff', ext: 'woff', bytes: A('wOFF') },
  { name: 'WOFF2 font', mime: 'font/woff2', ext: 'woff2', bytes: A('wOF2') },
  { name: 'TrueType font', mime: 'font/ttf', ext: 'ttf', bytes: [0, 1, 0, 0, 0] },
  { name: 'OpenType font', mime: 'font/otf', ext: 'otf', bytes: A('OTTO') },
  { name: 'Photoshop document', mime: 'image/vnd.adobe.photoshop', ext: 'psd', bytes: A('8BPS') },
  { name: 'XML document', mime: 'application/xml', ext: 'xml', bytes: A('<?xml') },
  { name: 'PEM text', mime: 'application/x-pem-file', ext: 'pem', bytes: A('-----BEGIN') },
];

export function matchSig(b: Uint8Array): Sig | null {
  for (const s of SIGS) {
    const off = s.offset ?? 0;
    if (b.length < off + s.bytes.length) continue;
    if (s.bytes.every((x, i) => x === null || b[off + i] === x)) {
      if (s.ext === 'mp4') {
        const brand = String.fromCharCode(...b.slice(8, 12));
        if (/^(avif|avis)$/.test(brand)) return { ...s, name: 'AVIF image', mime: 'image/avif', ext: 'avif' };
        if (/^(heic|heix|mif1|msf1)$/.test(brand)) return { ...s, name: 'HEIC image', mime: 'image/heic', ext: 'heic' };
        if (brand.startsWith('M4A')) return { ...s, name: 'M4A audio', mime: 'audio/mp4', ext: 'm4a' };
        if (brand === 'qt  ') return { ...s, name: 'QuickTime video', mime: 'video/quicktime', ext: 'mov' };
      }
      return s;
    }
  }
  return null;
}

export function looksLikeText(b: Uint8Array): boolean {
  const n = Math.min(b.length, 4096);
  if (n === 0) return false;
  let bad = 0;
  for (let i = 0; i < n; i++) {
    const c = b[i];
    if (c === 0 || c < 7 || (c > 13 && c < 32 && c !== 27)) bad++;
  }
  return bad / n < 0.02;
}

export function detectText(b: Uint8Array): { name: string; mime: string; ext: string } | null {
  if (!looksLikeText(b)) return null;
  const s = new TextDecoder().decode(b.slice(0, 2048)).trimStart();
  if (/^<svg[\s>]/i.test(s) || (/^<\?xml/.test(s) && /<svg[\s>]/.test(s))) return { name: 'SVG image', mime: 'image/svg+xml', ext: 'svg' };
  if (/^<!doctype html|^<html/i.test(s)) return { name: 'HTML document', mime: 'text/html', ext: 'html' };
  if (/^[{[]/.test(s)) {
    try {
      JSON.parse(new TextDecoder().decode(b));
      return { name: 'JSON', mime: 'application/json', ext: 'json' };
    } catch {
      /* not JSON */
    }
  }
  if (/^#!/.test(s)) return { name: 'Script (shebang)', mime: 'text/x-shellscript', ext: 'sh' };
  return { name: 'Plain text', mime: 'text/plain', ext: 'txt' };
}

export const MIME_TABLE: [string, string][] = [
  ['.txt', 'text/plain'], ['.html', 'text/html'], ['.htm', 'text/html'], ['.css', 'text/css'], ['.js', 'text/javascript'], ['.mjs', 'text/javascript'], ['.json', 'application/json'], ['.xml', 'application/xml'], ['.csv', 'text/csv'], ['.md', 'text/markdown'], ['.yaml', 'application/yaml'], ['.yml', 'application/yaml'], ['.ics', 'text/calendar'], ['.vcf', 'text/vcard'], ['.rtf', 'application/rtf'],
  ['.sh', 'application/x-sh'], ['.php', 'application/x-httpd-php'], ['.py', 'text/x-python'], ['.java', 'text/x-java-source'], ['.sql', 'application/sql'], ['.wasm', 'application/wasm'],
  ['.png', 'image/png'], ['.jpg', 'image/jpeg'], ['.jpeg', 'image/jpeg'], ['.gif', 'image/gif'], ['.webp', 'image/webp'], ['.avif', 'image/avif'], ['.svg', 'image/svg+xml'], ['.bmp', 'image/bmp'], ['.ico', 'image/vnd.microsoft.icon'], ['.tif', 'image/tiff'], ['.tiff', 'image/tiff'], ['.heic', 'image/heic'], ['.psd', 'image/vnd.adobe.photoshop'],
  ['.mp3', 'audio/mpeg'], ['.wav', 'audio/wav'], ['.ogg', 'audio/ogg'], ['.oga', 'audio/ogg'], ['.flac', 'audio/flac'], ['.aac', 'audio/aac'], ['.m4a', 'audio/mp4'], ['.mid', 'audio/midi'], ['.weba', 'audio/webm'], ['.opus', 'audio/opus'],
  ['.mp4', 'video/mp4'], ['.webm', 'video/webm'], ['.mov', 'video/quicktime'], ['.avi', 'video/x-msvideo'], ['.mkv', 'video/x-matroska'], ['.mpeg', 'video/mpeg'], ['.ogv', 'video/ogg'], ['.flv', 'video/x-flv'], ['.3gp', 'video/3gpp'], ['.m4v', 'video/x-m4v'],
  ['.pdf', 'application/pdf'], ['.doc', 'application/msword'], ['.docx', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'], ['.xls', 'application/vnd.ms-excel'], ['.xlsx', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'], ['.ppt', 'application/vnd.ms-powerpoint'], ['.pptx', 'application/vnd.openxmlformats-officedocument.presentationml.presentation'], ['.odt', 'application/vnd.oasis.opendocument.text'], ['.ods', 'application/vnd.oasis.opendocument.spreadsheet'], ['.odp', 'application/vnd.oasis.opendocument.presentation'], ['.epub', 'application/epub+zip'],
  ['.zip', 'application/zip'], ['.rar', 'application/vnd.rar'], ['.7z', 'application/x-7z-compressed'], ['.tar', 'application/x-tar'], ['.gz', 'application/gzip'], ['.bz2', 'application/x-bzip2'], ['.xz', 'application/x-xz'], ['.jar', 'application/java-archive'], ['.apk', 'application/vnd.android.package-archive'], ['.dmg', 'application/x-apple-diskimage'], ['.iso', 'application/x-iso9660-image'],
  ['.woff', 'font/woff'], ['.woff2', 'font/woff2'], ['.ttf', 'font/ttf'], ['.otf', 'font/otf'], ['.eot', 'application/vnd.ms-fontobject'],
  ['.exe', 'application/vnd.microsoft.portable-executable'], ['.msi', 'application/x-msdownload'], ['.bin', 'application/octet-stream'], ['.webmanifest', 'application/manifest+json'], ['.sqlite', 'application/vnd.sqlite3'], ['.pem', 'application/x-pem-file'], ['.ipynb', 'application/x-ipynb+json'], ['.gpx', 'application/gpx+xml'], ['.kml', 'application/vnd.google-earth.kml+xml'],
];
