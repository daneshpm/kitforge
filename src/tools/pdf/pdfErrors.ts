/** Turn pdf-lib / pdfjs failures into messages a person can act on. */
export function friendlyPdfError(err: unknown, name?: string, fallback = 'Could not process this PDF.'): string {
  const label = name ? `"${name}"` : 'This PDF';
  const e = err as { name?: string; message?: string } | null;
  const msg = e?.message ?? '';
  if (e?.name === 'PasswordCancelled') {
    return `${label} needs its password to be opened.`;
  }
  if (e?.name === 'PasswordException' || e?.name === 'EncryptedPDFError' || /encrypted|password/i.test(msg)) {
    return `${label} is password-protected. Unlock it first (use the Unlock PDF tool or remove the password in a PDF app), then try again.`;
  }
  if (e?.name === 'InvalidPDFException' || /No PDF header|Invalid PDF|Failed to parse|Missing PDF/i.test(msg)) {
    return `${label} is not a valid PDF or is corrupted.`;
  }
  return msg || fallback;
}

