import { createElement, lazy, type ComponentType } from 'react';
import type { CategoryId, ToolDefinition } from '../../types/tool';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Loader = () => Promise<{ default: ComponentType<any> }>;

const make = (load: Loader, props: Record<string, unknown>) =>
  lazy(async () => {
    const C = (await load()).default;
    return { default: () => createElement(C, props) };
  });

type Spec = [id: string, name: string, description: string, category: CategoryId, icon: string, tags: string[]];
const ex = (s: Spec, load: Loader, props: Record<string, unknown> = {}, files?: { ext?: string[]; mime?: string[] }): ToolDefinition => ({
  id: s[0],
  name: s[1],
  description: s[2],
  category: s[3],
  iconName: s[4],
  route: `/tool/${s[0]}`,
  tags: s[5],
  status: 'implemented',
  ...(files ? { acceptsFiles: true, acceptedExtensions: files.ext, acceptedMimeTypes: files.mime } : {}),
  component: make(load, props),
});

const css: Loader = () => import('../../tools/design/CssGenTool');
const dcalc: Loader = () => import('../../tools/design/DesignCalcTool');
const calc: Loader = () => import('../../tools/utilities/CalcSpecTool');
const timec: Loader = () => import('../../tools/utilities/TimeCalcTool');
const timer: Loader = () => import('../../tools/utilities/TimerTool');
const words: Loader = () => import('../../tools/utilities/NumberWordsTool');
const rnd: Loader = () => import('../../tools/utilities/RandomTool');
const aud: Loader = () => import('../../tools/utilities/AudioGenTool');
const doc: Loader = () => import('../../tools/business/DocGenTool');
const rg: Loader = () => import('../../tools/security/RandomGenTool');
const enc: Loader = () => import('../../tools/security/EncryptTool');
const ft: Loader = () => import('../../tools/files/FileToolkit');
const svg: Loader = () => import('../../tools/design/SvgTool');
const soc: Loader = () => import('../../tools/social/SocialUtilTools').then((m) => ({ default: m.SocialImageResizer }));
const thread: Loader = () => import('../../tools/social/SocialUtilTools').then((m) => ({ default: m.ThreadSplitter }));
const lbf: Loader = () => import('../../tools/social/SocialUtilTools').then((m) => ({ default: m.LineBreakFormatter }));
const IMG = { mime: ['image/*'], ext: ['.png', '.jpg', '.jpeg', '.webp', '.gif', '.avif', '.bmp'] };
const SVGF = { ext: ['.svg'], mime: ['image/svg+xml'] };

const tools: ToolDefinition[] = [
  // ---------- Design ----------
  ex(['shadow-generator', 'CSS Box Shadow Generator', 'Design box-shadows with live preview and copy the CSS.', 'design', 'Layers', ['box-shadow', 'css', 'shadow', 'elevation']], css, { mode: 'shadow' }),
  ex(['border-radius-generator', 'Border Radius Generator', 'Set each corner radius visually and copy the border-radius CSS.', 'design', 'Sliders', ['border-radius', 'css', 'corners', 'rounded']], css, { mode: 'radius' }),
  ex(['text-shadow-generator', 'Text Shadow Generator', 'Create text-shadow effects with live preview and CSS output.', 'design', 'Type', ['text-shadow', 'css', 'glow']], css, { mode: 'text-shadow' }),
  ex(['glassmorphism-generator', 'Glassmorphism Generator', 'Frosted-glass CSS with backdrop-filter blur and transparency.', 'design', 'Sparkles', ['glass', 'blur', 'backdrop-filter', 'css']], css, { mode: 'glass' }),
  ex(['neumorphism-generator', 'Neumorphism Generator', 'Soft UI raised, pressed and flat shadows from a base color.', 'design', 'Layers', ['neumorphism', 'soft ui', 'css', 'shadow']], css, { mode: 'neumorphism' }),
  ex(['neo-brutalism-generator', 'Neo-Brutalism Generator', 'Bold borders and hard offset shadows in pure CSS.', 'design', 'Layers', ['brutalism', 'css', 'hard shadow']], css, { mode: 'brutalism' }),
  ex(['css-button-generator', 'CSS Button Generator', 'Solid, outline, soft and gradient buttons with copy-ready CSS.', 'design', 'Wand2', ['button', 'css', 'ui']], css, { mode: 'button' }),
  ex(['css-blob-generator', 'CSS Blob Generator', 'Random organic blob shapes as a clip-path with a seed.', 'design', 'PenTool', ['blob', 'shape', 'clip-path', 'svg']], css, { mode: 'blob' }),
  ex(['css-clamp-generator', 'CSS clamp() Generator', 'Fluid typography and spacing: min, max and viewport range to clamp().', 'design', 'Ruler', ['clamp', 'fluid', 'responsive', 'typography']], css, { mode: 'clamp' }),
  ex(['css-pattern-generator', 'CSS Pattern Generator', 'Dots, grids, stripes, checkers and more as pure CSS backgrounds.', 'design', 'Palette', ['pattern', 'background', 'css']], css, { mode: 'pattern' }),
  ex(['mesh-gradient-generator', 'Mesh Gradient Generator', 'Layered radial gradients for rich mesh-style backgrounds.', 'design', 'Palette', ['mesh', 'gradient', 'background', 'css']], css, { mode: 'mesh' }),
  ex(['px-rem-converter', 'px to rem / em Converter', 'Convert pixels to rem and em with a custom root font size.', 'design', 'Ruler', ['px', 'rem', 'em', 'css units']], dcalc, { mode: 'px-rem' }),
  ex(['viewport-unit-calculator', 'Viewport Unit Calculator', 'Convert px to vw, vh, vmin and vmax for any viewport size.', 'design', 'Ruler', ['vw', 'vh', 'viewport', 'css units']], dcalc, { mode: 'viewport' }),
  ex(['grid-8px-calculator', '8px Grid Calculator', 'Snap sizes to an 8px (or custom) spacing grid.', 'design', 'Columns3', ['8px grid', 'spacing', 'design system']], dcalc, { mode: 'grid8' }),
  ex(['golden-ratio-calculator', 'Golden Ratio Calculator', 'Split any length by the golden ratio (1.618).', 'design', 'Scale', ['golden ratio', 'phi', 'layout']], dcalc, { mode: 'golden' }),
  ex(['type-scale-generator', 'Type Scale Generator', 'Modular type scale with CSS variables from a base size and ratio.', 'design', 'Type', ['type scale', 'typography', 'modular scale']], dcalc, { mode: 'typescale' }),
  ex(['dpi-print-size-calculator', 'DPI & Print Size Calculator', 'Print size from pixels and DPI, plus pixels needed for a paper size.', 'design', 'Ruler', ['dpi', 'print', 'resolution', 'ppi']], dcalc, { mode: 'dpi' }),
  ex(['color-blindness-simulator', 'Color Blindness Simulator', 'See an image as protanopia, deuteranopia, tritanopia or achromatopsia viewers do.', 'design', 'EyeOff', ['accessibility', 'color blind', 'a11y']], () => import('../../tools/design/ColorBlindTool'), {}, IMG),
  ex(['noise-texture-generator', 'Noise Texture Generator', 'Generate seamless grain and noise PNG textures.', 'design', 'Sparkles', ['noise', 'grain', 'texture', 'png']], () => import('../../tools/design/NoiseTextureTool')),
  ex(['svg-viewer', 'SVG Viewer', 'Paste or open an SVG and preview it on checker, light or dark backgrounds.', 'design', 'FileImage', ['svg', 'viewer', 'preview']], svg, { mode: 'viewer' }, SVGF),
  ex(['svg-optimizer', 'SVG Optimizer', 'Shrink SVGs: strip comments, metadata and editor data, round numbers.', 'design', 'Minimize2', ['svg', 'optimize', 'minify', 'compress']], svg, { mode: 'optimizer' }, SVGF),
  ex(['svg-inspector', 'SVG Inspector', 'Inspect SVG dimensions, elements, colors, ids and safety warnings.', 'design', 'Search', ['svg', 'inspect', 'analyze']], svg, { mode: 'inspector' }, SVGF),

  // ---------- Utilities: time ----------
  ex(['stopwatch', 'Online Stopwatch', 'Precise stopwatch with lap times.', 'utilities', 'Clock', ['stopwatch', 'timer', 'laps']], timer, { mode: 'stopwatch' }),
  ex(['countdown-timer', 'Countdown Timer', 'Countdown from any hours, minutes and seconds with an alarm.', 'utilities', 'Clock', ['countdown', 'timer', 'alarm']], timer, { mode: 'countdown' }),
  ex(['pomodoro-timer', 'Pomodoro Timer', 'Focus and break cycles with a long break every 4 rounds.', 'utilities', 'Clock', ['pomodoro', 'focus', 'productivity']], timer, { mode: 'pomodoro' }),
  ex(['time-zone-converter', 'Time Zone Converter', 'Convert a date and time across multiple time zones, DST aware.', 'utilities', 'Clock', ['timezone', 'world clock', 'meeting planner']], timec, { mode: 'timezone' }),
  ex(['working-days-calculator', 'Working Days Calculator', 'Count business days between two dates with holidays and custom weekends.', 'utilities', 'Calendar', ['business days', 'workdays', 'holidays']], timec, { mode: 'workdays' }),
  ex(['add-subtract-days', 'Add / Subtract Days Calculator', 'Add or subtract days, weeks, months, years or business days from a date.', 'utilities', 'Calendar', ['date', 'add days', 'date math']], timec, { mode: 'add-days' }),
  ex(['age-calculator', 'Age Calculator', 'Exact age in years, months and days, plus the next birthday.', 'utilities', 'Calendar', ['age', 'birthday', 'date of birth']], timec, { mode: 'age' }),
  ex(['time-duration-calculator', 'Time Duration Calculator', 'Add and subtract durations like 1:30, 2h 15m and 45s.', 'utilities', 'Clock', ['duration', 'hours', 'time math']], timec, { mode: 'duration' }),

  // ---------- Utilities: health / money ----------
  ex(['bmi-calculator', 'BMI Calculator', 'Body mass index in metric or imperial units.', 'utilities', 'Activity', ['bmi', 'health', 'weight']], calc, { preset: 'bmi' }),
  ex(['calorie-calculator', 'Calorie Calculator (TDEE)', 'Daily calories from BMR and activity level (Mifflin-St Jeor).', 'utilities', 'Activity', ['calories', 'tdee', 'bmr', 'diet']], calc, { preset: 'tdee' }),
  ex(['tip-calculator', 'Tip Calculator', 'Tip and per-person split for any bill.', 'utilities', 'DollarSign', ['tip', 'split bill', 'restaurant']], calc, { preset: 'tip' }),
  ex(['discount-calculator', 'Discount Calculator', 'Sale price, savings and stacked discounts with tax.', 'utilities', 'Percent', ['discount', 'sale', 'percent off']], calc, { preset: 'discount' }),
  ex(['percentage-change-calculator', 'Percentage Change Calculator', 'Percent increase or decrease between two values.', 'utilities', 'TrendingUp', ['percent change', 'increase', 'decrease']], calc, { preset: 'pct-change' }),
  ex(['ratio-calculator', 'Ratio Calculator', 'Solve A:B = C:D and simplify ratios.', 'utilities', 'Scale', ['ratio', 'proportion', 'simplify']], calc, { preset: 'ratio' }),
  ex(['fuel-cost-calculator', 'Fuel Cost Calculator', 'Trip fuel cost from distance, consumption and price.', 'utilities', 'Gauge', ['fuel', 'trip', 'petrol', 'gas']], calc, { preset: 'fuel-cost' }),
  ex(['electricity-cost-calculator', 'Electricity Cost Calculator', 'Appliance running cost per day, month and year.', 'utilities', 'Gauge', ['electricity', 'kwh', 'power bill']], calc, { preset: 'electricity-cost' }),
  ex(['running-pace-calculator', 'Running Pace Calculator', 'Pace per km and mile, speed and race finish predictions.', 'utilities', 'Activity', ['pace', 'running', 'marathon', 'speed']], calc, { preset: 'pace' }),

  // ---------- Utilities: converters / random / audio ----------
  ex(['roman-numeral-converter', 'Roman Numeral Converter', 'Convert numbers to Roman numerals and back (1-3999).', 'utilities', 'Hash', ['roman', 'numerals', 'convert']], words, { mode: 'roman' }),
  ex(['number-to-words', 'Number to Words Converter', 'Spell out any number in English, western or Indian system.', 'utilities', 'TextQuote', ['number to words', 'spell number']], words, { mode: 'number-words' }),
  ex(['amount-in-words', 'Amount in Words (Cheque Writer)', 'Write currency amounts in words for cheques and invoices.', 'utilities', 'DollarSign', ['cheque', 'check', 'amount in words', 'currency']], words, { mode: 'amount-words' }),
  ex(['random-name-generator', 'Random Name Generator', 'Generate random full names for testing and mock data.', 'utilities', 'Sparkles', ['random', 'names', 'mock data']], rnd, { mode: 'name' }),
  ex(['random-color-generator', 'Random Color Generator', 'Random hex colors with lock and copy.', 'utilities', 'Palette', ['random', 'color', 'hex']], rnd, { mode: 'color' }),
  ex(['random-picker', 'Random Picker', 'Pick random winners from a list.', 'utilities', 'Sparkles', ['random', 'picker', 'raffle', 'giveaway']], rnd, { mode: 'picker' }),
  ex(['dice-roller', 'Dice Roller', 'Roll any number of d4 to d100 dice with a modifier.', 'utilities', 'Sparkles', ['dice', 'd20', 'random', 'tabletop']], rnd, { mode: 'dice' }),
  ex(['coin-flip', 'Coin Flip', 'Flip a coin and keep a heads/tails tally.', 'utilities', 'Sparkles', ['coin', 'flip', 'random']], rnd, { mode: 'coin' }),
  ex(['tone-generator', 'Tone Generator', 'Play a sine, square, saw or triangle tone at any frequency.', 'utilities', 'Music', ['tone', 'frequency', 'oscillator', 'audio']], aud, { mode: 'tone' }),
  ex(['noise-generator', 'White / Pink / Brown Noise', 'Play or download white, pink and brown noise.', 'utilities', 'Music', ['white noise', 'pink noise', 'brown noise', 'sleep']], aud, { mode: 'noise' }),
  ex(['metronome', 'Metronome', 'Accurate metronome with BPM and accented downbeat.', 'utilities', 'Music', ['metronome', 'bpm', 'tempo', 'music']], aud, { mode: 'metronome' }),

  // ---------- Business ----------
  ex(['receipt-generator', 'Receipt Generator', 'Create a PDF payment receipt.', 'business', 'Receipt', ['receipt', 'pdf', 'payment']], doc, { preset: 'receipt' }),
  ex(['quote-generator', 'Quote / Estimate Generator', 'Create a PDF quotation or estimate.', 'business', 'FileText', ['quote', 'estimate', 'quotation', 'pdf']], doc, { preset: 'quote' }),
  ex(['purchase-order-generator', 'Purchase Order Generator', 'Create a PDF purchase order.', 'business', 'FileText', ['purchase order', 'po', 'pdf']], doc, { preset: 'purchase-order' }),
  ex(['proforma-invoice-generator', 'Proforma Invoice Generator', 'Create a PDF proforma invoice.', 'business', 'FileText', ['proforma', 'invoice', 'pdf']], doc, { preset: 'proforma' }),
  ex(['credit-note-generator', 'Credit Note Generator', 'Create a PDF credit note with negative totals.', 'business', 'FileText', ['credit note', 'refund', 'pdf']], doc, { preset: 'credit-note' }),
  ex(['packing-slip-generator', 'Packing Slip Generator', 'Create a PDF packing slip (no prices).', 'business', 'FileText', ['packing slip', 'shipping', 'pdf']], doc, { preset: 'packing-slip' }),
  ex(['simple-bill-generator', 'Simple Bill Generator', 'Create a quick PDF bill.', 'business', 'Receipt', ['bill', 'pdf', 'invoice']], doc, { preset: 'bill' }),
  ex(['commission-calculator', 'Commission Calculator', 'Sales commission with base salary and deal split.', 'business', 'DollarSign', ['commission', 'sales', 'earnings']], calc, { preset: 'commission' }),
  ex(['revenue-calculator', 'Revenue & Profit Calculator', 'Revenue, profit, margin and break-even units.', 'business', 'TrendingUp', ['revenue', 'profit', 'margin', 'break-even']], calc, { preset: 'revenue' }),
  ex(['roas-calculator', 'ROAS Calculator', 'Return on ad spend and ROI.', 'business', 'TrendingUp', ['roas', 'ads', 'marketing']], calc, { preset: 'roas' }),
  ex(['ctr-calculator', 'CTR Calculator', 'Click-through rate from clicks and impressions.', 'business', 'Percent', ['ctr', 'click-through', 'marketing']], calc, { preset: 'ctr' }),
  ex(['cpm-calculator', 'CPM Calculator', 'Cost per thousand impressions.', 'business', 'DollarSign', ['cpm', 'impressions', 'ads']], calc, { preset: 'cpm' }),
  ex(['cpc-calculator', 'CPC Calculator', 'Cost per click.', 'business', 'DollarSign', ['cpc', 'clicks', 'ads']], calc, { preset: 'cpc' }),
  ex(['conversion-rate-calculator', 'Conversion Rate Calculator', 'Conversion rate and cost per conversion.', 'business', 'Percent', ['conversion', 'cro', 'marketing']], calc, { preset: 'conversion' }),
  ex(['vat-calculator', 'VAT Calculator', 'Add or remove VAT from any amount.', 'business', 'Percent', ['vat', 'tax', 'invoice']], calc, { preset: 'vat' }),
  ex(['gst-calculator', 'GST Calculator', 'Add or remove GST, with CGST/SGST split.', 'business', 'Percent', ['gst', 'tax', 'india']], calc, { preset: 'gst' }),
  ex(['sales-tax-calculator', 'Sales Tax Calculator', 'Add or remove sales tax from any amount.', 'business', 'Percent', ['sales tax', 'tax']], calc, { preset: 'sales-tax' }),
  ex(['mortgage-calculator', 'Mortgage Calculator', 'Monthly mortgage payment with tax, insurance and total interest.', 'business', 'Calculator', ['mortgage', 'home loan', 'payment']], calc, { preset: 'mortgage' }),
  ex(['freelance-rate-calculator', 'Freelance Rate Calculator', 'Hourly and daily rate from income goals, expenses and tax.', 'business', 'Briefcase', ['freelance', 'hourly rate', 'pricing']], calc, { preset: 'freelance' }),
  ex(['contact-qr-generator', 'Contact QR Code (vCard)', 'Create a vCard QR code and .vcf file for your contact details.', 'business', 'QrCode', ['vcard', 'qr', 'contact', 'business card']], () => import('../../tools/business/ContactQrTool')),

  // ---------- Security ----------
  ex(['passphrase-generator', 'Passphrase Generator', 'Memorable multi-word passphrases from Web Crypto randomness.', 'security', 'KeyRound', ['passphrase', 'diceware', 'password']], rg, { mode: 'passphrase' }),
  ex(['pin-generator', 'PIN Generator', 'Random numeric PINs that avoid obvious patterns.', 'security', 'KeyRound', ['pin', 'random', 'code']], rg, { mode: 'pin' }),
  ex(['random-string-generator', 'Random String Generator', 'Random strings from selectable character sets.', 'security', 'Hash', ['random', 'string', 'token']], rg, { mode: 'string' }),
  ex(['random-hex-generator', 'Random Hex Generator', 'Cryptographically random hex strings.', 'security', 'Hash', ['hex', 'random', 'token']], rg, { mode: 'hex' }),
  ex(['random-base64-generator', 'Random Base64 Generator', 'Random bytes encoded as Base64 or URL-safe Base64.', 'security', 'Hash', ['base64', 'random', 'secret']], rg, { mode: 'base64' }),
  ex(['totp-generator', '2FA / TOTP Code Generator', 'Generate TOTP codes from a Base32 secret (RFC 6238) with an otpauth QR.', 'security', 'Shield', ['totp', '2fa', 'authenticator', 'otp']], () => import('../../tools/security/TotpTool')),
  ex(['key-pair-generator', 'Key Pair Generator', 'Generate RSA, ECDSA or Ed25519 key pairs and export PEM.', 'security', 'FileKey', ['rsa', 'ecdsa', 'ed25519', 'pem', 'keypair']], () => import('../../tools/security/KeyPairTool')),
  ex(['text-encrypt-decrypt', 'Encrypt / Decrypt Text', 'AES-256-GCM text encryption with a password, fully offline.', 'security', 'Lock', ['encrypt', 'decrypt', 'aes', 'password']], enc, { mode: 'text' }),
  ex(['file-encrypt-decrypt', 'Encrypt / Decrypt File', 'AES-256-GCM file encryption with a password, fully offline.', 'security', 'Lock', ['encrypt', 'decrypt', 'aes', 'file']], enc, { mode: 'file' }, {}),

  // ---------- Files ----------
  ex(['hex-viewer', 'Hex Viewer', 'Inspect any file as hex and ASCII with search.', 'files', 'Binary', ['hex', 'binary', 'bytes', 'viewer']], ft, { mode: 'hex' }, {}),
  ex(['batch-rename', 'Batch File Rename', 'Rename many files with patterns, find/replace and numbering, then download a ZIP.', 'files', 'FilePlus2', ['rename', 'batch', 'files']], ft, { mode: 'rename' }, {}),
  ex(['duplicate-file-finder', 'Duplicate File Finder', 'Find identical files by SHA-256 content hash.', 'files', 'CopyCheck', ['duplicate', 'hash', 'cleanup']], ft, { mode: 'duplicates' }, {}),
  ex(['file-compare', 'File Compare', 'Byte-for-byte comparison of two files.', 'files', 'FileDiff', ['compare', 'diff', 'binary']], ft, { mode: 'compare' }),
  ex(['mime-type-lookup', 'MIME Type Lookup', 'Look up MIME types by file extension or the reverse.', 'files', 'Search', ['mime', 'content-type', 'extension']], ft, { mode: 'mime' }),
  ex(['file-size-analyzer', 'File Size Analyzer', 'See which files and types use the most space.', 'files', 'Gauge', ['size', 'storage', 'analyzer']], ft, { mode: 'size' }, {}),
  ex(['file-type-detector', 'File Type Detector', 'Detect real file types from magic bytes and flag wrong extensions.', 'files', 'FileKey', ['magic bytes', 'file type', 'signature']], ft, { mode: 'detect' }, {}),

  // ---------- Social ----------
  ex(['social-image-resizer', 'Social Media Image Resizer', 'Resize images for Instagram, X, LinkedIn, Facebook, YouTube and more.', 'social', 'Crop', ['social', 'resize', 'instagram', 'banner']], soc, { group: 'all' }, IMG),
  ex(['instagram-image-resizer', 'Instagram Image Resizer', 'Post, portrait and story sizes with focus control.', 'social', 'Crop', ['instagram', 'story', 'reel', 'resize']], soc, { group: 'instagram' }, IMG),
  ex(['youtube-thumbnail-resizer', 'YouTube Thumbnail & Banner Resizer', 'Exact YouTube thumbnail and channel banner dimensions.', 'social', 'Crop', ['youtube', 'thumbnail', 'banner']], soc, { group: 'youtube' }, IMG),
  ex(['og-image-resizer', 'Open Graph Image Resizer', 'Make 1200x630 link preview images.', 'social', 'Crop', ['og', 'open graph', 'link preview', 'meta image']], soc, { group: 'og' }, IMG),
  ex(['x-image-resizer', 'X (Twitter) Image Resizer', 'Post and header image sizes for X.', 'social', 'Crop', ['twitter', 'x', 'header']], soc, { group: 'x' }, IMG),
  ex(['linkedin-image-resizer', 'LinkedIn Image Resizer', 'Post and banner sizes for LinkedIn.', 'social', 'Crop', ['linkedin', 'banner']], soc, { group: 'linkedin' }, IMG),
  ex(['profile-picture-resizer', 'Profile Picture Resizer', 'Crop any photo to a square 400x400 avatar.', 'social', 'Crop', ['avatar', 'profile', 'square']], soc, { group: 'profile' }, IMG),
  ex(['thread-splitter', 'Thread Splitter', 'Split long text into numbered posts for X, Bluesky, Mastodon and more.', 'social', 'Split', ['thread', 'tweet', 'split', 'character limit']], thread),
  ex(['line-break-formatter', 'Line Break Formatter', 'Remove, add or convert line breaks in text.', 'social', 'AlignLeft', ['line breaks', 'newline', 'format text']], lbf),
];

export default tools;
