import { useCallback, useState, type ReactNode } from 'react';
import type { PDFDocumentLoadingTask, PDFDocumentProxy } from 'pdfjs-dist';
import { pdfjsLib } from '../../utils/pdfUtils';
import { PdfPasswordPrompt } from './PdfPasswordPrompt';

// pdfjs PasswordResponses: 1 = needs password, 2 = incorrect password.
const INCORRECT_PASSWORD = 2;

interface Request {
  name: string;
  incorrect: boolean;
  submit: (password: string) => void;
  cancel: () => void;
}

/**
 * Opens a PDF with pdfjs and, if it is encrypted, shows a password prompt (render `prompt`
 * somewhere in the tool). Retries on a wrong password. If the user cancels, `doc` rejects with
 * an error named "PasswordCancelled".
 */
export function usePdfPassword(): {
  prompt: ReactNode;
  open: (data: Uint8Array, name: string) => { task: PDFDocumentLoadingTask; doc: Promise<PDFDocumentProxy> };
} {
  const [request, setRequest] = useState<Request | null>(null);

  const open = useCallback((data: Uint8Array, name: string) => {
    const task = pdfjsLib.getDocument({ data });
    let rejectCancel: (e: Error) => void = () => {};
    const cancelled = new Promise<never>((_, reject) => {
      rejectCancel = reject;
    });
    task.onPassword = (update: (password: string) => void, reason: number) => {
      setRequest({
        name,
        incorrect: reason === INCORRECT_PASSWORD,
        submit: (pw) => {
          setRequest(null);
          update(pw);
        },
        cancel: () => {
          setRequest(null);
          const err = new Error('Password entry cancelled');
          err.name = 'PasswordCancelled';
          rejectCancel(err);
          void task.destroy();
        },
      });
    };
    const doc = Promise.race([task.promise, cancelled]).finally(() => setRequest(null));
    doc.catch(() => {});
    return { task, doc };
  }, []);

  const prompt = request ? (
    <PdfPasswordPrompt
      key={request.incorrect ? 'retry' : 'first'}
      fileName={request.name}
      incorrect={request.incorrect}
      onSubmit={request.submit}
      onCancel={request.cancel}
    />
  ) : null;

  return { prompt, open };
}
