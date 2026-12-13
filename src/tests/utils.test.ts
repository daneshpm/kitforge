import { describe, expect, it } from 'vitest';
import { detectFileKind, formatBytes, getFileExtension, replaceExtension, validateFiles } from '../utils/fileUtils';
import { parsePageRange } from '../utils/pdfUtils';
import { friendlyPdfError } from '../tools/pdf/pdfErrors';

const file = (name: string, type = '', size = 3) => new File([new Uint8Array(size)], name, { type });

describe('formatBytes', () => {
  it('formats across units', () => {
    expect(formatBytes(0)).toBe('0 B');
    expect(formatBytes(1)).toBe('1 B');
    expect(formatBytes(1023)).toBe('1023 B');
    expect(formatBytes(1024)).toBe('1 KB');
    expect(formatBytes(1536)).toBe('1.5 KB');
    expect(formatBytes(1048576)).toBe('1 MB');
    expect(formatBytes(5 * 1024 ** 3)).toBe('5 GB');
  });
  it('respects decimals', () => {
    expect(formatBytes(1234567, 2)).toBe('1.18 MB');
    expect(formatBytes(1234567, 0)).toBe('1 MB');
    expect(formatBytes(1234567, -3)).toBe('1 MB');
  });
});

describe('getFileExtension / replaceExtension', () => {
  it('extracts lower-cased extensions', () => {
    expect(getFileExtension('a.PNG')).toBe('.png');
    expect(getFileExtension('archive.tar.gz')).toBe('.gz');
    expect(getFileExtension('README')).toBe('');
  });
  it('replaces or appends extensions', () => {
    expect(replaceExtension('photo.png', 'jpg')).toBe('photo.jpg');
    expect(replaceExtension('photo.png', '.webp')).toBe('photo.webp');
    expect(replaceExtension('a.b.c.txt', 'md')).toBe('a.b.c.md');
    expect(replaceExtension('noext', 'pdf')).toBe('noext.pdf');
    expect(replaceExtension('.hidden', 'txt')).toBe('.hidden.txt');
  });
});

describe('detectFileKind', () => {
  it.each([
    ['a.png', 'image/png', 'image'],
    ['a.JPG', '', 'image'],
    ['a.svg', 'image/svg+xml', 'svg'],
    ['a.svg', '', 'svg'],
    ['a.pdf', '', 'pdf'],
    ['x', 'application/pdf', 'pdf'],
    ['a.csv', '', 'csv'],
    ['a.tsv', '', 'csv'],
    ['a.json', '', 'json'],
    ['a.zip', '', 'zip'],
    ['a.mp3', '', 'audio'],
    ['a.mp4', '', 'video'],
    ['a.md', '', 'text'],
    ['a.xyz', '', 'other'],
  ])('%s (%s) -> %s', (name, type, kind) => {
    expect(detectFileKind(file(name, type)).kind).toBe(kind);
  });
});

describe('validateFiles', () => {
  it('accepts by extension or mime and rejects others', () => {
    const res = validateFiles([file('a.pdf'), file('b.txt'), file('c', 'application/pdf')], {
      acceptedExtensions: ['.pdf'],
      acceptedMimeTypes: ['application/pdf'],
    });
    expect(res.valid.map((f) => f.name)).toEqual(['a.pdf', 'c']);
    expect(res.errors).toHaveLength(1);
    expect(res.errors[0]).toContain('b.txt');
  });
  it('supports wildcard mime types', () => {
    const res = validateFiles([file('x.bin', 'image/webp')], { acceptedMimeTypes: ['image/*'] });
    expect(res.valid).toHaveLength(1);
  });
  it('enforces size and count limits', () => {
    const big = file('big.pdf', '', 2 * 1024 * 1024);
    const res = validateFiles([big], { maxSizeMB: 1 });
    expect(res.valid).toHaveLength(0);
    expect(res.errors[0]).toMatch(/exceeds the 1 MB limit/);
    const many = validateFiles([file('1.a'), file('2.a'), file('3.a')], { maxFiles: 2 });
    expect(many.valid).toHaveLength(2);
    expect(many.errors[0]).toMatch(/Maximum 2 files/);
  });
  it('accepts everything with no filters', () => {
    expect(validateFiles([file('anything.xyz')]).valid).toHaveLength(1);
  });
});

describe('parsePageRange', () => {
  it('parses lists and ranges', () => {
    expect(parsePageRange('1-3, 5, 10', 6)).toEqual([1, 2, 3, 5]);
    expect(parsePageRange('2', 5)).toEqual([2]);
    expect(parsePageRange('3,1,3,2', 5)).toEqual([1, 2, 3]);
  });
  it('supports open-ended ranges', () => {
    expect(parsePageRange('3-', 6)).toEqual([3, 4, 5, 6]);
    expect(parsePageRange('1-', 3)).toEqual([1, 2, 3]);
    expect(parsePageRange('-2', 6)).toEqual([1, 2]);
  });
  it('treats reversed ranges as ascending', () => {
    expect(parsePageRange('5-2', 6)).toEqual([2, 3, 4, 5]);
    expect(parsePageRange('9-4', 6)).toEqual([4, 5, 6]);
  });
  it('clamps and ignores garbage', () => {
    expect(parsePageRange('0-3', 5)).toEqual([1, 2, 3]);
    expect(parsePageRange('4-99', 5)).toEqual([4, 5]);
    expect(parsePageRange('abc, x-y, 0, 99', 5)).toEqual([]);
    expect(parsePageRange('', 5)).toEqual([]);
    expect(parsePageRange('1-2,,  4 ', 5)).toEqual([1, 2, 4]);
    expect(parsePageRange('7-', 5)).toEqual([]);
  });
});

describe('friendlyPdfError', () => {
  it('explains password-protected files', () => {
    const msg = friendlyPdfError({ name: 'PasswordException', message: 'No password given' }, 'a.pdf');
    expect(msg).toContain('"a.pdf"');
    expect(msg).toMatch(/password-protected/);
    expect(msg).toMatch(/Unlock it first/);
    expect(friendlyPdfError(new Error('Input document to `PDFDocument.load` is encrypted'))).toMatch(/password-protected/);
  });
  it('handles cancelled password entry, invalid files, and fallbacks', () => {
    expect(friendlyPdfError({ name: 'PasswordCancelled' }, 'a.pdf')).toMatch(/needs its password/);
    expect(friendlyPdfError({ name: 'InvalidPDFException' }, 'b.pdf')).toMatch(/not a valid PDF/);
    expect(friendlyPdfError(null, undefined, 'fallback')).toBe('fallback');
    expect(friendlyPdfError(new Error('boom'))).toBe('boom');
  });
});
