import { lazy } from 'react';
import type { CategoryId, ToolCategory, ToolDefinition } from '../types/tool';
import { EXTRA_TOOLS } from './extra';

export const TOOL_CATEGORIES: ToolCategory[] = [
  {
    id: 'images',
    name: 'Images',
    description: 'Compress, convert, resize, crop, edit, and strip metadata locally.',
    iconName: 'Image',
    accentClass: 'text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40',
  },
  {
    id: 'pdf',
    name: 'PDF',
    description: 'Merge, split, compress, view, extract text, watermark, and sign PDFs.',
    iconName: 'FileText',
    accentClass: 'text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/40',
  },
  {
    id: 'developer',
    name: 'Developer',
    description: 'Format JSON/XML/YAML/SQL/CSS, decode JWTs, test regex, hash, and diff.',
    iconName: 'Code2',
    accentClass: 'text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/40',
  },
  {
    id: 'data',
    name: 'Data',
    description: 'Inspect, clean, deduplicate, convert CSV/JSON, and generate charts.',
    iconName: 'FileSpreadsheet',
    accentClass: 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40',
  },
  {
    id: 'text',
    name: 'Text',
    description: 'Count words, edit Markdown, transform casing, sort lines, and extract links.',
    iconName: 'Type',
    accentClass: 'text-sky-600 dark:text-sky-400 bg-sky-50 dark:bg-sky-950/40',
  },
  {
    id: 'design',
    name: 'Design',
    description: 'Pick colors, build gradients, check WCAG contrast, and craft CSS.',
    iconName: 'Palette',
    accentClass: 'text-fuchsia-600 dark:text-fuchsia-400 bg-fuchsia-50 dark:bg-fuchsia-950/40',
  },
  {
    id: 'utilities',
    name: 'Utilities',
    description: 'QR codes, barcodes, unit converters, scientific & financial calculators.',
    iconName: 'Calculator',
    accentClass: 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40',
  },
  {
    id: 'business',
    name: 'Business',
    description: 'Generate printable invoices, quotes, receipts, and margin calculations.',
    iconName: 'Briefcase',
    accentClass: 'text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-950/40',
  },
  {
    id: 'security',
    name: 'Security',
    description: 'Crypto-secure passwords, passphrases, API keys, and PII text redaction.',
    iconName: 'Shield',
    accentClass: 'text-cyan-600 dark:text-cyan-400 bg-cyan-50 dark:bg-cyan-950/40',
  },
  {
    id: 'files',
    name: 'Files',
    description: 'Create or extract ZIP archives and inspect file magic bytes & hashes.',
    iconName: 'FolderOpen',
    accentClass: 'text-orange-600 dark:text-orange-400 bg-orange-50 dark:bg-orange-950/40',
  },
  {
    id: 'media',
    name: 'Media',
    description: 'Inspect audio waveforms, trim WAV audio, and extract video frames.',
    iconName: 'Film',
    accentClass: 'text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-950/40',
  },
  {
    id: 'social',
    name: 'Social',
    description: 'Create YouTube thumbnails, LinkedIn banners, Instagram crops & captions.',
    iconName: 'Share2',
    accentClass: 'text-pink-600 dark:text-pink-400 bg-pink-50 dark:bg-pink-950/40',
  },
  {
    id: 'career',
    name: 'Career',
    description: 'Build ATS-friendly resumes and calculate hourly/annual compensation.',
    iconName: 'Award',
    accentClass: 'text-lime-600 dark:text-lime-400 bg-lime-50 dark:bg-lime-950/40',
  },
];

// Lazy component loaders
const ImageCompressorTool = lazy(() => import('../tools/images/ImageCompressorTool'));
const ImageConverterTool = lazy(() => import('../tools/images/ImageConverterTool'));
const ImageResizerTool = lazy(() => import('../tools/images/ImageResizerTool'));
const ImageCropperTool = lazy(() => import('../tools/images/ImageCropperTool'));
const PhotoEditorTool = lazy(() => import('../tools/images/PhotoEditorTool'));
const ImageMetadataTool = lazy(() => import('../tools/images/ImageMetadataTool'));
const ImageWatermarkTool = lazy(() => import('../tools/images/ImageWatermarkTool'));
const SvgConverterTool = lazy(() => import('../tools/images/SvgConverterTool'));

const PdfViewerTool = lazy(() => import('../tools/pdf/PdfViewerTool'));
const PdfMergeTool = lazy(() => import('../tools/pdf/PdfMergeTool'));
const PdfSplitTool = lazy(() => import('../tools/pdf/PdfSplitTool'));
const PdfCompressTool = lazy(() => import('../tools/pdf/PdfCompressTool'));
const PdfToImageTool = lazy(() => import('../tools/pdf/PdfToImageTool'));
const ImageToPdfTool = lazy(() => import('../tools/pdf/ImageToPdfTool'));
const PdfToTextTool = lazy(() => import('../tools/pdf/PdfToTextTool'));
const PdfWatermarkTool = lazy(() => import('../tools/pdf/PdfWatermarkTool'));
const PdfSignTool = lazy(() => import('../tools/pdf/PdfSignTool'));

const JsonFormatterTool = lazy(() => import('../tools/developer/JsonFormatterTool'));
const CodeFormatterTool = lazy(() => import('../tools/developer/CodeFormatterTool'));
const EncodingTool = lazy(() => import('../tools/developer/EncodingTool'));
const JwtDecoderTool = lazy(() => import('../tools/developer/JwtDecoderTool'));
const UuidGeneratorTool = lazy(() => import('../tools/developer/UuidGeneratorTool'));
const HashGeneratorTool = lazy(() => import('../tools/developer/HashGeneratorTool'));
const RegexTesterTool = lazy(() => import('../tools/developer/RegexTesterTool'));
const DiffCheckerTool = lazy(() => import('../tools/developer/DiffCheckerTool'));
const TimestampConverterTool = lazy(() => import('../tools/developer/TimestampConverterTool'));
const ColorConverterTool = lazy(() => import('../tools/developer/ColorConverterTool'));

const CsvStudioTool = lazy(() => import('../tools/data/CsvStudioTool'));
const JsonCsvConverterTool = lazy(() => import('../tools/data/JsonCsvConverterTool'));
const ChartGeneratorTool = lazy(() => import('../tools/data/ChartGeneratorTool'));

const WordCounterTool = lazy(() => import('../tools/text/WordCounterTool'));
const MarkdownEditorTool = lazy(() => import('../tools/text/MarkdownEditorTool'));
const TextTransformTool = lazy(() => import('../tools/text/TextTransformTool'));
const TextExtractorTool = lazy(() => import('../tools/text/TextExtractorTool'));

const ColorPickerTool = lazy(() => import('../tools/design/ColorPickerTool'));
const GradientGeneratorTool = lazy(() => import('../tools/design/GradientGeneratorTool'));
const PaletteGeneratorTool = lazy(() => import('../tools/design/PaletteGeneratorTool'));
const ContrastCheckerTool = lazy(() => import('../tools/design/ContrastCheckerTool'));
const CssGeneratorTool = lazy(() => import('../tools/design/CssGeneratorTool'));

const QrGeneratorTool = lazy(() => import('../tools/utilities/QrGeneratorTool'));
const BarcodeGeneratorTool = lazy(() => import('../tools/utilities/BarcodeGeneratorTool'));
const UnitConverterTool = lazy(() => import('../tools/utilities/UnitConverterTool'));
const CalculatorSuiteTool = lazy(() => import('../tools/utilities/CalculatorSuiteTool'));

const InvoiceGeneratorTool = lazy(() => import('../tools/business/InvoiceGeneratorTool'));
const BusinessCalculatorsTool = lazy(() => import('../tools/business/BusinessCalculatorsTool'));

const PasswordGeneratorTool = lazy(() => import('../tools/security/PasswordGeneratorTool'));
const SecretKeyGeneratorTool = lazy(() => import('../tools/security/SecretKeyGeneratorTool'));
const TextRedactorTool = lazy(() => import('../tools/security/TextRedactorTool'));

const ZipTool = lazy(() => import('../tools/files/ZipTool'));
const FileInspectorTool = lazy(() => import('../tools/files/FileInspectorTool'));

const AudioInspectorTool = lazy(() => import('../tools/media/AudioInspectorTool'));
const VideoInspectorTool = lazy(() => import('../tools/media/VideoInspectorTool'));

const SocialImageMakerTool = lazy(() => import('../tools/social/SocialImageMakerTool'));
const SocialTextTool = lazy(() => import('../tools/social/SocialTextTool'));

const ResumeBuilderTool = lazy(() => import('../tools/career/ResumeBuilderTool'));
const SalaryCalculatorTool = lazy(() => import('../tools/career/SalaryCalculatorTool'));

const CORE_TOOLS: ToolDefinition[] = [
  // ==================== IMAGES ====================
  {
    id: 'image-compressor',
    name: 'Image Compressor',
    description: 'Reduce PNG, JPEG, and WebP file sizes locally with quality control and batch ZIP export.',
    category: 'images',
    iconName: 'Minimize2',
    route: '/tool/image-compressor',
    tags: ['compress', 'optimize', 'reduce', 'batch', 'png', 'jpg', 'webp'],
    status: 'implemented',
    popular: true,
    featured: true,
    acceptsFiles: true,
    acceptedMimeTypes: ['image/png', 'image/jpeg', 'image/webp'],
    acceptedExtensions: ['.png', '.jpg', '.jpeg', '.webp'],
    component: ImageCompressorTool,
  },
  {
    id: 'image-converter',
    name: 'Image Converter',
    description: 'Convert images between PNG, JPEG, WebP, and BMP formats in your browser.',
    category: 'images',
    iconName: 'ArrowLeftRight',
    route: '/tool/image-converter',
    tags: ['convert', 'png', 'jpg', 'webp', 'bmp', 'format'],
    status: 'implemented',
    popular: true,
    acceptsFiles: true,
    acceptedMimeTypes: ['image/*'],
    acceptedExtensions: ['.png', '.jpg', '.jpeg', '.webp', '.bmp', '.gif'],
    component: ImageConverterTool,
  },
  {
    id: 'image-resizer',
    name: 'Image Resizer',
    description: 'Resize images by exact pixels or percentage while preserving aspect ratio.',
    category: 'images',
    iconName: 'Maximize2',
    route: '/tool/image-resizer',
    tags: ['resize', 'dimensions', 'scale', 'width', 'height'],
    status: 'implemented',
    popular: true,
    acceptsFiles: true,
    acceptedMimeTypes: ['image/*'],
    acceptedExtensions: ['.png', '.jpg', '.jpeg', '.webp'],
    component: ImageResizerTool,
  },
  {
    id: 'image-cropper',
    name: 'Image Cropper & Rotator',
    description: 'Crop with aspect presets, rotate 90°/180°/270°, and flip horizontally or vertically.',
    category: 'images',
    iconName: 'Crop',
    route: '/tool/image-cropper',
    tags: ['crop', 'rotate', 'flip', 'aspect ratio', 'trim'],
    status: 'implemented',
    acceptsFiles: true,
    acceptedMimeTypes: ['image/*'],
    acceptedExtensions: ['.png', '.jpg', '.jpeg', '.webp'],
    component: ImageCropperTool,
  },
  {
    id: 'photo-editor',
    name: 'Photo Editor',
    description: 'Adjust brightness, contrast, saturation, blur, filters, and background color.',
    category: 'images',
    iconName: 'Sliders',
    route: '/tool/photo-editor',
    tags: ['photo', 'editor', 'filters', 'brightness', 'contrast', 'background'],
    status: 'implemented',
    featured: true,
    acceptsFiles: true,
    acceptedMimeTypes: ['image/*'],
    acceptedExtensions: ['.png', '.jpg', '.jpeg', '.webp'],
    component: PhotoEditorTool,
  },
  {
    id: 'image-metadata',
    name: 'Image Metadata & EXIF Remover',
    description: 'Inspect image dimensions, color depth, and strip EXIF/GPS metadata for privacy.',
    category: 'images',
    iconName: 'EyeOff',
    route: '/tool/image-metadata',
    tags: ['exif', 'metadata', 'privacy', 'strip', 'gps', 'remove'],
    status: 'implemented',
    acceptsFiles: true,
    acceptedMimeTypes: ['image/*'],
    acceptedExtensions: ['.png', '.jpg', '.jpeg', '.webp'],
    component: ImageMetadataTool,
  },
  {
    id: 'image-watermark',
    name: 'Image Watermark',
    description: 'Add customizable text watermarks with opacity, angle, and tiling controls.',
    category: 'images',
    iconName: 'Stamp',
    route: '/tool/image-watermark',
    tags: ['watermark', 'copyright', 'stamp', 'overlay'],
    status: 'implemented',
    acceptsFiles: true,
    acceptedMimeTypes: ['image/*'],
    acceptedExtensions: ['.png', '.jpg', '.jpeg', '.webp'],
    component: ImageWatermarkTool,
  },
  {
    id: 'svg-converter',
    name: 'SVG to PNG/WebP Converter',
    description: 'Render SVG vector files or code into crisp high-DPI PNG, JPEG, or WebP images.',
    category: 'images',
    iconName: 'FileImage',
    route: '/tool/svg-converter',
    tags: ['svg', 'vector', 'rasterize', 'png', 'export'],
    status: 'implemented',
    acceptsFiles: true,
    acceptedMimeTypes: ['image/svg+xml'],
    acceptedExtensions: ['.svg'],
    component: SvgConverterTool,
  },

  // ==================== PDF ====================
  {
    id: 'pdf-viewer',
    name: 'PDF Viewer',
    description: 'Inspect and read PDF documents locally with zoom, page navigation, and metadata.',
    category: 'pdf',
    iconName: 'FileText',
    route: '/tool/pdf-viewer',
    tags: ['pdf', 'view', 'reader', 'preview'],
    status: 'implemented',
    acceptsFiles: true,
    acceptedMimeTypes: ['application/pdf'],
    acceptedExtensions: ['.pdf'],
    component: PdfViewerTool,
  },
  {
    id: 'pdf-merge',
    name: 'PDF Merger',
    description: 'Combine multiple PDF documents in custom order into a single PDF file.',
    category: 'pdf',
    iconName: 'FilePlus2',
    route: '/tool/pdf-merge',
    tags: ['pdf', 'merge', 'combine', 'join'],
    status: 'implemented',
    popular: true,
    featured: true,
    acceptsFiles: true,
    acceptedMimeTypes: ['application/pdf'],
    acceptedExtensions: ['.pdf'],
    component: PdfMergeTool,
  },
  {
    id: 'pdf-split',
    name: 'PDF Splitter & Page Organizer',
    description: 'Split PDFs, extract page ranges, remove pages, reorder, and rotate pages.',
    category: 'pdf',
    iconName: 'Split',
    route: '/tool/pdf-split',
    tags: ['pdf', 'split', 'extract', 'remove', 'reorder', 'rotate'],
    status: 'implemented',
    popular: true,
    acceptsFiles: true,
    acceptedMimeTypes: ['application/pdf'],
    acceptedExtensions: ['.pdf'],
    component: PdfSplitTool,
  },
  {
    id: 'pdf-compress',
    name: 'PDF Compressor',
    description: 'Reduce PDF file size locally by optimizing page rendering quality and resolution.',
    category: 'pdf',
    iconName: 'Minimize2',
    route: '/tool/pdf-compress',
    tags: ['pdf', 'compress', 'shrink', 'optimize'],
    status: 'implemented',
    popular: true,
    acceptsFiles: true,
    acceptedMimeTypes: ['application/pdf'],
    acceptedExtensions: ['.pdf'],
    component: PdfCompressTool,
  },
  {
    id: 'pdf-to-image',
    name: 'PDF to Image',
    description: 'Convert PDF pages to high-resolution PNG or JPEG images and download as ZIP.',
    category: 'pdf',
    iconName: 'Image',
    route: '/tool/pdf-to-image',
    tags: ['pdf', 'png', 'jpg', 'render', 'export'],
    status: 'implemented',
    acceptsFiles: true,
    acceptedMimeTypes: ['application/pdf'],
    acceptedExtensions: ['.pdf'],
    component: PdfToImageTool,
  },
  {
    id: 'image-to-pdf',
    name: 'Image to PDF',
    description: 'Convert one or more PNG/JPEG images into a multi-page PDF document.',
    category: 'pdf',
    iconName: 'FileOutput',
    route: '/tool/image-to-pdf',
    tags: ['image', 'pdf', 'jpg to pdf', 'png to pdf'],
    status: 'implemented',
    acceptsFiles: true,
    acceptedMimeTypes: ['image/png', 'image/jpeg', 'image/webp'],
    acceptedExtensions: ['.png', '.jpg', '.jpeg', '.webp'],
    component: ImageToPdfTool,
  },
  {
    id: 'pdf-to-text',
    name: 'PDF to Text',
    description: 'Extract readable text content from every page of a PDF document.',
    category: 'pdf',
    iconName: 'AlignLeft',
    route: '/tool/pdf-to-text',
    tags: ['pdf', 'text', 'extract', 'ocr'],
    status: 'implemented',
    acceptsFiles: true,
    acceptedMimeTypes: ['application/pdf'],
    acceptedExtensions: ['.pdf'],
    component: PdfToTextTool,
  },
  {
    id: 'pdf-watermark',
    name: 'PDF Watermark',
    description: 'Stamp custom diagonal or centered text watermarks across all PDF pages.',
    category: 'pdf',
    iconName: 'Stamp',
    route: '/tool/pdf-watermark',
    tags: ['pdf', 'watermark', 'confidential', 'stamp'],
    status: 'implemented',
    acceptsFiles: true,
    acceptedMimeTypes: ['application/pdf'],
    acceptedExtensions: ['.pdf'],
    component: PdfWatermarkTool,
  },
  {
    id: 'pdf-sign',
    name: 'PDF Sign & Annotate',
    description: 'Draw a signature or add text annotations onto any PDF page and export.',
    category: 'pdf',
    iconName: 'PenTool',
    route: '/tool/pdf-sign',
    tags: ['pdf', 'sign', 'signature', 'annotate'],
    status: 'implemented',
    acceptsFiles: true,
    acceptedMimeTypes: ['application/pdf'],
    acceptedExtensions: ['.pdf'],
    component: PdfSignTool,
  },

  // ==================== DEVELOPER ====================
  {
    id: 'json-formatter',
    name: 'JSON Formatter & Validator',
    description: 'Pretty-print, minify, sort keys, and validate JSON with instant error reporting.',
    category: 'developer',
    iconName: 'FileJson',
    route: '/tool/json-formatter',
    tags: ['json', 'format', 'validate', 'minify', 'lint', 'pretty'],
    status: 'implemented',
    popular: true,
    featured: true,
    acceptsFiles: true,
    acceptedMimeTypes: ['application/json', 'text/plain'],
    acceptedExtensions: ['.json', '.txt'],
    component: JsonFormatterTool,
  },
  {
    id: 'xml-formatter',
    name: 'XML Formatter',
    description: 'Format, indent, and minify XML documents cleanly in your browser.',
    category: 'developer',
    iconName: 'FileCode2',
    route: '/tool/xml-formatter',
    tags: ['xml', 'format', 'indent', 'minify'],
    status: 'implemented',
    acceptsFiles: true,
    acceptedMimeTypes: ['text/xml', 'application/xml'],
    acceptedExtensions: ['.xml'],
    component: CodeFormatterTool,
  },
  {
    id: 'yaml-formatter',
    name: 'YAML Formatter & JSON Converter',
    description: 'Validate, format YAML, and convert seamlessly between YAML and JSON.',
    category: 'developer',
    iconName: 'FileCode2',
    route: '/tool/yaml-formatter',
    tags: ['yaml', 'yml', 'json', 'format', 'convert'],
    status: 'implemented',
    acceptsFiles: true,
    acceptedMimeTypes: ['text/yaml'],
    acceptedExtensions: ['.yaml', '.yml'],
    component: CodeFormatterTool,
  },
  {
    id: 'sql-formatter',
    name: 'SQL Formatter',
    description: 'Beautify SQL queries with clean keyword casing and indentation.',
    category: 'developer',
    iconName: 'Terminal',
    route: '/tool/sql-formatter',
    tags: ['sql', 'format', 'query', 'database'],
    status: 'implemented',
    acceptsFiles: true,
    acceptedExtensions: ['.sql'],
    component: CodeFormatterTool,
  },
  {
    id: 'css-formatter',
    name: 'CSS Formatter & Minifier',
    description: 'Format or minify CSS stylesheets for readability or production size.',
    category: 'developer',
    iconName: 'Code2',
    route: '/tool/css-formatter',
    tags: ['css', 'format', 'minify', 'stylesheet'],
    status: 'implemented',
    acceptsFiles: true,
    acceptedExtensions: ['.css'],
    component: CodeFormatterTool,
  },
  {
    id: 'html-minifier',
    name: 'HTML Formatter & Minifier',
    description: 'Cleanly indent or minify HTML markup locally.',
    category: 'developer',
    iconName: 'Code2',
    route: '/tool/html-minifier',
    tags: ['html', 'minify', 'format', 'markup'],
    status: 'implemented',
    acceptsFiles: true,
    acceptedExtensions: ['.html', '.htm'],
    component: CodeFormatterTool,
  },
  {
    id: 'base64-encoder',
    name: 'Base64 Encoder / Decoder',
    description: 'Encode and decode UTF-8 text or convert files to Base64 data URIs.',
    category: 'developer',
    iconName: 'Binary',
    route: '/tool/base64-encoder',
    tags: ['base64', 'encode', 'decode', 'data uri'],
    status: 'implemented',
    popular: true,
    acceptsFiles: true,
    component: EncodingTool,
  },
  {
    id: 'url-encoder',
    name: 'URL Encoder / Decoder',
    description: 'Percent-encode or decode URLs and query string parameters safely.',
    category: 'developer',
    iconName: 'Link2',
    route: '/tool/url-encoder',
    tags: ['url', 'uri', 'encode', 'decode', 'query'],
    status: 'implemented',
    component: EncodingTool,
  },
  {
    id: 'html-encoder',
    name: 'HTML Entity Encoder / Decoder',
    description: 'Escape or unescape HTML entities (<, >, &, quotes) safely.',
    category: 'developer',
    iconName: 'Code2',
    route: '/tool/html-encoder',
    tags: ['html', 'entities', 'escape', 'unescape'],
    status: 'implemented',
    component: EncodingTool,
  },
  {
    id: 'jwt-decoder',
    name: 'JWT Decoder & Inspector',
    description: 'Decode JSON Web Token headers, claims, and check expiration timestamps locally.',
    category: 'developer',
    iconName: 'KeyRound',
    route: '/tool/jwt-decoder',
    tags: ['jwt', 'token', 'decode', 'auth', 'claims'],
    status: 'implemented',
    popular: true,
    component: JwtDecoderTool,
  },
  {
    id: 'uuid-generator',
    name: 'UUID Generator',
    description: 'Generate cryptographically random v4 UUIDs individually or in bulk.',
    category: 'developer',
    iconName: 'Hash',
    route: '/tool/uuid-generator',
    tags: ['uuid', 'guid', 'id', 'random', 'bulk'],
    status: 'implemented',
    component: UuidGeneratorTool,
  },
  {
    id: 'hash-generator',
    name: 'Hash Generator (SHA-256 / SHA-512)',
    description: 'Compute MD5 (legacy, insecure), SHA-1, SHA-256, SHA-384, and SHA-512 checksums for text or files.',
    category: 'developer',
    iconName: 'Hash',
    route: '/tool/hash-generator',
    tags: ['hash', 'md5', 'sha256', 'sha512', 'checksum', 'crypto'],
    status: 'implemented',
    acceptsFiles: true,
    component: HashGeneratorTool,
  },
  {
    id: 'regex-tester',
    name: 'Regex Tester',
    description: 'Test regular expressions with live match highlighting and capture group details.',
    category: 'developer',
    iconName: 'Regex',
    route: '/tool/regex-tester',
    tags: ['regex', 'regexp', 'pattern', 'match', 'test'],
    status: 'implemented',
    popular: true,
    component: RegexTesterTool,
  },
  {
    id: 'diff-checker',
    name: 'Diff Checker',
    description: 'Compare two text or code blocks line-by-line with added and removed highlights.',
    category: 'developer',
    iconName: 'FileDiff',
    route: '/tool/diff-checker',
    tags: ['diff', 'compare', 'text', 'code', 'changes'],
    status: 'implemented',
    component: DiffCheckerTool,
  },
  {
    id: 'timestamp-converter',
    name: 'Timestamp Converter',
    description: 'Convert Unix timestamps (seconds/ms) to ISO 8601, UTC, and local dates.',
    category: 'developer',
    iconName: 'Clock',
    route: '/tool/timestamp-converter',
    tags: ['timestamp', 'unix', 'epoch', 'date', 'iso'],
    status: 'implemented',
    component: TimestampConverterTool,
  },
  {
    id: 'color-converter',
    name: 'Color Converter',
    description: 'Convert colors between HEX, RGB, HSL, and CMYK with live preview.',
    category: 'developer',
    iconName: 'Palette',
    route: '/tool/color-converter',
    tags: ['color', 'hex', 'rgb', 'hsl', 'cmyk'],
    status: 'implemented',
    component: ColorConverterTool,
  },

  // ==================== DATA ====================
  {
    id: 'csv-studio',
    name: 'CSV Studio (Viewer, Cleaner & Analyzer)',
    description: 'View, edit, filter, deduplicate rows, inspect missing values, and export CSVs.',
    category: 'data',
    iconName: 'FileSpreadsheet',
    route: '/tool/csv-studio',
    tags: ['csv', 'viewer', 'editor', 'cleaner', 'duplicates', 'missing', 'analyzer'],
    status: 'implemented',
    popular: true,
    featured: true,
    acceptsFiles: true,
    acceptedMimeTypes: ['text/csv'],
    acceptedExtensions: ['.csv', '.tsv'],
    component: CsvStudioTool,
  },
  {
    id: 'json-csv-converter',
    name: 'JSON ↔ CSV Converter',
    description: 'Convert JSON arrays to CSV spreadsheets or CSV files back to structured JSON.',
    category: 'data',
    iconName: 'ArrowLeftRight',
    route: '/tool/json-csv-converter',
    tags: ['json', 'csv', 'convert', 'export', 'table'],
    status: 'implemented',
    acceptsFiles: true,
    acceptedExtensions: ['.json', '.csv'],
    component: JsonCsvConverterTool,
  },
  {
    id: 'chart-generator',
    name: 'Chart & Data Visualizer',
    description: 'Generate clean Bar, Line, and Donut SVG/PNG charts from CSV or JSON data.',
    category: 'data',
    iconName: 'TrendingUp',
    route: '/tool/chart-generator',
    tags: ['chart', 'graph', 'bar', 'line', 'pie', 'visualize'],
    status: 'implemented',
    acceptsFiles: true,
    acceptedExtensions: ['.csv', '.json'],
    component: ChartGeneratorTool,
  },

  // ==================== TEXT ====================
  {
    id: 'word-counter',
    name: 'Word & Character Counter',
    description: 'Count words, characters, sentences, paragraphs, reading time, and top keywords.',
    category: 'text',
    iconName: 'TextQuote',
    route: '/tool/word-counter',
    tags: ['word', 'character', 'counter', 'reading time', 'stats'],
    status: 'implemented',
    popular: true,
    acceptsFiles: true,
    acceptedExtensions: ['.txt', '.md'],
    component: WordCounterTool,
  },
  {
    id: 'markdown-editor',
    name: 'Markdown Editor & Preview',
    description: 'Write Markdown with live HTML preview and export to .md or .html.',
    category: 'text',
    iconName: 'FileText',
    route: '/tool/markdown-editor',
    tags: ['markdown', 'md', 'preview', 'editor', 'html'],
    status: 'implemented',
    popular: true,
    acceptsFiles: true,
    acceptedExtensions: ['.md', '.markdown', '.txt'],
    component: MarkdownEditorTool,
  },
  {
    id: 'text-transformer',
    name: 'Text Cleaner, Sorter & Case Converter',
    description: 'Convert case, remove duplicate lines, sort A–Z, trim whitespace, or reverse text.',
    category: 'text',
    iconName: 'Wand2',
    route: '/tool/text-transformer',
    tags: ['case', 'cleaner', 'duplicates', 'sort', 'reverse', 'uppercase', 'lowercase'],
    status: 'implemented',
    component: TextTransformTool,
  },
  {
    id: 'text-extractor',
    name: 'URL & Email Extractor',
    description: 'Extract all unique URLs, email addresses, or numbers from unstructured text.',
    category: 'text',
    iconName: 'Search',
    route: '/tool/text-extractor',
    tags: ['extract', 'url', 'email', 'links', 'scraper'],
    status: 'implemented',
    component: TextExtractorTool,
  },

  // ==================== DESIGN ====================
  {
    id: 'color-picker',
    name: 'Color Picker & Harmonies',
    description: 'Pick colors, inspect HEX/RGB/HSL, and generate complementary & triadic harmonies.',
    category: 'design',
    iconName: 'Pipette',
    route: '/tool/color-picker',
    tags: ['color', 'picker', 'eyedropper', 'harmony', 'shades'],
    status: 'implemented',
    popular: true,
    component: ColorPickerTool,
  },
  {
    id: 'gradient-generator',
    name: 'CSS Gradient Generator',
    description: 'Design linear, radial, and conic CSS gradients with live stops and angle controls.',
    category: 'design',
    iconName: 'Sparkles',
    route: '/tool/gradient-generator',
    tags: ['gradient', 'css', 'linear', 'radial', 'background'],
    status: 'implemented',
    component: GradientGeneratorTool,
  },
  {
    id: 'palette-generator',
    name: 'Color Palette Generator',
    description: 'Generate cohesive 5-color palettes, lock colors, and export CSS variables or JSON.',
    category: 'design',
    iconName: 'Palette',
    route: '/tool/palette-generator',
    tags: ['palette', 'colors', 'theme', 'tailwind', 'css variables'],
    status: 'implemented',
    component: PaletteGeneratorTool,
  },
  {
    id: 'contrast-checker',
    name: 'WCAG Contrast Checker',
    description: 'Verify foreground/background contrast ratios for WCAG AA & AAA accessibility.',
    category: 'design',
    iconName: 'CheckSquare',
    route: '/tool/contrast-checker',
    tags: ['contrast', 'wcag', 'a11y', 'accessibility', 'color'],
    status: 'implemented',
    component: ContrastCheckerTool,
  },
  {
    id: 'css-generator',
    name: 'CSS Shadow, Radius & Type Scale',
    description: 'Visually craft CSS box-shadows, border-radius corners, and typography scales.',
    category: 'design',
    iconName: 'Layers',
    route: '/tool/css-generator',
    tags: ['shadow', 'border-radius', 'typography', 'css', 'generator'],
    status: 'implemented',
    component: CssGeneratorTool,
  },

  // ==================== UTILITIES ====================
  {
    id: 'qr-generator',
    name: 'QR Code Generator',
    description: 'Generate custom QR codes for URLs, text, or Wi-Fi and export as PNG or SVG.',
    category: 'utilities',
    iconName: 'QrCode',
    route: '/tool/qr-generator',
    tags: ['qr', 'qrcode', 'barcode', 'wifi', 'svg', 'png'],
    status: 'implemented',
    popular: true,
    featured: true,
    component: QrGeneratorTool,
  },
  {
    id: 'barcode-generator',
    name: 'Barcode Generator',
    description: 'Generate CODE128, EAN-13, EAN-8, UPC-A, CODE39, and ITF-14 barcodes with SVG or scaled PNG download.',
    category: 'utilities',
    iconName: 'Barcode',
    route: '/tool/barcode-generator',
    tags: ['barcode', 'ean13', 'upc', 'code128', 'label'],
    status: 'implemented',
    component: BarcodeGeneratorTool,
  },
  {
    id: 'unit-converter',
    name: 'Unit Converter',
    description: 'Convert length, weight, temperature, data storage, speed, and time units.',
    category: 'utilities',
    iconName: 'Ruler',
    route: '/tool/unit-converter',
    tags: ['unit', 'convert', 'length', 'weight', 'temperature', 'bytes'],
    status: 'implemented',
    component: UnitConverterTool,
  },
  {
    id: 'calculator-suite',
    name: 'Calculator & Aspect Ratio Suite',
    description: 'Scientific calculator (safe parser, trig, deg/rad, history), loan/EMI, SIP, simple vs compound interest, ROI/CAGR, percentage, aspect ratio, date diff, and RNG.',
    category: 'utilities',
    iconName: 'Calculator',
    route: '/tool/calculator-suite',
    tags: ['calculator', 'scientific', 'trigonometry', 'financial', 'emi', 'loan', 'sip', 'cagr', 'roi', 'percentage', 'aspect ratio', 'interest', 'date', 'random'],
    status: 'implemented',
    component: CalculatorSuiteTool,
  },

  // ==================== BUSINESS ====================
  {
    id: 'invoice-generator',
    name: 'Invoice, Receipt & Quote Generator',
    description: 'Create clean, itemized invoices, receipts, or quotes with tax/discounts and PDF print.',
    category: 'business',
    iconName: 'Receipt',
    route: '/tool/invoice-generator',
    tags: ['invoice', 'receipt', 'quotation', 'billing', 'pdf'],
    status: 'implemented',
    popular: true,
    featured: true,
    component: InvoiceGeneratorTool,
  },
  {
    id: 'business-calculators',
    name: 'Margin, Markup & Break-Even Tools',
    description: 'Calculate profit margin, markup, break-even point, sales tax, and expense reports.',
    category: 'business',
    iconName: 'DollarSign',
    route: '/tool/business-calculators',
    tags: ['margin', 'markup', 'break-even', 'tax', 'expense', 'profit'],
    status: 'implemented',
    component: BusinessCalculatorsTool,
  },

  // ==================== SECURITY ====================
  {
    id: 'password-generator',
    name: 'Password & Passphrase Generator',
    description: 'Generate high-entropy passwords, diceware passphrases, and random strings locally.',
    category: 'security',
    iconName: 'Lock',
    route: '/tool/password-generator',
    tags: ['password', 'passphrase', 'random', 'entropy', 'security'],
    status: 'implemented',
    popular: true,
    component: PasswordGeneratorTool,
  },
  {
    id: 'secret-key-generator',
    name: 'Secret Key & Token Generator',
    description: 'Generate cryptographic API keys, hex tokens, Base64 secrets, and JWT keys.',
    category: 'security',
    iconName: 'FileKey',
    route: '/tool/secret-key-generator',
    tags: ['secret', 'api key', 'token', 'hex', 'jwt'],
    status: 'implemented',
    component: SecretKeyGeneratorTool,
  },
  {
    id: 'text-redactor',
    name: 'PII Text Redactor',
    description: 'Automatically detect and mask emails, phone numbers, IPs, and credit cards in text.',
    category: 'security',
    iconName: 'EyeOff',
    route: '/tool/text-redactor',
    tags: ['redact', 'pii', 'mask', 'privacy', 'sanitize'],
    status: 'implemented',
    component: TextRedactorTool,
  },

  // ==================== FILES ====================
  {
    id: 'zip-archive',
    name: 'ZIP Creator & Extractor',
    description: 'Bundle multiple files into a ZIP archive or inspect and extract ZIP contents locally.',
    category: 'files',
    iconName: 'FileArchive',
    route: '/tool/zip-archive',
    tags: ['zip', 'archive', 'compress', 'extract', 'unzip'],
    status: 'implemented',
    popular: true,
    acceptsFiles: true,
    component: ZipTool,
  },
  {
    id: 'file-inspector',
    name: 'File & Magic-Byte Inspector',
    description: 'Inspect true file type via magic bytes, MIME type, size, and SHA-256 hash.',
    category: 'files',
    iconName: 'Search',
    route: '/tool/file-inspector',
    tags: ['file', 'inspector', 'magic bytes', 'mime', 'metadata'],
    status: 'implemented',
    acceptsFiles: true,
    component: FileInspectorTool,
  },

  // ==================== MEDIA ====================
  {
    id: 'audio-inspector',
    name: 'Audio Waveform & WAV Trimmer',
    description: 'Visualize audio waveforms, inspect sample rate/channels, and trim to WAV locally.',
    category: 'media',
    iconName: 'Music',
    route: '/tool/audio-inspector',
    tags: ['audio', 'waveform', 'trim', 'wav', 'mp3', 'inspector'],
    status: 'implemented',
    acceptsFiles: true,
    acceptedMimeTypes: ['audio/*'],
    acceptedExtensions: ['.mp3', '.wav', '.ogg', '.m4a', '.aac', '.flac'],
    component: AudioInspectorTool,
  },
  {
    id: 'video-inspector',
    name: 'Video Inspector & Frame Extractor',
    description: 'Inspect video resolution & duration and capture crisp PNG frames at any timestamp.',
    category: 'media',
    iconName: 'Film',
    route: '/tool/video-inspector',
    tags: ['video', 'frame', 'screenshot', 'metadata', 'mp4', 'webm'],
    status: 'implemented',
    acceptsFiles: true,
    acceptedMimeTypes: ['video/*'],
    acceptedExtensions: ['.mp4', '.webm', '.mov'],
    component: VideoInspectorTool,
  },

  // ==================== SOCIAL ====================
  {
    id: 'social-image-maker',
    name: 'Social Image & Thumbnail Maker',
    description: 'Create YouTube thumbnails, LinkedIn banners, and Instagram posts with text overlays.',
    category: 'social',
    iconName: 'ImagePlus',
    route: '/tool/social-image-maker',
    tags: ['social', 'instagram', 'youtube', 'thumbnail', 'linkedin', 'banner'],
    status: 'implemented',
    acceptsFiles: true,
    acceptedMimeTypes: ['image/*'],
    acceptedExtensions: ['.png', '.jpg', '.jpeg', '.webp'],
    component: SocialImageMakerTool,
  },
  {
    id: 'social-text-tools',
    name: 'Social Counter & Hashtag Formatter',
    description: 'Check character limits for X, LinkedIn, Instagram, and format clean hashtag blocks.',
    category: 'social',
    iconName: 'Share2',
    route: '/tool/social-text-tools',
    tags: ['social', 'character counter', 'hashtags', 'caption', 'twitter', 'linkedin'],
    status: 'implemented',
    component: SocialTextTool,
  },

  // ==================== CAREER ====================
  {
    id: 'resume-builder',
    name: 'ATS Resume Builder',
    description: 'Craft a clean, single-column ATS-friendly resume with live preview and PDF print.',
    category: 'career',
    iconName: 'Award',
    route: '/tool/resume-builder',
    tags: ['resume', 'cv', 'ats', 'career', 'pdf'],
    status: 'implemented',
    component: ResumeBuilderTool,
  },
  {
    id: 'salary-calculator',
    name: 'Salary & Hourly Rate Calculator',
    description: 'Convert between hourly, daily, weekly, monthly, and annual compensation.',
    category: 'career',
    iconName: 'Briefcase',
    route: '/tool/salary-calculator',
    tags: ['salary', 'hourly', 'compensation', 'paycheck', 'career'],
    status: 'implemented',
    component: SalaryCalculatorTool,
  },
];

export const TOOLS_REGISTRY: ToolDefinition[] = [...CORE_TOOLS, ...EXTRA_TOOLS];

export function getCategoryById(id: string): ToolCategory | undefined {
  return TOOL_CATEGORIES.find((c) => c.id === id);
}

export function getToolById(id: string): ToolDefinition | undefined {
  return TOOLS_REGISTRY.find((t) => t.id === id);
}

export function getToolsByCategory(categoryId: CategoryId): ToolDefinition[] {
  return TOOLS_REGISTRY.filter((t) => t.category === categoryId);
}

export function getRelatedTools(tool: ToolDefinition, limit = 4): ToolDefinition[] {
  return TOOLS_REGISTRY.filter((t) => t.id !== tool.id && t.category === tool.category).slice(0, limit);
}

export function matchToolsForFile(file: File): ToolDefinition[] {
  const ext = `.${file.name.split('.').pop()?.toLowerCase() ?? ''}`;
  const mime = file.type.toLowerCase();

  return TOOLS_REGISTRY.filter((tool) => {
    if (!tool.acceptsFiles) return false;
    if (tool.id === 'file-inspector' || tool.id === 'zip-archive' || tool.id === 'hash-generator') {
      return false; // show specific tools first; we'll append generic ones if needed
    }
    const extMatch = tool.acceptedExtensions?.includes(ext);
    const mimeMatch = tool.acceptedMimeTypes?.some((m) =>
      m.endsWith('/*') ? mime.startsWith(m.slice(0, -1)) : mime === m
    );
    return Boolean(extMatch || mimeMatch);
  });
}

// ---------------------------------------------------------------------------
// Search helpers (used by the search modal, directory, category pages, sidebar)
// ---------------------------------------------------------------------------

/** Score a single query token against a tool. 0 means no match. */
function scoreToken(tool: ToolDefinition, token: string): number {
  const name = tool.name.toLowerCase();
  const id = tool.id.toLowerCase();
  if (name === token || id === token) return 100;
  if (name.startsWith(token)) return 80;
  if (name.split(/[^a-z0-9]+/).some((w) => w.startsWith(token))) return 60;
  if (name.includes(token)) return 50;
  let best = 0;
  for (const raw of tool.tags) {
    const tag = raw.toLowerCase();
    if (tag === token) best = Math.max(best, 40);
    else if (tag.startsWith(token)) best = Math.max(best, 32);
    else if (tag.includes(token)) best = Math.max(best, 25);
  }
  if (best) return best;
  if (id.includes(token)) return 20;
  const cat = getCategoryById(tool.category);
  if (cat && cat.name.toLowerCase().includes(token)) return 12;
  if (tool.description.toLowerCase().includes(token)) return 8;
  return 0;
}

/**
 * Rank tools for a free-text query: exact / prefix name matches first, then tags, then
 * description. Every whitespace-separated token must match. Stable for equal scores.
 */
export function searchTools(query: string, pool: ToolDefinition[] = TOOLS_REGISTRY, limit?: number): ToolDefinition[] {
  const tokens = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return limit ? pool.slice(0, limit) : pool;
  const scored: { tool: ToolDefinition; score: number; index: number }[] = [];
  pool.forEach((tool, index) => {
    let total = 0;
    for (const token of tokens) {
      const s = scoreToken(tool, token);
      if (s === 0) return;
      total += s;
    }
    if (tool.popular) total += 1;
    scored.push({ tool, score: total, index });
  });
  scored.sort((a, b) => b.score - a.score || a.index - b.index);
  const out = scored.map((s) => s.tool);
  return limit ? out.slice(0, limit) : out;
}

/** Popular tools, optionally scoped to a category. */
export function getPopularTools(limit = 8, categoryId?: CategoryId): ToolDefinition[] {
  const pool = categoryId ? getToolsByCategory(categoryId) : TOOLS_REGISTRY;
  return pool.filter((t) => t.popular).slice(0, limit);
}

/** Resolve a list of ids to tools, silently dropping any that do not exist. */
export function resolveTools(ids: string[]): ToolDefinition[] {
  return ids.map((id) => getToolById(id)).filter((t): t is ToolDefinition => Boolean(t));
}

/** Category id for a pathname such as /tool/pdf-merge or /category/pdf, else undefined. */
export function categoryForPath(pathname: string): CategoryId | undefined {
  const cat = /^\/category\/([^/]+)/.exec(pathname);
  if (cat) return getCategoryById(decodeURIComponent(cat[1]))?.id;
  const tool = /^\/tool\/([^/]+)/.exec(pathname);
  if (tool) return getToolById(decodeURIComponent(tool[1]))?.category;
  return undefined;
}
