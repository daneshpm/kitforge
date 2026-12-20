export interface GuideSection {
  h2: string;
  body: string[];
  list?: string[];
}

export interface Guide {
  slug: string;
  title: string; // SEO <title> (without site suffix)
  description: string;
  h1: string;
  tag: string;
  toolIds: string[];
  intro: string;
  sections: GuideSection[];
  faq: { q: string; a: string }[];
}

export const GUIDES_UPDATED = '2026-12-20';

export const GUIDES: Guide[] = [
  {
    slug: 'how-to-merge-pdf-files-without-uploading',
    title: 'How to Merge PDF Files Without Uploading Them (Free)',
    description: 'Combine several PDFs into one file without sending them to a server. Step-by-step guide to merging, reordering and downloading PDFs privately in your browser.',
    h1: 'How to merge PDF files without uploading them',
    tag: 'PDF',
    toolIds: ['pdf-merge', 'pdf-reorder-pages', 'pdf-compress'],
    intro:
      'Most online PDF mergers ask you to upload your documents to their server. That is fine for a public brochure, but not for contracts, invoices, ID scans or anything confidential. This guide shows how to merge PDFs entirely inside your browser, so the files never leave your computer.',
    sections: [
      {
        h2: 'Why avoid uploading PDFs to merge them',
        body: [
          'When you upload a file to a web service, a copy exists on someone else\'s machine, even if only for a short time. You are trusting their retention policy, their security and their staff. For personal or business documents, the simplest protection is not to send the file at all.',
          'A browser-based merger reads the files with your own device\'s memory and writes the combined PDF back to your downloads folder. No account is needed and nothing is transmitted.',
        ],
      },
      {
        h2: 'Step by step: merge PDFs in your browser',
        body: ['Open the PDF Merger tool and follow these steps.'],
        list: [
          'Drop two or more PDF files onto the page, or click to choose them.',
          'Drag the files into the order you want. The first file becomes the first pages of the result.',
          'Click merge.',
          'Download the combined file, which is saved as merged-document.pdf.',
        ],
      },
      {
        h2: 'Tips for a clean result',
        body: [
          'Name your files so they sort naturally (01-cover.pdf, 02-contract.pdf) before you add them; it saves reordering.',
          'If one file is password-protected, remove the password in the original application first. Locked PDFs cannot be combined.',
          'If the merged file is too large to email, run it through a PDF compressor afterwards. Note that compression can turn pages into images, so keep your original if you still need selectable text.',
          'If a page ended up in the wrong place, use the page reorder tool on the merged file instead of starting over.',
        ],
      },
      {
        h2: 'Does merging reduce quality?',
        body: [
          'Merging copies the existing pages into a new document, so text, images and vector graphics are carried over as they are. You should not see any loss in quality.',
        ],
      },
    ],
    faq: [
      { q: 'Is there a limit on how many PDFs I can merge?', a: 'There is no fixed limit. The practical limit is your device memory, so very large files may be slow on older phones.' },
      { q: 'Can I merge PDFs on my phone?', a: 'Yes. The tool works in a mobile browser. For big files a laptop is more comfortable.' },
      { q: 'Will the bookmarks and links survive?', a: 'Page content is preserved, but document-level features such as bookmarks may not be carried over into the merged file.' },
    ],
  },
  {
    slug: 'how-to-compress-a-pdf-for-email',
    title: 'How to Compress a PDF for Email (Free, No Upload)',
    description: 'Make a large PDF small enough to email. Learn what makes PDFs big, how compression works, and how to shrink a PDF in your browser without uploading it.',
    h1: 'How to compress a PDF so it fits in an email',
    tag: 'PDF',
    toolIds: ['pdf-compress', 'pdf-size-analyzer', 'pdf-split'],
    intro:
      'Many email services limit attachments to roughly 20 to 25 MB, and recipients often have stricter limits. If your PDF bounces or will not upload to a form, you need to make it smaller. Here is how to do it and what to expect.',
    sections: [
      {
        h2: 'What makes a PDF large',
        body: [
          'Text and vector graphics take very little space. PDFs get big because of images: scans, photos and screenshots. A 10-page scan at high resolution can easily exceed 20 MB, while 100 pages of typed text may be under 1 MB.',
          'You can find out what is taking the space with the PDF Size Analyzer, which breaks the file down into images, fonts and other content.',
        ],
      },
      {
        h2: 'Step by step: compress a PDF',
        body: ['Open the PDF Compressor and:'],
        list: [
          'Drop your PDF onto the tool.',
          'Choose the JPEG quality and the render scale. Start with the defaults and lower the quality only if the file is still too big.',
          'Click Compress PDF and wait for the progress to finish.',
          'Compare the new size with the original and download the result.',
        ],
      },
      {
        h2: 'What compression does to your PDF',
        body: [
          'For image-heavy PDFs the tool re-draws each page and saves it as a JPEG, which can reduce the size dramatically. The trade-off is that the text on those pages becomes part of the picture and is no longer selectable or searchable.',
          'For PDFs that are mostly text, rasterising would make the file bigger, so the tool falls back to a lossless clean-up that keeps text selectable. If the file is already as small as it can get, it tells you so and leaves your original untouched.',
          'Because of this, always keep your original file and send the compressed copy.',
        ],
      },
      {
        h2: 'If it is still too big',
        body: ['Try these options in order:'],
        list: [
          'Lower the JPEG quality or the render scale and compress again.',
          'Split the PDF into two parts and send them separately.',
          'Remove pages you do not need.',
          'Share a download link from a cloud drive instead of attaching the file.',
        ],
      },
    ],
    faq: [
      { q: 'Will compression make my text blurry?', a: 'On image-heavy PDFs, text is stored as part of the page image, so very low quality or scale settings can look soft. Keep the quality high enough that small text stays readable.' },
      { q: 'Why did my PDF not get smaller?', a: 'If it is mostly text or already optimised there is little to remove. The tool will say so rather than give you a bigger file.' },
      { q: 'Is the PDF uploaded to compress it?', a: 'No. Compression runs in your browser and the file is not sent anywhere.' },
    ],
  },
  {
    slug: 'how-to-compress-images-without-losing-quality',
    title: 'How to Compress Images Without Losing Quality (JPG, PNG, WebP)',
    description: 'Reduce image file size for websites and email while keeping them sharp. Learn when to use JPG, PNG or WebP and what quality setting to choose.',
    h1: 'How to compress images without visibly losing quality',
    tag: 'Images',
    toolIds: ['image-compressor', 'image-converter', 'image-resizer'],
    intro:
      'Large images slow down websites, fill up inboxes and eat storage. The good news is that most photos can be made far smaller with differences you will not notice. This guide explains how, and how to pick the right settings.',
    sections: [
      {
        h2: 'Lossy versus lossless',
        body: [
          'Lossless compression shrinks a file without changing a single pixel. Lossy compression throws away detail the eye is unlikely to miss, giving much smaller files. JPG and WebP are usually lossy; PNG is lossless.',
          'For photographs, lossy compression at a sensible quality is the right choice. For screenshots, logos and graphics with sharp edges or transparency, PNG or WebP is better.',
        ],
      },
      {
        h2: 'Step by step with the Image Compressor',
        body: ['The Image Compressor handles PNG, JPEG and WebP and works on many files at once.'],
        list: [
          'Drop one or more images onto the tool.',
          'Set the quality. A value around 70 to 80 is a good starting point for photos.',
          'Optionally set a maximum width or height. Resizing is often the biggest saving of all.',
          'Compare the before and after sizes, then download the files, or all of them as one ZIP.',
        ],
      },
      {
        h2: 'Which format should you use?',
        body: [],
        list: [
          'JPG: best for photos, supported everywhere, no transparency.',
          'PNG: best for screenshots, logos and anything needing transparency; larger files.',
          'WebP: usually the smallest file for the same look, supports transparency, and is supported by current browsers.',
        ],
      },
      {
        h2: 'Resize first, then compress',
        body: [
          'A photo straight from a phone may be 4000 pixels wide, while a web page might show it at 800. Shrinking the pixel dimensions with the Image Resizer before compressing often cuts the file size by more than quality tweaks alone, and loses nothing you would actually see.',
        ],
      },
    ],
    faq: [
      { q: 'What quality setting should I use?', a: 'Start near 80 for photos and lower it until you notice a change, then step back up a little.' },
      { q: 'Can I compress PNG without losing quality?', a: 'PNG itself is lossless, so savings are modest. Converting to WebP, or reducing the pixel dimensions, usually saves far more.' },
      { q: 'Are my pictures uploaded?', a: 'No. Compression happens in your browser, so the images stay on your device.' },
    ],
  },
  {
    slug: 'how-to-split-a-pdf-into-separate-pages',
    title: 'How to Split a PDF Into Separate Pages or Extract Pages (Free)',
    description: 'Split a PDF into individual pages, pull out a page range, or delete the pages you do not need. Free, private and done in your browser.',
    h1: 'How to split a PDF into separate pages',
    tag: 'PDF',
    toolIds: ['pdf-split', 'pdf-extract-pages', 'pdf-delete-pages'],
    intro:
      'Sometimes you only need part of a PDF: a single invoice from a statement, one chapter of a report, or everything except the cover page. Here are the three ways to do it and when to use each.',
    sections: [
      {
        h2: 'Option 1: split into separate files',
        body: ['Use the PDF Splitter when you want several output files. The result can be downloaded as a ZIP of pages or ranges.'],
        list: [
          'Open the PDF Splitter and add your PDF.',
          'Choose the pages or ranges you want, written like 1-3, 7, 10-12.',
          'Split and download the file or the ZIP.',
        ],
      },
      {
        h2: 'Option 2: extract pages into one new PDF',
        body: [
          'If you want a single new PDF made of selected pages, the Extract Pages tool is the quickest route. Enter the pages you want to keep and download the result.',
        ],
      },
      {
        h2: 'Option 3: delete the pages you do not want',
        body: [
          'When it is easier to say what to remove, use Delete Pages. Enter the pages to drop and the rest are kept in order. Note that the tool will refuse to delete every page, since that would leave an empty file.',
        ],
      },
      {
        h2: 'Writing page ranges correctly',
        body: [],
        list: [
          'Use commas to separate items: 1, 4, 9.',
          'Use a dash for a range: 3-6 means pages 3, 4, 5 and 6.',
          'Combine them: 1-3, 7, 10-12.',
          'Page numbers count from the first page of the file, not the number printed on the page.',
        ],
      },
    ],
    faq: [
      { q: 'Does splitting reduce quality?', a: 'No. Pages are copied as they are, so text and images stay exactly the same.' },
      { q: 'Can I split a password-protected PDF?', a: 'Remove the password in the original application first, or the tool will ask for it where supported.' },
      { q: 'Is my document uploaded?', a: 'No. Everything is processed in your browser.' },
    ],
  },
  {
    slug: 'how-to-sign-a-pdf-for-free',
    title: 'How to Sign a PDF Online for Free (No Account, No Upload)',
    description: 'Add your signature and a date to a PDF without printing it or creating an account. A private, browser-based way to sign PDF documents.',
    h1: 'How to sign a PDF for free without printing it',
    tag: 'PDF',
    toolIds: ['pdf-sign', 'pdf-watermark', 'pdf-redact'],
    intro:
      'You do not need a paid e-signature service or a printer to return a signed form. You can draw your signature, place it on the page and download the signed PDF in a minute, all without leaving your browser.',
    sections: [
      {
        h2: 'Step by step: sign a PDF',
        body: ['Open PDF Sign & Annotate and:'],
        list: [
          'Drop the PDF onto the tool.',
          'Draw your signature in the signature box using a mouse, trackpad or finger.',
          'Choose which page it should go on. The tool defaults to the last page, which is where most signature blocks are.',
          'Add a short label such as a date, which prints just below the signature.',
          'Download the signed PDF.',
        ],
      },
      {
        h2: 'Tips for a neat signature',
        body: [
          'Draw slowly and large; the signature will be scaled down when placed. On a phone or tablet, finger or stylus input usually looks more natural than a mouse.',
          'If you are not happy with it, use Clear and draw it again before placing it.',
        ],
      },
      {
        h2: 'Is a drawn signature legally valid?',
        body: [
          'Rules differ by country and by document type. In many places a simple electronic signature is accepted for everyday agreements, but some documents need a certified digital signature or a witness. If you are unsure, check with the person or organisation asking for the signature. This guide and tool are not legal advice.',
        ],
      },
      {
        h2: 'Keeping the signed copy safe',
        body: [
          'Because the file is never uploaded, only you have the signed version until you send it. Store it somewhere private, and avoid leaving signed documents in a shared downloads folder.',
        ],
      },
    ],
    faq: [
      { q: 'Do I need to create an account?', a: 'No account or signup is needed.' },
      { q: 'Can I add a date or text as well?', a: 'Yes. The optional label field prints text just below the signature.' },
      { q: 'Will the signature be editable afterwards?', a: 'The signature becomes part of the page, so keep an unsigned copy if you may need to change it.' },
    ],
  },
  {
    slug: 'how-to-convert-jpg-to-pdf',
    title: 'How to Convert JPG to PDF Online Free (Multiple Images)',
    description: 'Turn JPG, PNG or WebP images into a single PDF. Set the page size and margins, put the images in order, and download. Private and free.',
    h1: 'How to convert JPG and other images to a PDF',
    tag: 'PDF',
    toolIds: ['image-to-pdf', 'pdf-to-image', 'image-compressor'],
    intro:
      'Scanned receipts, photographed documents and screenshots are easier to share as one PDF than as a pile of pictures. Here is how to combine images into a single, tidy PDF.',
    sections: [
      {
        h2: 'Step by step: images to PDF',
        body: ['Open the Image to PDF tool and:'],
        list: [
          'Add your JPG, PNG or WebP images. WebP files are converted automatically.',
          'Arrange them in the order they should appear; each image becomes one page.',
          'Choose the page size: A4, Letter, or Fit to Image, which makes each page match its picture plus the margin.',
          'Set the margin if you want white space around each image.',
          'Create the PDF and download it as images-combined.pdf.',
        ],
      },
      {
        h2: 'Choosing a page size',
        body: [
          'Use A4 or Letter if the PDF will be printed or submitted to an office. Landscape images are placed on a landscape sheet so they are not squashed.',
          'Use Fit to Image if you only care about keeping each picture at its natural proportions, for example for a photo album or a set of screenshots.',
        ],
      },
      {
        h2: 'Keeping the file size reasonable',
        body: [
          'A PDF made from full-resolution phone photos can be very large. Compress or resize the images first with the Image Compressor, then build the PDF. If the finished PDF is still too heavy, run it through the PDF compressor.',
        ],
      },
      {
        h2: 'Going the other way',
        body: ['Need images back out of a PDF? The PDF to Image tool renders pages as PNG or JPG at the resolution you choose.'],
      },
    ],
    faq: [
      { q: 'Can I convert several images into one PDF?', a: 'Yes. Add them all, order them, and each becomes its own page in a single file.' },
      { q: 'Does it reduce image quality?', a: 'JPEG images are embedded as they are. Other formats are embedded losslessly, so the size of the PDF reflects the size of your images.' },
      { q: 'Are my images uploaded?', a: 'No. Everything is built in your browser.' },
    ],
  },
  {
    slug: 'how-to-format-and-validate-json',
    title: 'How to Format and Validate JSON (and Fix Common Errors)',
    description: 'Pretty-print, minify and validate JSON, and learn the most common JSON syntax errors and how to fix them. Free online formatter that never sends your data anywhere.',
    h1: 'How to format and validate JSON, and fix common errors',
    tag: 'Developer',
    toolIds: ['json-formatter', 'json-minifier', 'json-csv-converter'],
    intro:
      'JSON is the everyday language of APIs and config files, and a single misplaced comma can break it. A formatter makes JSON readable and a validator tells you exactly where it is wrong. Here is how to use them and what the errors usually mean.',
    sections: [
      {
        h2: 'Format (pretty-print) JSON',
        body: ['Open the JSON Formatter and paste your data. Choose pretty-print to add indentation and line breaks so nested objects are easy to read. If the JSON is invalid, the tool reports the problem with its position instead of producing output.'],
      },
      {
        h2: 'Minify JSON',
        body: ['Minifying removes all unnecessary whitespace so the text is as small as possible, which is handy for sending over a network or embedding in code. Use the minify option or the JSON Minifier. The data is unchanged; only the spacing differs.'],
      },
      {
        h2: 'The most common JSON errors',
        body: ['If validation fails, check for these first:'],
        list: [
          'Trailing comma: a comma after the last item in an object or array is not allowed in JSON.',
          'Single quotes: JSON requires double quotes around strings and keys.',
          'Unquoted keys: {name: "A"} is JavaScript, not JSON; it must be {"name": "A"}.',
          'Comments: JSON does not allow // or /* */ comments.',
          'Missing or extra brackets: every { and [ must be closed.',
          'Invalid values: undefined, NaN and Infinity are not valid JSON.',
        ],
      },
      {
        h2: 'Sort keys for easier comparison',
        body: ['Sorting keys alphabetically gives two JSON files the same ordering, which makes differences much easier to spot when you compare them in a diff tool.'],
      },
      {
        h2: 'Is it safe to paste real data?',
        body: ['The formatter runs entirely in your browser, so what you paste is not sent to a server. Even so, avoid pasting live secrets such as production API keys into any tool you do not control.'],
      },
    ],
    faq: [
      { q: 'What is the difference between formatting and minifying?', a: 'Formatting adds indentation for people to read; minifying removes whitespace to make the text as small as possible. The data is identical either way.' },
      { q: 'Why does it say unexpected token?', a: 'The parser found a character that is not allowed at that position, usually a trailing comma, single quote or unquoted key just before the position it reports.' },
      { q: 'Can it handle large files?', a: 'It works well for typical files. Very large documents are limited by your browser memory.' },
    ],
  },
  {
    slug: 'how-to-create-a-qr-code-that-never-expires',
    title: 'How to Create a Free QR Code That Never Expires',
    description: 'Make a QR code for a link, text or Wi-Fi network without signing up. Learn why some QR codes expire, and how to download PNG or SVG for print.',
    h1: 'How to create a free QR code that never expires',
    tag: 'Utilities',
    toolIds: ['qr-generator', 'contact-qr-generator', 'barcode-generator'],
    intro:
      'You can make a QR code for a website, a text message or a Wi-Fi network in seconds, with no account. But some free QR generators quietly route your code through their own link and switch it off later. Here is how to avoid that.',
    sections: [
      {
        h2: 'Why some QR codes expire',
        body: [
          'There are two kinds of QR code. A static code contains your link or text directly, so it works for as long as the destination does. A dynamic code contains a short link that points to the generator\'s server, which then redirects to your page. If the service ends your trial or plan, the code stops working.',
          'The KitForge QR generator makes static codes: the data is encoded straight into the image, so there is nothing to expire and no account needed. The trade-off is that you cannot change the destination later without making a new code.',
        ],
      },
      {
        h2: 'Step by step: make a QR code',
        body: [],
        list: [
          'Open the QR Code Generator.',
          'Type or paste your link or text into the box. For a Wi-Fi network, enter a Wi-Fi payload in the standard form WIFI:T:WPA;S:NetworkName;P:Password;;',
          'Adjust the size, margin, error correction and the foreground and background colours if you like.',
          'Download the code as PNG or SVG.',
        ],
      },
      {
        h2: 'PNG or SVG?',
        body: [
          'Use SVG for anything printed, such as posters, packaging and business cards, because it stays sharp at any size. Use PNG for websites, social posts and slides.',
        ],
      },
      {
        h2: 'Tips so your code scans reliably',
        body: [],
        list: [
          'Keep strong contrast: dark code on a light background works best.',
          'Do not make it too small; at least about 2 cm (0.8 in) square for print.',
          'Leave a blank margin (the quiet zone) around the code.',
          'Always test with a couple of different phones before printing.',
          'Prefer a short URL; shorter content makes a simpler, easier-to-scan pattern.',
        ],
      },
    ],
    faq: [
      { q: 'Does the QR code expire?', a: 'No. A static code carries your data inside the image, so it works as long as the destination does.' },
      { q: 'Can I change the link after printing?', a: 'Not on a static code. If you need to change it later, point the code at a page you control and update that page.' },
      { q: 'Can I use it commercially?', a: 'Yes. The codes you make are yours to use, including in print.' },
    ],
  },
  {
    slug: 'how-to-decode-a-jwt-token',
    title: 'How to Decode a JWT Token (Header, Payload & Expiry)',
    description: 'Read the contents of a JSON Web Token: header, payload and expiry. Learn what each part means and why decoding is not the same as verifying.',
    h1: 'How to decode a JWT and read what is inside',
    tag: 'Developer',
    toolIds: ['jwt-decoder', 'base64-encoder', 'timestamp-converter'],
    intro:
      'A JSON Web Token (JWT) looks like a long string of random characters, but its first two parts are simply encoded JSON. Decoding one is quick and is often the first step when debugging a login or API problem.',
    sections: [
      {
        h2: 'The three parts of a JWT',
        body: ['A JWT has three sections separated by dots:'],
        list: [
          'Header: describes the token type and the signing algorithm.',
          'Payload: the claims, such as who the token is for and when it expires.',
          'Signature: proves the token was issued by someone holding the key.',
        ],
      },
      {
        h2: 'Step by step: decode a JWT',
        body: [],
        list: [
          'Copy the token (without any "Bearer " prefix).',
          'Paste it into the JWT Decoder.',
          'Read the decoded header and payload, including the expiry and issued-at times shown as dates.',
        ],
      },
      {
        h2: 'Claims worth knowing',
        body: [],
        list: [
          'exp: expiry time. If it is in the past the token is no longer valid.',
          'iat: when the token was issued.',
          'nbf: the token must not be accepted before this time.',
          'sub: the subject, usually a user ID.',
          'iss and aud: who issued the token and who it is meant for.',
        ],
      },
      {
        h2: 'Decoding is not verifying',
        body: [
          'Anyone can decode a JWT because the header and payload are only encoded, not encrypted. Decoding does not prove that the token is genuine. Verifying the signature requires the secret or public key and must be done by your server. Never trust the contents of a token on the client alone.',
          'Also remember that anything in the payload is readable by whoever holds the token, so do not put secrets in it.',
        ],
      },
      {
        h2: 'Is it safe to paste a token?',
        body: [
          'Decoding here happens locally in your browser and the token is not sent anywhere. Still, treat live production tokens like passwords: avoid sharing them and prefer test tokens when you can.',
        ],
      },
    ],
    faq: [
      { q: 'Why is my token expired?', a: 'Compare the exp claim with the current time. Times are in seconds since 1970 (Unix time); the decoder shows them as readable dates.' },
      { q: 'Can I edit and re-sign a token here?', a: 'This tool only decodes. Re-signing needs the signing key and should happen on your server.' },
      { q: 'What is Base64URL?', a: 'It is Base64 with URL-safe characters. The header and payload are Base64URL-encoded JSON.' },
    ],
  },
  {
    slug: 'how-to-resize-images-for-social-media',
    title: 'How to Resize Images for Instagram, YouTube, LinkedIn & X',
    description: 'Get social media image sizes right. Resize and crop photos for the main platforms with ready-made presets, without uploading them anywhere.',
    h1: 'How to resize images for social media',
    tag: 'Social',
    toolIds: ['image-resizer', 'image-cropper', 'image-compressor'],
    intro:
      'Every platform crops and compresses pictures differently, so an image that looks perfect on your phone can look cut off once posted. Sizing it correctly first gives you control over what people see.',
    sections: [
      {
        h2: 'Crop first, then resize',
        body: [
          'Decide the shape you need (square, portrait, landscape or banner) and crop to that aspect ratio first, then set the final pixel size. Cropping with presets such as 1:1, 16:9, 4:3 or 3:2 in the Image Cropper makes this easy, and the Image Resizer lets you set exact pixel dimensions while keeping the proportions locked.',
        ],
      },
      {
        h2: 'Step by step',
        body: [],
        list: [
          'Open the Image Cropper and choose the preset closest to your target shape.',
          'Adjust the crop area and apply it.',
          'Open the Image Resizer, enter the target width, and keep the aspect-ratio lock on.',
          'Compress the result if you need a smaller file, then download.',
        ],
      },
      {
        h2: 'Common shapes to aim for',
        body: [
          'Platforms change their recommended sizes over time, so check the current guidance before a big campaign. As a rule of thumb: square 1:1 suits profile photos and grid posts, portrait 4:5 gives more room in a feed, and landscape 16:9 suits video thumbnails and link previews.',
        ],
      },
      {
        h2: 'Keep the important part in the centre',
        body: [
          'Apps often trim the edges, especially on small previews. Keep faces, logos and text away from the borders so nothing important is cut off.',
        ],
      },
    ],
    faq: [
      { q: 'Will resizing reduce quality?', a: 'Making an image smaller keeps it sharp. Making it larger cannot add detail, so large enlargements look soft.' },
      { q: 'What file format should I use?', a: 'JPG for photos and PNG for graphics with text or transparency. Most platforms re-compress uploads anyway.' },
      { q: 'Are my photos uploaded?', a: 'No. Cropping and resizing happen in your browser.' },
    ],
  },
  {
    slug: 'are-online-pdf-and-image-tools-safe',
    title: 'Are Online PDF & Image Tools Safe? What Happens to Your Files',
    description: 'Do online PDF and image converters keep your files? Learn how upload-based tools work, the risks, and how browser-based tools keep your documents on your device.',
    h1: 'Are online PDF and image tools safe to use?',
    tag: 'Privacy',
    toolIds: ['pdf-merge', 'image-compressor', 'pdf-redact'],
    intro:
      'Free online converters are convenient, but most of them work by uploading your file to a server. That is worth thinking about before you hand over a contract, a medical letter or a scan of your passport.',
    sections: [
      {
        h2: 'How most online tools work',
        body: [
          'A typical online PDF or image tool sends your file over the internet to its server, processes it there, and gives you a download link. Many services say they delete files after a period of time, but you cannot verify that, and a copy exists on their systems in the meantime.',
        ],
      },
      {
        h2: 'The risks',
        body: [],
        list: [
          'Your file is stored on infrastructure you do not control, even briefly.',
          'It may be exposed in a data breach or kept longer than promised.',
          'Documents often contain more than you realise: addresses, ID numbers, signatures and hidden metadata.',
          'Some free services make money from data or advertising, and their policies can change.',
        ],
      },
      {
        h2: 'A safer approach: tools that run in your browser',
        body: [
          'Modern browsers can merge PDFs, compress images and convert formats on their own, using your device\'s memory and processor. When the work happens locally, the file never travels across the internet, so there is nothing to intercept or store.',
          'KitForge tools work this way. You can check it yourself: open your browser\'s developer tools, switch to the Network tab, and process a file. You will see the tool\'s code load, but your file is not uploaded.',
        ],
      },
      {
        h2: 'Habits that help with any tool',
        body: [],
        list: [
          'Use a local or browser-based tool for anything confidential.',
          'Remove sensitive details before sharing: use a redaction tool to black out text, and strip document metadata.',
          'Read the privacy policy of any service that does upload files.',
          'Keep the original file, and avoid leaving processed copies in shared folders.',
        ],
      },
    ],
    faq: [
      { q: 'Are browser-based tools completely risk-free?', a: 'They avoid the main risk, which is sending your file to a server. You should still keep your device and browser up to date and be careful with files you receive from others.' },
      { q: 'Do these tools work offline?', a: 'Once the page has loaded, most tools keep working without a connection, because the processing happens on your device.' },
      { q: 'How can I verify nothing is uploaded?', a: 'Open the Network tab in your browser developer tools while using a tool and look for outgoing requests containing your file; there are none.' },
    ],
  },
];

export const getGuide = (slug: string) => GUIDES.find((g) => g.slug === slug);
