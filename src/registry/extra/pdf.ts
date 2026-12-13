import { lazy } from 'react';
import type { ToolDefinition } from '../../types/tool';

const PdfOpTool = lazy(() => import('../../tools/pdf/PdfOpTool'));

type Row = [id: string, name: string, description: string, iconName: string, tags: string[], files?: boolean];

const rows: Row[] = [
  ['pdf-extract-pages', 'Extract PDF Pages', 'Pull selected pages or ranges out of a PDF into a new file.', 'FileOutput', ['extract', 'pages', 'select'], true],
  ['pdf-delete-pages', 'Delete PDF Pages', 'Remove pages by number or range and keep the rest.', 'Trash', ['delete', 'remove', 'pages'], true],
  ['pdf-reorder-pages', 'Reorder PDF Pages', 'Set a new page order by typing page numbers (repeats allowed).', 'Columns', ['reorder', 'rearrange', 'order', 'pages'], true],
  ['pdf-rotate-pages', 'Rotate PDF Pages', 'Rotate all or selected pages by 90, 180 or 270 degrees.', 'RotateCw', ['rotate', 'pages', 'orientation'], true],
  ['pdf-duplicate-pages', 'Duplicate PDF Pages', 'Repeat chosen pages one or more times in place.', 'CopyCheck', ['duplicate', 'copy', 'repeat', 'pages'], true],
  ['pdf-reverse-pages', 'Reverse PDF Pages', 'Flip the page order of a PDF, last page first.', 'ArrowLeftRight', ['reverse', 'flip', 'order'], true],
  ['pdf-odd-even-pages', 'Extract Odd or Even Pages', 'Keep only the odd or only the even pages of a PDF.', 'Split', ['odd', 'even', 'pages', 'duplex'], true],
  ['pdf-page-numbers', 'Add Page Numbers to PDF', 'Stamp page numbers with custom format, position and start number.', 'Hash', ['page numbers', 'number', 'stamp', 'footer'], true],
  ['pdf-header-footer', 'PDF Header & Footer', 'Add left/center/right header and footer text with page tokens.', 'AlignLeft', ['header', 'footer', 'stamp', 'text'], true],
  ['pdf-add-date', 'Add Date to PDF', 'Stamp today’s (or a chosen) date on every page or the first page.', 'Calendar', ['date', 'stamp', 'today'], true],
  ['pdf-bates-numbering', 'Bates Numbering', 'Stamp sequential Bates labels with prefix, digits and suffix on each page.', 'Stamp', ['bates', 'legal', 'numbering', 'discovery'], true],
  ['pdf-metadata-editor', 'PDF Metadata Editor', 'View and edit title, author, subject, keywords and creator.', 'FileKey', ['metadata', 'properties', 'author', 'title'], true],
  ['pdf-remove-metadata', 'Remove PDF Metadata', 'Strip document info and XMP metadata before sharing a PDF.', 'EyeOff', ['metadata', 'privacy', 'strip', 'clean'], true],
  ['pdf-page-counter', 'PDF Page Counter', 'Count the pages of a PDF instantly.', 'Calculator', ['count', 'pages', 'how many'], true],
  ['pdf-page-info', 'PDF Page Size & Orientation', 'List each page’s size in pt/in/mm, orientation and standard paper size.', 'Ruler', ['size', 'dimensions', 'orientation', 'a4', 'letter'], true],
  ['text-to-pdf', 'Text to PDF', 'Turn plain text into a paged PDF with font, size and margins.', 'Type', ['text', 'txt', 'convert', 'create']],
  ['markdown-to-pdf', 'Markdown to PDF', 'Render Markdown (headings, lists, quotes, code, tables) into a PDF.', 'FileCode', ['markdown', 'md', 'convert', 'create']],
  ['html-to-pdf', 'HTML to PDF', 'Print pasted HTML to PDF with the browser’s Save as PDF.', 'Code', ['html', 'print', 'convert', 'webpage']],
  ['pdf-crop', 'Crop PDF', 'Trim margins off PDF pages by millimetres on each side.', 'Crop', ['crop', 'trim', 'margins'], true],
  ['pdf-resize-pages', 'Resize PDF Pages', 'Scale every page to A4, Letter, A3, A5, Legal or Tabloid.', 'Maximize', ['resize', 'scale', 'page size', 'a4'], true],
  ['pdf-add-margins', 'Add Margins to PDF', 'Add white space around pages, or shrink content to fit margins.', 'Minimize', ['margins', 'padding', 'whitespace'], true],
  ['pdf-nup', 'N-up PDF (Multiple Pages per Sheet)', 'Put 2, 4, 6 or 9 pages on each sheet to save paper.', 'Layers', ['n-up', 'nup', 'handout', 'sheet', 'print'], true],
  ['pdf-booklet', 'PDF Booklet Maker', 'Reorder pages into a fold-in-half booklet for double-sided printing.', 'Columns', ['booklet', 'imposition', 'print', 'fold'], true],
  ['pdf-interleave', 'Merge Front & Back Scans', 'Interleave a front-sides PDF with a back-sides PDF into one document.', 'FilePlus', ['interleave', 'scan', 'duplex', 'merge', 'front back'], true],
  ['pdf-extract-images', 'Extract Images from PDF', 'Save the embedded images of a PDF as PNG files in a ZIP.', 'ImagePlus', ['extract', 'images', 'pictures', 'zip'], true],
  ['pdf-compare', 'Compare PDFs', 'Diff the text of two PDFs line by line.', 'FileDiff', ['compare', 'diff', 'difference'], true],
  ['pdf-redact', 'Redact PDF', 'Black out text or areas and rasterize those pages so the text is truly removed.', 'EyeOff', ['redact', 'censor', 'black out', 'privacy'], true],
  ['pdf-flatten-form', 'Flatten PDF Form', 'Bake filled form fields into the page so they can no longer be edited.', 'CheckSquare', ['flatten', 'form', 'fields'], true],
  ['pdf-size-analyzer', 'PDF Size Analyzer', 'See what takes the space in a PDF: images, fonts, content.', 'Gauge', ['size', 'analyze', 'weight', 'optimize'], true],
  ['pdf-word-counter', 'PDF Word Counter', 'Count words, characters and reading time in a PDF.', 'TextQuote', ['word count', 'characters', 'reading time'], true],
  ['pdf-to-html', 'PDF to HTML', 'Convert PDF text into a simple HTML page.', 'FileCode', ['html', 'convert', 'text', 'web'], true],
  ['pdf-unlock', 'Unlock PDF (Re-render)', 'Open a password-protected PDF with its password and save an unprotected, image-based copy.', 'Lock', ['unlock', 'password', 'decrypt', 'remove password'], true],
];

const tools: ToolDefinition[] = rows.map(([id, name, description, iconName, tags, files]) => ({
  id,
  name,
  description,
  category: 'pdf',
  iconName,
  route: `/tool/${id}`,
  tags: ['pdf', ...tags],
  status: 'implemented',
  ...(files ? { acceptsFiles: true, acceptedMimeTypes: ['application/pdf'], acceptedExtensions: ['.pdf'] } : {}),
  component: PdfOpTool,
}));

export default tools;
