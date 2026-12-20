import { GROUP1 } from './howto/group1';
import { GROUP2 } from './howto/group2';
import { GROUP3 } from './howto/group3';
import { GROUP4 } from './howto/group4';
import { GROUP5 } from './howto/group5';
import { GROUP6 } from './howto/group6';

export interface HowTo {
  steps: string[];
  faq: { q: string; a: string }[];
}

const PRIVACY_Q = (what: string) => ({
  q: `Is my ${what} uploaded anywhere?`,
  a: `No. Everything happens inside your browser on your own device. Your ${what} is never sent to a server, which also means it keeps working with a slow or offline connection once the page has loaded.`,
});

const CORE: Record<string, HowTo> = {
  'image-compressor': {
    steps: [
      'Drop one or more PNG, JPEG or WebP images onto the tool, or click to browse.',
      'Adjust the quality slider and, if you like, the maximum width or height.',
      'Compare the before and after sizes shown for each image.',
      'Download single files, or export the whole batch as a ZIP.',
    ],
    faq: [
      { q: 'How much smaller will my images get?', a: 'It depends on the image and quality setting. Photos often shrink by 50–80% at a quality of 70–80 with little visible difference; screenshots and flat graphics vary more.' },
      { q: 'Does compression reduce quality?', a: 'Lossy compression removes some detail to save space. Start near 80 and lower it only until you notice a change.' },
      PRIVACY_Q('images'),
    ],
  },
  'image-converter': {
    steps: ['Add your image(s).', 'Choose the output format (for example PNG, JPEG or WebP).', 'Convert, then download the result.'],
    faq: [
      { q: 'Which format should I choose?', a: 'WebP gives the smallest files for the web, JPEG suits photos everywhere, and PNG keeps sharp edges and transparency.' },
      { q: 'Will transparency be kept?', a: 'PNG and WebP keep transparency. JPEG does not support it, so transparent areas become a solid background.' },
      PRIVACY_Q('images'),
    ],
  },
  'image-resizer': {
    steps: ['Add an image.', 'Enter the new width and height, or a percentage. Keep the aspect-ratio lock on to avoid stretching.', 'Resize and download.'],
    faq: [
      { q: 'How do I avoid a stretched image?', a: 'Keep the aspect-ratio lock enabled and change only one dimension; the other follows automatically.' },
      { q: 'Can I make an image larger?', a: 'Yes, but enlarging cannot add detail, so large increases look soft.' },
      PRIVACY_Q('images'),
    ],
  },
  'pdf-merge': {
    steps: ['Add two or more PDF files.', 'Drag the files into the order you want.', 'Click merge and download the combined PDF.'],
    faq: [
      { q: 'Is there a page or file limit?', a: 'There is no fixed limit; the practical limit is your device memory. Very large files may be slow on older phones.' },
      { q: 'Can I merge password-protected PDFs?', a: 'Remove the password in the original app first; locked files cannot be combined.' },
      PRIVACY_Q('PDFs'),
    ],
  },
  'pdf-split': {
    steps: ['Add a PDF.', 'Choose the pages or ranges to extract, for example 1-3, 7.', 'Split and download the new file(s).'],
    faq: [
      { q: 'How do I write page ranges?', a: 'Use commas and dashes: "1-3, 7, 10-12" extracts pages 1 to 3, page 7 and pages 10 to 12.' },
      PRIVACY_Q('PDF'),
    ],
  },
  'pdf-compress': {
    steps: ['Add a PDF.', 'Pick a compression level.', 'Compress and compare the new size before downloading.'],
    faq: [
      { q: 'Why did my PDF barely shrink?', a: 'PDFs that are already optimised, or that contain mostly text, have little to remove. Image-heavy scans shrink the most.' },
      PRIVACY_Q('PDF'),
    ],
  },
  'pdf-to-image': {
    steps: ['Add a PDF.', 'Choose the pages, image format and resolution.', 'Convert and download the images.'],
    faq: [
      { q: 'What resolution should I use?', a: 'Use a higher scale for print or zooming, and a lower one for quick previews and smaller files.' },
      PRIVACY_Q('PDF'),
    ],
  },
  'json-formatter': {
    steps: ['Paste your JSON into the input box.', 'Choose pretty-print, minify, or sort keys.', 'Fix any highlighted error, then copy the result.'],
    faq: [
      { q: 'Why does my JSON show an error?', a: 'Common causes are trailing commas, single quotes instead of double quotes, unquoted keys and comments. The error message points to the line and position.' },
      { q: 'What is the difference between formatting and minifying?', a: 'Formatting adds indentation so people can read it; minifying removes whitespace to make it as small as possible.' },
      PRIVACY_Q('data'),
    ],
  },
  'base64-encoder': {
    steps: ['Paste text, or add a file.', 'Choose encode or decode.', 'Copy the result.'],
    faq: [
      { q: 'Is Base64 encryption?', a: 'No. Base64 is an encoding, not encryption: anyone can decode it. Do not use it to protect secrets.' },
      { q: 'Why is the encoded text longer?', a: 'Base64 represents every 3 bytes as 4 characters, so output is about one third larger.' },
    ],
  },
  'jwt-decoder': {
    steps: ['Paste a JWT.', 'Read the decoded header and payload, including expiry and issued-at times.', 'Copy any claim you need.'],
    faq: [
      { q: 'Does this verify the signature?', a: 'Decoding only reads the contents. Verifying a signature requires the secret or public key and should be done by your server.' },
      { q: 'Is it safe to paste a real token?', a: 'Decoding happens locally and the token is not sent anywhere. Even so, treat live production tokens as secrets and avoid sharing them.' },
    ],
  },
  'regex-tester': {
    steps: ['Enter your regular expression and flags.', 'Paste test text and watch matches highlight live.', 'Refine the pattern until only the text you want is matched.'],
    faq: [
      { q: 'Which regex flavour is used?', a: 'JavaScript regular expressions, the same engine used by browsers and Node.js.' },
      { q: 'What do the flags g, i and m mean?', a: 'g finds all matches, i ignores case, and m lets ^ and $ match at each line.' },
    ],
  },
  'csv-studio': {
    steps: ['Open or drop a CSV file.', 'Filter, sort, edit cells or remove duplicate rows.', 'Export the cleaned CSV.'],
    faq: [
      { q: 'How large a CSV can I open?', a: 'It depends on your device memory. Files with hundreds of thousands of rows usually work on a modern computer.' },
      PRIVACY_Q('spreadsheet'),
    ],
  },
  'word-counter': {
    steps: ['Type or paste your text.', 'Read the live word, character, sentence and paragraph counts.', 'Check the estimated reading time.'],
    faq: [
      { q: 'How is reading time estimated?', a: 'It assumes an average adult reading speed of roughly 200–250 words per minute.' },
    ],
  },
  'markdown-editor': {
    steps: ['Write Markdown on the left.', 'See the rendered preview update live.', 'Export as .md or .html.'],
    faq: [
      { q: 'Which Markdown features work?', a: 'Headings, lists, links, images, tables, code blocks and blockquotes, following the common CommonMark/GitHub style.' },
    ],
  },
  'color-picker': {
    steps: ['Pick a colour on the canvas or type a value.', 'Switch between HEX, RGB and HSL.', 'Copy the code you need.'],
    faq: [
      { q: 'What is the difference between HEX, RGB and HSL?', a: 'They describe the same colour in different notations. HEX and RGB are most common in CSS; HSL is easier for adjusting lightness and saturation.' },
    ],
  },
  'qr-generator': {
    steps: ['Type or paste your URL or text into the box (a Wi-Fi payload such as WIFI:T:WPA;S:Name;P:Password;; also works).', 'Adjust the size, margin, error correction and colours.', 'Download the QR code as PNG or SVG.'],
    faq: [
      { q: 'Do these QR codes expire?', a: 'No. The code simply encodes your text, so it works forever and needs no account.' },
      { q: 'Which format should I download?', a: 'Use SVG for print because it scales without blurring, and PNG for web and social posts.' },
    ],
  },
  'invoice-generator': {
    steps: ['Enter your business and client details.', 'Add line items, taxes and discounts.', 'Print or save the invoice as a PDF.'],
    faq: [
      { q: 'Is my business data stored?', a: 'Only in your own browser, if at all. Nothing is sent to us.' },
      { q: 'Is the invoice legally valid?', a: 'Requirements differ by country. Check local rules for required fields such as tax numbers.' },
    ],
  },
  'password-generator': {
    steps: ['Choose the length and character types.', 'Generate a password.', 'Copy it straight into your password manager.'],
    faq: [
      { q: 'How long should a password be?', a: 'Use at least 14 characters; longer is better. Length matters more than complexity.' },
      { q: 'Is it truly random?', a: 'It uses your browser’s cryptographically secure random generator, and passwords are never transmitted.' },
    ],
  },
  'zip-archive': {
    steps: ['Add the files you want to bundle, or add a ZIP to open.', 'Create the archive or extract individual files.', 'Download the result.'],
    faq: [PRIVACY_Q('files')],
  },
  'hash-generator': {
    steps: ['Enter text or add a file.', 'Select the algorithm, such as SHA-256.', 'Copy the hash.'],
    faq: [
      { q: 'Which algorithm should I use?', a: 'Use SHA-256 or stronger for integrity checks. MD5 and SHA-1 are fine for checksums but not for security.' },
    ],
  },
  'uuid-generator': {
    steps: ['Choose how many UUIDs you need.', 'Generate them.', 'Copy the list.'],
    faq: [
      { q: 'Can two UUIDs collide?', a: 'Version 4 UUIDs are random 122-bit values, so the chance of a collision is negligible in practice.' },
    ],
  },
  'timestamp-converter': {
    steps: ['Paste a Unix timestamp or pick a date.', 'Read the converted value in UTC and your local time zone.', 'Copy the format you need.'],
    faq: [
      { q: 'Seconds or milliseconds?', a: 'Unix time is usually in seconds (10 digits). JavaScript uses milliseconds (13 digits). Check the length of your number.' },
    ],
  },
  'diff-checker': {
    steps: ['Paste the original text on one side and the changed text on the other.', 'Review additions and removals highlighted line by line.'],
    faq: [PRIVACY_Q('text')],
  },
  'unit-converter': {
    steps: ['Pick a category such as length, weight or temperature.', 'Enter a value and choose the units.', 'Read the converted result instantly.'],
    faq: [
      { q: 'How accurate are the conversions?', a: 'They use standard conversion factors and floating-point maths, which is accurate for everyday use.' },
    ],
  },
};

export const HOWTO: Record<string, HowTo> = { ...GROUP1, ...GROUP2, ...GROUP3, ...GROUP4, ...GROUP5, ...GROUP6, ...CORE };
