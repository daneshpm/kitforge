// Search-intent titles/descriptions. These match what people actually type into Google
// ("merge pdf online free") rather than the in-app tool names.
export const TOOL_SEO: Record<string, { title: string; desc: string }> = {
  'pdf-merge': { title: 'Merge PDF Files Online Free — No Upload, No Signup', desc: 'Combine multiple PDFs into one document in seconds. Reorder files, merge instantly in your browser — your PDFs are never uploaded.' },
  'pdf-split': { title: 'Split PDF Online Free — Extract & Separate Pages', desc: 'Split a PDF into separate files or pull out page ranges. Free, private and done entirely in your browser.' },
  'pdf-compress': { title: 'Compress PDF Online Free — Reduce PDF File Size', desc: 'Make PDFs smaller for email and uploads without sending them to a server. Free PDF compressor that runs in your browser.' },
  'pdf-to-image': { title: 'PDF to JPG & PNG Converter Online Free', desc: 'Convert PDF pages to JPG or PNG images at the resolution you choose. Free, private, no upload.' },
  'image-to-pdf': { title: 'JPG to PDF Converter Online Free — Images to PDF', desc: 'Turn JPG, PNG and WebP images into a single PDF. Choose page size and margins. Free, private, no signup.' },
  'pdf-sign': { title: 'Sign PDF Online Free — Add Signature & Annotate PDF', desc: 'Draw your signature or add text and dates to any PDF, then download it. Free PDF signer that never uploads your document.' },
  'pdf-watermark': { title: 'Add Watermark to PDF Online Free', desc: 'Stamp text watermarks on every page of a PDF. Free, private and instant in your browser.' },
  'pdf-delete-pages': { title: 'Delete Pages from PDF Online Free', desc: 'Remove unwanted pages from a PDF and download the cleaned file. Free, no upload, no signup.' },
  'pdf-rotate-pages': { title: 'Rotate PDF Pages Online Free', desc: 'Rotate one page or the whole PDF by 90, 180 or 270 degrees and save it. Free and private.' },
  'pdf-reorder-pages': { title: 'Reorder PDF Pages Online — Rearrange PDF Pages Free', desc: 'Change the order of pages in a PDF and download the result. Free and runs locally in your browser.' },
  'pdf-extract-pages': { title: 'Extract Pages from PDF Online Free', desc: 'Pull selected pages out of a PDF into a new file. Free, private, no upload.' },
  'pdf-unlock': { title: 'Unlock PDF Online — Remove PDF Restrictions', desc: 'Re-render a restricted PDF so it can be copied and printed. Runs in your browser; the file stays on your device.' },
  'pdf-redact': { title: 'Redact PDF Online Free — Black Out Sensitive Text', desc: 'Permanently cover sensitive information in a PDF. Free redaction tool that works offline in your browser.' },
  'pdf-to-text': { title: 'PDF to Text Converter Online Free', desc: 'Extract all text from a PDF and copy or download it as .txt. Free and private, no upload.' },
  'pdf-page-numbers': { title: 'Add Page Numbers to PDF Online Free', desc: 'Number the pages of any PDF with custom position and format. Free, private and instant.' },
  'pdf-crop': { title: 'Crop PDF Pages Online Free', desc: 'Trim margins and crop PDF pages to the area you want. Free, runs in your browser.' },
  'pdf-metadata-editor': { title: 'PDF Metadata Editor — Edit Title, Author & Keywords', desc: 'View and edit the title, author, subject and keywords of a PDF. Free and private.' },
  'pdf-extract-images': { title: 'Extract Images from PDF Online Free', desc: 'Save every embedded image from a PDF. Free, private, no upload.' },
  'pdf-viewer': { title: 'PDF Viewer Online — Open PDF Files Free in Your Browser', desc: 'View PDFs with zoom and page navigation without uploading them anywhere. Free online PDF reader.' },
  'text-to-pdf': { title: 'Text to PDF Converter Online Free', desc: 'Paste or type text and download it as a clean PDF. Free and instant.' },
  'html-to-pdf': { title: 'HTML to PDF Converter Online Free', desc: 'Turn HTML into a downloadable PDF in your browser. Free and private.' },
  'markdown-to-pdf': { title: 'Markdown to PDF Converter Online Free', desc: 'Convert Markdown to a styled PDF with live preview. Free and runs locally.' },
  'image-compressor': { title: 'Compress Images Online Free — JPG, PNG & WebP Compressor', desc: 'Reduce image file size with adjustable quality and batch ZIP download. Free, private, no upload.' },
  'image-converter': { title: 'Image Converter Online — PNG, JPG & WebP Free', desc: 'Convert images between PNG, JPG and WebP in your browser. Free, private, no upload.' },
  'image-resizer': { title: 'Resize Image Online Free — Change Width & Height', desc: 'Resize images to exact pixel dimensions or a percentage, keeping the aspect ratio. Free and private.' },
  'image-cropper': { title: 'Crop Image Online Free — Crop Photos to Any Size', desc: 'Crop images with presets like 1:1 and 16:9 or exact pixel values. Free, private, no upload.' },
  'photo-editor': { title: 'Free Online Photo Editor — Edit Images in Your Browser', desc: 'Adjust, filter and edit photos online with no signup and no upload. Export as PNG.' },
  'remove-solid-background': { title: 'Remove Background from Image Online Free', desc: 'Make a solid-colour background transparent in your browser. Free and private.' },
  'favicon-generator': { title: 'Favicon Generator — Create Favicon Pack from Image or Emoji', desc: 'Generate ICO, PNG, Apple touch and Android icons with a manifest. Free, no upload.' },
  'json-formatter': { title: 'JSON Formatter & Validator Online — Beautify JSON Free', desc: 'Format, minify, validate and sort JSON with clear error messages. Free and private — your data never leaves the browser.' },
  'base64-encoder': { title: 'Base64 Encode & Decode Online Free', desc: 'Encode or decode Base64 text and files instantly. Free, runs locally in your browser.' },
  'jwt-decoder': { title: 'JWT Decoder — Decode Bearer Token & JSON Web Token Online', desc: 'Paste a JWT or Authorization Bearer token to read its header and claims and check expiry. Decoded locally in your browser — the token is never sent anywhere.' },
  'color-picker': { title: 'Color Picker & Eyedropper Online — HEX, RGB, HSL Free', desc: 'Pick any colour on screen with the eyedropper, copy HEX, RGB and HSL values, and get matching colour harmonies. Free and runs in your browser.' },
  'color-extractor': { title: 'Color Palette Extractor from Image — Free HEX & RGB', desc: 'Upload an image and get its dominant colours as HEX and RGB, with one-click copy and CSS variables. Runs in your browser — the image is never uploaded.' },
  'image-splitter': { title: 'Image Grid Splitter — Split Image into Tiles Online Free', desc: 'Cut an image into a grid of equal tiles for Instagram carousels or puzzles and download them as a ZIP. Free, private, no upload.' },
  'audio-normalize': { title: 'Normalize Audio Online Free — Peak Normalizer (MP3, WAV, OGG)', desc: 'Raise or lower audio so the loudest peak hits the level you choose. Accepts MP3, WAV, OGG and more; saves a WAV. Free, runs in your browser, files never leave your device.' },
  'palette-generator': { title: 'Color Palette Generator Online — Free CSS & JSON Export', desc: 'Generate 5-colour palettes, lock the colours you like and export CSS variables or JSON. Free, no signup, runs in your browser.' },
  'secret-key-generator': { title: 'Secret Key Generator Online — API Key, Hex & Base64 Token', desc: 'Generate random API keys, hex tokens, Base64 secrets and JWT signing keys with your browser\'s secure random generator. Nothing is sent or stored.' },
  'audio-inspector': { title: 'WAV Trimmer & Audio Waveform Viewer Online Free', desc: 'View an audio waveform, check sample rate and channels, and trim a section to a WAV file. Free, private, processed in your browser.' },
  'regex-tester': { title: 'Regex Tester Online — Test Regular Expressions Live', desc: 'Test JavaScript regular expressions with live match highlighting. Free and private.' },
  'hash-generator': { title: 'Hash Generator — MD5, SHA-1, SHA-256 Online Free', desc: 'Generate MD5, SHA-1, SHA-256 and SHA-512 hashes for text and files in your browser.' },
  'uuid-generator': { title: 'UUID Generator Online — Generate v4 UUIDs Free', desc: 'Create one or many random UUIDs and copy them instantly. Free and private.' },
  'timestamp-converter': { title: 'Unix Timestamp Converter — Epoch to Date Online', desc: 'Convert Unix timestamps to readable dates and back, in UTC and local time. Free.' },
  'diff-checker': { title: 'Text Diff Checker — Compare Two Texts Online Free', desc: 'Compare two pieces of text and see additions and removals highlighted. Free and private.' },
  'csv-studio': { title: 'CSV Viewer & Editor Online — Clean & Deduplicate CSV', desc: 'Open, filter, edit and deduplicate CSV files in your browser. Free, no upload.' },
  'qr-generator': { title: 'QR Code Generator Free — No Expiry, Download PNG & SVG', desc: 'Create QR codes for links, text and Wi-Fi payloads with custom colours. Free, never expires, no signup.' },
  'password-generator': { title: 'Strong Password Generator — Random & Secure, Free', desc: 'Generate strong random passwords with the length and characters you choose. Made locally in your browser.' },
  'word-counter': { title: 'Word Counter — Count Words, Characters & Reading Time', desc: 'Live word, character, sentence and paragraph counts with reading-time estimate. Free.' },
  'markdown-editor': { title: 'Markdown Editor Online — Live Preview & Export', desc: 'Write Markdown with live preview and export to .md or HTML. Free and private.' },
  'unit-converter': { title: 'Unit Converter Online — Length, Weight, Temperature & More', desc: 'Convert between common units instantly. Free online unit converter.' },
  'invoice-generator': { title: 'Free Invoice Generator — Create & Download PDF Invoices', desc: 'Make professional invoices with line items and tax, then print or save as PDF. Free, no signup, data stays in your browser.' },
  'zip-archive': { title: 'Create & Open ZIP Files Online Free', desc: 'Bundle files into a ZIP or extract one, right in your browser. Free and private.' },
};

export interface CategorySeo {
  title: string;
  desc: string;
  intro: string;
}

export const CATEGORY_SEO: Record<string, CategorySeo> = {
  pdf: {
    title: 'Free PDF Tools Online — Edit, Merge, Split, Compress & Sign PDFs',
    desc: 'Free online PDF editor tools: merge, split, compress, rotate, sign, watermark, redact and convert PDFs. Private — files never leave your browser.',
    intro:
      'Everything you need to work with PDF files, free and without an account. Merge several PDFs into one, split a document into pages, compress a large PDF for email, rotate or reorder pages, add page numbers or a watermark, sign and annotate, redact sensitive text, and convert PDFs to images or text (and back). Unlike most online PDF editors, these tools run inside your browser, so your documents are never uploaded to a server.',
  },
  images: {
    title: 'Free Image Tools Online — Compress, Resize, Convert & Edit Photos',
    desc: 'Free online image tools: compress, resize, crop, convert JPG PNG WebP, remove backgrounds, make favicons and more. Private, no upload.',
    intro:
      'Compress photos for faster pages, resize to exact dimensions, crop, convert between JPG, PNG and WebP, add text or watermarks, make favicons and social-media sized images. All processing happens on your device, so your pictures stay private.',
  },
  developer: {
    title: 'Free Developer Tools Online — JSON, Regex, JWT, Base64 & More',
    desc: 'Free online developer tools: format JSON, test regex, decode JWTs, encode Base64, generate hashes and UUIDs, diff text. Runs in your browser.',
    intro:
      'Everyday developer utilities in one place: format and validate JSON, XML, YAML and SQL, test regular expressions, decode JWTs, encode and decode Base64 and URLs, create hashes and UUIDs, and compare text. Nothing you paste is sent to a server.',
  },
  data: {
    title: 'Free Data Tools Online — CSV, JSON & Chart Tools',
    desc: 'Free online data tools: view and clean CSV, convert JSON to CSV, deduplicate rows and build charts. Private, in your browser.',
    intro: 'Inspect and clean CSV files, convert between JSON and CSV, remove duplicate rows and turn data into charts — all locally in your browser.',
  },
  text: {
    title: 'Free Text Tools Online — Word Counter, Case Converter & More',
    desc: 'Free online text tools: count words, change case, sort and dedupe lines, edit Markdown, extract emails and links. Private and instant.',
    intro: 'Count words and characters, convert text case, sort and deduplicate lines, extract emails or links, and edit Markdown with a live preview.',
  },
  design: {
    title: 'Free Design Tools Online — Color Picker, Gradient & CSS Generators',
    desc: 'Free online design tools: color picker, gradient and palette generators, WCAG contrast checker and CSS generators. Runs in your browser.',
    intro: 'Pick colours, build gradients and palettes, check WCAG contrast for accessibility and generate CSS for shadows, radius and more.',
  },
  utilities: {
    title: 'Free Online Utilities — QR Code, Barcode, Calculators & Converters',
    desc: 'Free online utilities: QR code and barcode generators, unit converters, date and time calculators, and scientific and financial calculators.',
    intro: 'Handy everyday tools: generate QR codes and barcodes, convert units, calculate ages and dates, and use scientific and financial calculators.',
  },
  business: {
    title: 'Free Business Tools Online — Invoice, Quote & Receipt Generators',
    desc: 'Free online business tools: create invoices, quotes, receipts and credit notes as PDFs, plus margin and expense calculators. No signup.',
    intro: 'Create printable invoices, quotes, receipts and credit notes, and work out margins, markup and break-even — with no account and with your data kept in the browser.',
  },
  security: {
    title: 'Free Security Tools Online — Password Generator, Encryption & Hashes',
    desc: 'Free online security tools: password generator, file encryption, TOTP codes, hashes and text redaction. All processed locally.',
    intro: 'Generate strong passwords, encrypt and decrypt files, produce one-time codes, and redact sensitive text — locally, so secrets never leave your device.',
  },
  files: {
    title: 'Free File Tools Online — ZIP, Rename, Compare & Inspect Files',
    desc: 'Free online file tools: create ZIPs, batch rename, compare files, find duplicates, view hex and detect file types. Private.',
    intro: 'Bundle files into ZIPs, batch rename, compare files byte by byte, find duplicates and inspect file types — without uploading anything.',
  },
  media: {
    title: 'Free Audio & Video Tools Online — Trim, Convert & Record',
    desc: 'Free online audio and video tools: trim, join, change speed, extract audio, record voice or screen. Runs in your browser.',
    intro: 'Trim and join audio, change video speed, extract audio from video, generate tones and record your voice, webcam or screen — all in the browser.',
  },
  social: {
    title: 'Free Social Media Tools Online — Image Sizes, Captions & Hashtags',
    desc: 'Free online social media tools: resize images for Instagram, YouTube, LinkedIn and X, count characters, split threads and format hashtags.',
    intro: 'Make correctly sized images for each platform, check character limits, split long text into threads and tidy hashtags.',
  },
  career: {
    title: 'Free Career Tools Online — Resume Builder & Salary Calculator',
    desc: 'Free online career tools: build a resume you can save as PDF and convert salaries to hourly, daily, weekly and monthly pay.',
    intro: 'Build a clean one-page resume and print it to PDF, and convert annual salary into hourly, daily, weekly and monthly figures.',
  },
};
