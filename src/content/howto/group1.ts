import type { HowTo } from '../howto';

export const GROUP1: Record<string, HowTo> = {
  'image-cropper': {
    steps: [
      'Add an image by dropping it onto the tool or browsing for it.',
      'Pick an aspect preset (Full, 1:1, 16:9, 4:3 or 3:2) to get a centred crop box, or type the X offset, Y offset, width and height in pixels yourself.',
      'If the picture needs turning, press Rotate 90 (it steps through 90, 180 and 270 degrees) and toggle Flip H or Flip V.',
      'Press Apply & Render to check the result, then press Download.',
    ],
    faq: [
      { q: 'Which aspect ratio should I pick?', a: 'Use the ratio of wherever the image will be shown: 1:1 for avatars, 16:9 for video thumbnails, 4:3 or 3:2 for typical photos. Full keeps the whole image, and you can type exact numbers when you only want to trim edges.' },
      { q: 'Can I drag the crop box?', a: 'No. The crop area is set with the preset buttons or the X, Y, width and height number fields, and the preview outline shows the selected area.' },
      { q: 'Does cropping lower the image quality?', a: 'The pixels inside the box are copied as they are, so nothing is resampled. The result is saved in the original format when that is JPG or WebP (otherwise PNG), so a JPG or WebP is re-encoded once.' },
      { q: 'Does my photo leave my device?', a: 'No. The crop is calculated by your browser, so the picture is never sent to a server.' },
    ],
  },
  'photo-editor': {
    steps: [
      'Open a photo in the editor (PNG, JPG or WebP).',
      'Move the Brightness, Contrast, Saturation, Grayscale, Sepia and Blur sliders until the image looks right, watching the live preview.',
      'Tick Fill transparent background and pick a colour if the photo has transparent areas.',
      'Press Export PNG to download the edited image.',
    ],
    faq: [
      { q: 'What does the background colour do?', a: 'It fills any transparent pixels with the colour you choose. It only applies when the box is ticked.' },
      { q: 'Can I undo an adjustment?', a: 'Move the slider back to its neutral value or press Reset filters, which restores every slider and turns off the background fill. Your original file is never overwritten, only the downloaded copy changes.' },
      { q: 'What format is the download?', a: 'Always PNG, at the original pixel size.' },
      { q: 'Is the photo uploaded for editing?', a: 'No, all edits are applied locally in your browser, so personal photos stay on your device.' },
    ],
  },
  'image-metadata': {
    steps: [
      'Add a PNG, JPG or WebP image to see its dimensions, file size, MIME type, aspect ratio and megapixels.',
      'Check the EXIF Data and XMP Data cards, which say whether metadata was detected and whether it includes GPS location, plus any readable fields such as camera details.',
      'Press Strip Metadata.',
      'Press Download Clean and share that version instead of the original.',
    ],
    faq: [
      { q: 'Why remove EXIF data?', a: 'Phone photos often carry the exact location where they were taken, plus device and time details. Removing it stops that information leaking when you post the picture.' },
      { q: 'Does stripping metadata change how the image looks?', a: 'The image is redrawn onto a canvas and saved again without the metadata. It looks the same, but JPG and WebP files are re-encoded, so the file size can change slightly.' },
      { q: 'Is my photo sent anywhere to be inspected?', a: 'No. The metadata is read and removed in your browser, which matters for a tool whose whole purpose is privacy.' },
    ],
  },
  'image-watermark': {
    steps: [
      'Add the image you want to protect.',
      'Type the watermark text and set the font size and colour.',
      'Set the opacity and choose a placement: Bottom right, Center or Tile.',
      'Press the export button to download the watermarked PNG.',
    ],
    faq: [
      { q: 'When should I use tiling?', a: 'A single corner watermark is easy to crop out. Tile repeats the text diagonally across the whole picture, which is much harder to remove.' },
      { q: 'What opacity works best?', a: 'A moderate value keeps the text readable without hiding the photo. Raise it for busy images and lower it for plain ones.' },
      { q: 'Can I rotate the text?', a: 'There is no angle control. Tile placement repeats the text at a fixed slant, and the other placements are horizontal.' },
      { q: 'Are my originals uploaded?', a: 'No. The watermark is drawn in your browser and the original file stays on your device.' },
    ],
  },
  'svg-converter': {
    steps: [
      'Upload an SVG file or paste or edit the SVG code in the markup box.',
      'Choose PNG, WebP or JPEG as the output format.',
      'Choose a scale of 1x, 2x, 3x or 4x so the render is as sharp as you need.',
      'Convert and download the image.',
    ],
    faq: [
      { q: 'Why does my PNG look blurry?', a: 'SVG has no fixed pixel size, so sharpness depends on the scale you choose. Pick a higher scale to get a crisper result.' },
      { q: 'Which format keeps a transparent background?', a: 'PNG and WebP keep transparency. JPEG has none, so the tool fills the background with white.' },
      { q: 'Why is text missing or in the wrong font?', a: 'SVGs that rely on fonts not installed on your system fall back to a default. Convert text to outlines in your design app first.' },
    ],
  },
  'image-rotate-flip': {
    steps: [
      'Add an image.',
      'Use the 90 left, 90 right or 180 buttons, or drag the Angle slider (-180 to 180 degrees) for a custom angle.',
      'Press Flip horizontal or Flip vertical if needed. Reset puts everything back.',
      'Choose PNG, JPG or WebP, then press Download.',
    ],
    faq: [
      { q: 'What happens at angles that are not multiples of 90?', a: 'The canvas grows so the whole image fits, and the empty corners are transparent in PNG and WebP. JPG has no transparency, so the corners are filled with white.' },
      { q: 'My phone photo appears sideways. Will this fix it?', a: 'Yes, rotate it by 90 degrees until it is upright and download a new copy.' },
      { q: 'Is the file uploaded?', a: 'No, rotation and flipping run entirely in your browser.' },
    ],
  },
  'image-to-base64': {
    steps: [
      'Drop an image to encode it.',
      'Copy the output you need: the Data URI, the raw Base64, a ready-made HTML img tag or a CSS background rule.',
      'To go the other way, paste a data URI or raw Base64 string into the Base64 to image box and press Decode.',
      'Press Download to save the decoded image.',
    ],
    faq: [
      { q: 'When is Base64 a good idea?', a: 'For small icons or placeholders you want inline, saving a request. Base64 adds roughly a third to the size, so avoid it for large photos.' },
      { q: 'Do I need the data: prefix when decoding?', a: 'No. A full data URI works, and so does raw Base64. Without the prefix the tool recognises PNG, JPEG, GIF and WebP from the first bytes and otherwise assumes PNG.' },
      { q: 'Is the image sent to a server for encoding?', a: 'No. Encoding and decoding both happen locally in your browser.' },
    ],
  },
  'image-info': {
    steps: [
      'Add an image.',
      'Read the file type, file size, pixel dimensions, megapixels, aspect ratio, orientation, embedded DPI and alpha channel details.',
      'In the Print size panel, type a DPI value to see how large the image would print in inches and centimetres.',
      'Use the table of common DPI values (72, 96, 150, 300, 600) to compare sizes.',
    ],
    faq: [
      { q: 'What DPI do I need for printing?', a: '300 DPI is the usual target for sharp prints. At lower DPI the same image prints larger but looks softer.' },
      { q: 'Why is no DPI shown?', a: 'Many images, especially screenshots and web exports, carry no DPI tag, and the tool then shows Not specified. The pixel size is what really matters.' },
      { q: 'Does the tool change my file?', a: 'No, it only reads the image details. Nothing is modified or uploaded.' },
    ],
  },
  'favicon-generator': {
    steps: [
      'Choose a source: Letter / emoji (up to three characters) or Image.',
      'For a letter or emoji, set the background colour, text colour, shape (square, rounded or circle) and text size. For an image, drop it in and choose Contain or Cover.',
      'Check the preview at 16, 32, 64 and 128 pixels.',
      'Press Download favicon pack (.zip), upload the files to your site, and paste in the link tags from the included snippet file.',
    ],
    faq: [
      { q: 'What files are in the pack?', a: 'favicon.ico (16, 32 and 48 pixel sizes), 16, 32 and 48 pixel PNGs, a 180 pixel Apple touch icon, 192 and 512 pixel Android icons, a web manifest and an HTML snippet with the link tags.' },
      { q: 'What makes a good source image?', a: 'A simple, square, high-contrast design. Fine detail disappears at 16 by 16 pixels.' },
      { q: 'Do I need all the files?', a: 'A favicon.ico and an Apple touch icon cover most cases. The extra PNGs and the manifest help Android and modern browsers.' },
    ],
  },
  'image-to-ico': {
    steps: [
      'Add an image. PNG, JPG, SVG, WebP and most other common formats work.',
      'Tick the icon sizes to include (16, 24, 32, 48, 64, 128 or 256 pixels).',
      'Choose how to fit it into a square: Contain keeps the whole image, Cover crops it.',
      'Press Download .ico.',
    ],
    faq: [
      { q: 'Which sizes should I include?', a: '16, 32, 48 and 256 pixels, which are selected by default, cover most Windows uses. A single ICO can hold several sizes.' },
      { q: 'Will transparency survive?', a: 'Yes. Icons are built with a transparent background, so a PNG, SVG or WebP with transparency keeps it. With Contain, any empty space around a non-square image is transparent too.' },
      { q: 'Should my source be square?', a: 'A square image avoids padding or cropping. A source of at least 256 by 256 pixels avoids blurry large icons.' },
    ],
  },
  'image-filters': {
    steps: [
      'Open an image.',
      'Pick a filter from the list, for example Grayscale, Sepia, Invert, Duotone, Posterize, Black & white (threshold), Emboss, Edge detect, Vignette, Film grain, Blur, Sharpen, Gamma, Hue shift or Solarize.',
      'Adjust the Intensity slider and any extra controls that appear for that filter, such as duotone colours or posterize levels, and watch the preview update.',
      'Choose a format and press Download. The download is processed at full resolution.',
    ],
    faq: [
      { q: 'Can I combine filters?', a: 'Apply one effect, download it, and open the result again to stack another. Each pass builds on the previous image.' },
      { q: 'What is duotone?', a: 'It maps the picture to two colours you choose, one for shadows and one for highlights, for a stylised poster look.' },
      { q: 'Why does the preview look smaller than my image?', a: 'The preview uses a reduced copy for speed. The downloaded file is processed at the full size of your original.' },
      { q: 'Does the original stay untouched?', a: 'Yes. The preview is generated in your browser and your source file is never modified or uploaded.' },
    ],
  },
  'remove-solid-background': {
    steps: [
      'Add an image with a plain white or single-colour background.',
      'Click the original image to pick the colour to remove. It starts with the top-left pixel, and you can also type a hex colour.',
      'Raise Tolerance to catch similar shades and use Edge softness to smooth the cut-out. Leave Only remove areas connected to the edges ticked to protect matching colours inside the subject.',
      'Download as PNG or WebP to keep the transparency.',
    ],
    faq: [
      { q: 'Why are there leftover fringes around my subject?', a: 'Increase tolerance slightly and add some edge softness. Anti-aliased edges blend the subject with the background colour.' },
      { q: 'Will it work on a photo with a busy background?', a: 'No. It removes one colour range, so it suits logos, product shots on white and flat graphics.' },
      { q: 'Why can I only save as PNG or WebP?', a: 'JPG cannot store transparency, so the transparent area would turn solid again. Only formats with an alpha channel are offered.' },
    ],
  },
  'image-border-frame': {
    steps: [
      'Add an image.',
      'Choose a frame style: Solid border, Double border, Polaroid or Floating with shadow.',
      'Set the border size and colour. Double adds an accent colour, and every style except the shadow one has an outer corner radius slider.',
      'Choose PNG, JPG or WebP and press Download.',
    ],
    faq: [
      { q: 'What does the polaroid style do?', a: 'It adds a frame with extra space at the bottom, like an instant photo. The frame colour is whatever you pick.' },
      { q: 'Does the border make the image bigger?', a: 'Yes, the frame is added around your picture, so the output has larger dimensions than the original.' },
      { q: 'Is my picture uploaded?', a: 'No, the frame is drawn locally in your browser.' },
    ],
  },
  'image-rounded-corners': {
    steps: [
      'Add an image.',
      'Drag the Corner radius slider (0 to 100 percent) to set how round the corners should be.',
      'Leave the background fill empty for transparent corners, or pick a colour.',
      'Choose PNG or WebP and press Download.',
    ],
    faq: [
      { q: 'How do I get a circle?', a: 'Use a square image and set the radius to its maximum. For a dedicated circle with an optional ring, use the Circle Crop tool.' },
      { q: 'Why do I only get PNG or WebP?', a: 'Rounded corners need transparency, and JPG cannot store it, so only PNG and WebP are offered.' },
      { q: 'Does the image get uploaded?', a: 'No, the corners are cut in your browser.' },
    ],
  },
  'add-text-to-image': {
    steps: [
      'Add a background image.',
      'Type your words in the Text box, then choose a font, bold or italic, size, colour and opacity.',
      'Use the horizontal and vertical position sliders and the rotation slider to place the text. Optionally add an outline or tick Box for a coloured box behind the text.',
      'Press Add for another text layer (switch layers with the Text 1, Text 2 tabs), then choose a format and download.',
    ],
    faq: [
      { q: 'How do I keep text readable on a busy photo?', a: 'Add an outline or tick Box so the text contrasts with whatever is underneath.' },
      { q: 'Can I add several pieces of text?', a: 'Yes, each text layer has its own font, size, colour, outline, box, rotation and opacity.' },
      { q: 'Can I drag the text on the image?', a: 'No. Position is set with the horizontal and vertical sliders, and the preview updates as you move them.' },
      { q: 'Is the image stored anywhere?', a: 'No, everything is rendered in your browser and the image stays on your device.' },
    ],
  },
  'image-combiner': {
    steps: [
      'Add two or more images, and use the arrow buttons in the list to reorder them or the bin to remove one.',
      'Choose Vertical (stacked) or Horizontal (side by side).',
      'Set the gap and the background colour. Leave Scale to a matching width (or height) ticked to make all images the same size along that edge.',
      'Choose PNG, JPG or WebP and press Download.',
    ],
    faq: [
      { q: 'What if my images are different sizes?', a: 'By default they are scaled to a matching width or height. Untick that option to keep their sizes, and an Alignment control (Start, Center or End) appears to line them up.' },
      { q: 'Can I reorder images?', a: 'Yes. Use the up and down arrows beside each image in the list; the list order is the order in the result.' },
      { q: 'Are the images uploaded to stitch them?', a: 'No, stitching happens locally in your browser.' },
    ],
  },
  'image-splitter': {
    steps: [
      'Add the image you want to cut up.',
      'Set the number of columns and rows, or press a preset such as Instagram 3x1, Grid 3x3, 2x2 or Halves.',
      'Check the dashed red lines in the preview to make sure the tiles divide the picture where you expect.',
      'Choose a tile format (PNG, JPG or WebP) and press Download tiles (.zip).',
    ],
    faq: [
      { q: 'How do I make an Instagram carousel?', a: 'Press the Instagram 3x1 preset for a panoramic spread across three tiles, then post the tiles in order.' },
      { q: 'Do the tiles keep the full quality?', a: 'Each tile is a cut of the original pixels. PNG tiles are lossless, while JPG and WebP tiles are re-encoded.' },
      { q: 'How are the tiles named?', a: 'Each file is named with its row and column, for example photo-r1-c2.png.' },
      { q: 'Is my image uploaded?', a: 'No. The splitting and the ZIP creation are done in your browser.' },
    ],
  },
  'gif-maker': {
    steps: [
      'Add the images that will become frames, and reorder them with the arrow buttons if needed.',
      'Set the width (the height follows the first image), the frame delay in milliseconds and the number of loops (0 means forever).',
      'Choose how frames fit (Contain or Cover) and a background colour. Tick Ping-pong if you want it to play forward and then backward.',
      'Press Create GIF, check the preview, then press Download GIF.',
    ],
    faq: [
      { q: 'What delay should I use?', a: 'The slider runs from 20 to 3000 milliseconds and starts at 500. Around 100 to 200 suits a lively animation, while 1000 or more works for a slideshow.' },
      { q: 'Why is my GIF so large?', a: 'GIF stores every frame, so many frames at a large size add up. Reduce the width or the frame count. The width is capped at 1000 pixels.' },
      { q: 'What does ping-pong do?', a: 'It plays the frames forward and then back in reverse, creating a smooth back-and-forth loop. It needs at least three frames to have an effect.' },
    ],
  },
  'batch-image-resizer': {
    steps: [
      'Add all the images you want to resize.',
      'Choose Resize by: Width, Height, Fit inside width x height, or Percentage.',
      'Enter the target values, choose the output format (keep original, PNG, JPG or WebP) and a quality for lossy formats. Leave Do not enlarge smaller images ticked unless you want upscaling.',
      'Press Resize, then Download all (.zip) or download images one at a time.',
    ],
    faq: [
      { q: 'What is the Fit inside mode?', a: 'Each image is scaled to fit inside the width and height you set while keeping its proportions, so nothing is stretched.' },
      { q: 'Will every image end up the same size?', a: 'Not necessarily. Width mode gives every image the same width and Height mode the same height, but the other side follows each image shape. Percentage scales each image by the same factor.' },
      { q: 'Are my files uploaded?', a: 'No, the whole batch is processed in your browser, which is also why very large batches depend on your device memory.' },
    ],
  },
  'image-compare': {
    steps: [
      'Load the before image and the after image.',
      'Drag across the image, or move the slider underneath, to reveal each version.',
      'Press Swap if you loaded them the wrong way round.',
    ],
    faq: [
      { q: 'What is this useful for?', a: 'Checking how much quality a compression or edit has cost, or showing a retouch to a client.' },
      { q: 'Do the two images need the same size?', a: 'They line up best when the dimensions and aspect ratio match. The comparison area follows the before image and the after image is stretched to fill it, so different shapes will not overlay precisely.' },
      { q: 'Are the images uploaded?', a: 'No, both images stay in your browser while you compare them.' },
    ],
  },
  'image-redact': {
    steps: [
      'Add an image that contains faces or sensitive details.',
      'Choose an effect: Pixelate, Blur or Black box, and set the block size or blur strength.',
      'Drag on the image to draw a rectangle over each area you want hidden. Use Undo or Clear to correct mistakes.',
      'Choose a format and press Download.',
    ],
    faq: [
      { q: 'Which method is the most secure?', a: 'Black box. Light blur or small pixelation blocks can leave small text guessable, so use a solid box for passwords and ID numbers.' },
      { q: 'Is the hidden area really removed?', a: 'Yes, the downloaded file has the pixels replaced, not just covered by a layer.' },
      { q: 'Is it safe to redact private images here?', a: 'Yes. Nothing is uploaded, the editing is done locally so the unredacted original never leaves your device.' },
    ],
  },
  'jpg-to-png': {
    steps: [
      'Drop one or more JPG files onto the page.',
      'The files convert automatically and the whole batch is processed together.',
      'Press Download beside each PNG, or Download all (.zip) when there is more than one.',
    ],
    faq: [
      { q: 'Will converting make my photo better?', a: 'No. JPG has already lost detail, and PNG just stores what is left without more loss. The file will usually get larger.' },
      { q: 'Why choose PNG?', a: 'PNG is lossless and supports transparency, which suits editing and graphics that will be saved repeatedly.' },
      { q: 'Are my pictures uploaded?', a: 'No, conversion happens locally in your browser.' },
    ],
  },
  'png-to-jpg': {
    steps: [
      'Add one or more PNG files.',
      'The batch converts automatically. Adjust the Quality slider and the colour used for transparent areas if you need to.',
      'Press Download beside each JPG, or Download all (.zip).',
    ],
    faq: [
      { q: 'What happens to transparent areas?', a: 'JPG has no transparency, so transparent pixels are filled with a solid colour. It is white by default, and you can change it with the Transparent areas become colour box.' },
      { q: 'Why convert to JPG?', a: 'JPG files are much smaller for photos, which helps with uploads and page speed.' },
      { q: 'Do my files leave my computer?', a: 'No, the conversion is done in your browser and nothing is sent to a server.' },
    ],
  },
  'webp-to-jpg': {
    steps: [
      'Drag your WebP images in, or browse for them.',
      'The files convert automatically. Adjust Quality or the colour used for transparent areas if needed.',
      'Download each JPG, or Download all (.zip).',
    ],
    faq: [
      { q: 'Why would I convert WebP to JPG?', a: 'Some older apps, email clients and forms still reject WebP, while JPG works nearly everywhere.' },
      { q: 'What about animated WebP?', a: 'JPG is a still format, so only a single frame can be saved.' },
      { q: 'Is anything uploaded?', a: 'No, the images are decoded and re-saved in your browser only.' },
    ],
  },
  'webp-to-png': {
    steps: [
      'Add one or more WebP files.',
      'They convert automatically.',
      'Download each PNG, or Download all (.zip).',
    ],
    faq: [
      { q: 'Is transparency kept?', a: 'Yes. WebP transparency carries over into the PNG output.' },
      { q: 'Why is the PNG bigger than the WebP?', a: 'WebP compresses far more efficiently, so the same image as a PNG is often several times larger.' },
      { q: 'Are the files sent to a server?', a: 'No, conversion is performed locally in your browser.' },
    ],
  },
  'avif-to-jpg': {
    steps: [
      'Drop your AVIF images onto the tool.',
      'Conversion starts automatically for the whole batch. Adjust Quality or the colour used for transparent areas if needed.',
      'Download each JPG, or Download all (.zip).',
    ],
    faq: [
      { q: 'Why convert AVIF to JPG?', a: 'AVIF is very efficient but not supported by every editor, printer service or older device. JPG is accepted everywhere.' },
      { q: 'Does the file size go up?', a: 'Usually yes, since AVIF compresses better than JPG at similar quality.' },
      { q: 'If my browser cannot open AVIF, will this work?', a: 'The tool relies on your browser to decode AVIF, so a very old browser may not read these files. Current Chrome, Edge, Firefox and Safari do.' },
    ],
  },
  'png-to-webp': {
    steps: [
      'Add your PNG files.',
      'They convert to WebP automatically. Adjust the Quality slider if you want smaller files.',
      'Download each WebP, or Download all (.zip).',
    ],
    faq: [
      { q: 'How much smaller will they be?', a: 'WebP is often much smaller than PNG for the same picture, depending on the content and the quality you choose.' },
      { q: 'Is transparency preserved?', a: 'Yes, WebP supports an alpha channel just like PNG.' },
      { q: 'Does my data stay private?', a: 'Yes, the conversion is completed within your browser without uploading the images.' },
    ],
  },
  'jpg-to-webp': {
    steps: [
      'Drop in one or more JPG images.',
      'They convert automatically. Adjust the Quality slider if you want smaller files.',
      'Download each WebP, or Download all (.zip), and use them on your site.',
    ],
    faq: [
      { q: 'Why switch from JPG to WebP?', a: 'WebP typically produces smaller files at comparable quality, which makes pages load faster.' },
      { q: 'Is WebP supported by all browsers?', a: 'All current major browsers support it. Keep the JPG if you must support very old software.' },
      { q: 'Are my images uploaded?', a: 'No, they are re-encoded locally in your browser.' },
    ],
  },
  'avif-to-png': {
    steps: [
      'Add AVIF files to the page.',
      'They convert to PNG automatically.',
      'Download each PNG, or Download all (.zip).',
    ],
    faq: [
      { q: 'Does AVIF transparency carry over?', a: 'Yes, an alpha channel in the AVIF is kept in the PNG.' },
      { q: 'Why are the PNG files so much larger?', a: 'PNG is lossless and less efficient than AVIF, so expect a big size increase.' },
      { q: 'Are the images sent anywhere?', a: 'No, the decoding and re-saving happen on your device.' },
    ],
  },
  'file-inspector': {
    steps: [
      'Select any file from your computer.',
      'Read the file name, size, the MIME type your browser reports, the type detected from the file first bytes (magic bytes) and the last modified date.',
      'Note the SHA-256 checksum and the first 64 bytes shown in hex.',
      'Compare the detected type with the file extension and reported MIME type yourself to spot a renamed file.',
    ],
    faq: [
      { q: 'What are magic bytes?', a: 'The first few bytes of many formats contain a fixed signature, for example PNG files begin with the same eight bytes. They reveal the real type regardless of the file name.' },
      { q: 'What can I do with the SHA-256 hash?', a: 'Compare it with the hash published by a download site to confirm the file was not corrupted or tampered with.' },
      { q: 'Does it warn me about mismatched extensions?', a: 'Not automatically. Use the File Type Detector tool for that, which flags a mismatch for each file.' },
      { q: 'Is the file uploaded to be analysed?', a: 'No. The file is read locally by your browser, so even sensitive documents stay on your machine.' },
    ],
  },
  'hex-viewer': {
    steps: [
      'Open a file to view its contents.',
      'Read the offset on the left, the hex bytes in the middle and the matching ASCII text on the right. Use Prev and Next to move between pages.',
      'Type text or hex bytes (for example 89 50 4e) in the search box and press Find or Enter. Press Find again for the next match.',
    ],
    faq: [
      { q: 'What is a hex viewer good for?', a: 'Checking file headers, finding hidden text in binary files and debugging corrupted or unknown formats.' },
      { q: 'Can I edit the file?', a: 'No, this is a viewer only, so your file is never changed.' },
      { q: 'Is there a size limit?', a: 'Only the first 64 MB of a file is loaded and shown, and the tool says so for larger files. Very large files can still be slow because they are read into browser memory.' },
    ],
  },
  'batch-rename': {
    steps: [
      'Add the files you want to rename.',
      'Build the new name in the Pattern box using {name}, {n}, {ext} and {date}. Optionally set Find and Replace with (tick the box for a regular expression), a Case option, a start number and zero padding.',
      'Check the list of old and new names. If two new names are identical, add {n} to the pattern.',
      'Press Download renamed ZIP.',
    ],
    faq: [
      { q: 'Does this rename my files on disk?', a: 'No. Browsers cannot rename files in place, so you download a ZIP with the files under their new names.' },
      { q: 'How do I add sequence numbers?', a: 'Put {n} in the pattern. The Start number and Zero padding fields control where counting begins and how many digits it has.' },
      { q: 'Are my files uploaded?', a: 'No, the renaming and ZIP creation are done in your browser.' },
    ],
  },
  'duplicate-file-finder': {
    steps: [
      'Drop the files you want to check onto the tool. Select several files at once.',
      'The tool hashes files that have the same size with SHA-256, and shows a Hashing files message while it works.',
      'Review the groups of identical files, along with the files scanned, duplicate groups and space wasted.',
      'Decide which copies you want to delete in your file manager.',
    ],
    faq: [
      { q: 'How are duplicates detected?', a: 'By content. Files are first grouped by size, and two files with the same SHA-256 hash are identical, even if their names or dates differ.' },
      { q: 'Can I drop a whole folder?', a: 'The tool takes files, not folders, so select the files inside the folder instead.' },
      { q: 'Will it delete files for me?', a: 'No. A web page cannot delete your files, so it only reports the duplicates.' },
      { q: 'Does anything get uploaded?', a: 'No, hashing is done locally, which keeps private documents on your device.' },
    ],
  },
  'file-compare': {
    steps: [
      'Choose File A.',
      'Choose File B.',
      'Press Compare and read whether the files are identical.',
      'If they differ, read the offset of the first difference, the number of differing bytes and both sizes. Each file SHA-256 hash is shown as well.',
    ],
    faq: [
      { q: 'What does byte-for-byte mean?', a: 'Every byte is compared in order, so even a one-character change is caught, unlike a check of name or size alone.' },
      { q: 'Why do two similar-looking files differ?', a: 'Metadata, timestamps or re-saving can change bytes without changing what you see.' },
      { q: 'Are the files sent to a server?', a: 'No, both are compared inside your browser.' },
    ],
  },
  'mime-type-lookup': {
    steps: [
      'Type a file extension such as .pdf in the search box to find its MIME type.',
      'Or type a MIME type, or part of one, such as image/webp or image/ to list matching extensions.',
      'Copy the value you need from the table for your code or server configuration.',
    ],
    faq: [
      { q: 'What is a MIME type used for?', a: 'It tells browsers and servers how to treat a file, for example in a Content-Type header or an upload form accept attribute.' },
      { q: 'Is there a separate field for the reverse lookup?', a: 'No. One search box handles both. Starting with a dot searches extensions, and anything else searches both extensions and MIME types.' },
      { q: 'What if I get no result?', a: 'Check the spelling and try a shorter fragment. Rare or custom extensions may not be listed, and the tool shows No matches.' },
    ],
  },
  'file-size-analyzer': {
    steps: [
      'Add a group of files. You can add more files to the same list.',
      'Check the file count, total size and average size, then the Largest files list (top 15).',
      'Check the By type panel to see how many files and how much space each extension uses.',
    ],
    faq: [
      { q: 'What is it good for?', a: 'Finding what to delete or compress first when you need to free up space or shrink an upload.' },
      { q: 'Does it scan my whole disk or a folder?', a: 'No. It only analyses the files you give it, because browsers cannot read your drive on their own. Select the files rather than dropping a folder.' },
      { q: 'Is my file list shared?', a: 'No, the analysis is done in your browser and no names or contents are uploaded.' },
    ],
  },
  'file-type-detector': {
    steps: [
      'Add one or more files.',
      'The tool reads the starting bytes of each file to identify the real type.',
      'Read the table of detected type, MIME, size and extension. A red Mismatch entry marks files whose extension does not fit the detected type.',
    ],
    faq: [
      { q: 'Why would an extension be wrong?', a: 'A file may have been renamed by mistake, or deliberately disguised. For example, an executable renamed to .jpg.' },
      { q: 'Can it detect every format?', a: 'It recognises common formats by signature. Plain text and some custom formats have no signature, and are shown as text or Unknown / binary.' },
      { q: 'Are my files uploaded?', a: 'No, only the bytes in your browser are examined.' },
    ],
  },
  'resume-builder': {
    steps: [
      'Fill in the fields on the left: name, target role, contact line, summary, experience, education and skills.',
      'Watch the live preview on the right to see how the page lays out.',
      'Edit the text until it fits cleanly, ideally on one or two pages.',
      'Press Print / Save PDF and choose Save as PDF in the print dialog.',
    ],
    faq: [
      { q: 'What makes a resume ATS-friendly?', a: 'A single column, standard headings, plain fonts and no images or tables, so tracking systems can read it correctly. This layout follows that.' },
      { q: 'How do I get a PDF?', a: 'Press Print / Save PDF and pick Save as PDF as the destination in your browser dialog. Turn off headers and footers for a cleaner page.' },
      { q: 'Is my resume stored online?', a: 'No. Your details stay in your browser and are not uploaded. They are also not saved between visits, so export a PDF to keep a copy before you leave.' },
    ],
  },
  'salary-calculator': {
    steps: [
      'Enter your annual salary.',
      'Set the hours you work per week and the weeks you work per year.',
      'Read the equivalent hourly, daily, weekly and monthly amounts.',
    ],
    faq: [
      { q: 'Why do the hours and weeks matter?', a: 'Converting annual pay to an hourly rate depends on how many hours you actually work. Adjust them for part-time work or unpaid leave.' },
      { q: 'Can I start from an hourly or monthly figure?', a: 'No. The calculator takes an annual salary as its input and works out the other periods from it.' },
      { q: 'How is the daily figure worked out?', a: 'It assumes a five-day working week, so it is your weekly hours divided by five, multiplied by the hourly rate.' },
      { q: 'Is the result before or after tax?', a: 'It only converts the number you enter. If you enter gross pay you get gross figures, and tax is not calculated.' },
      { q: 'Are my figures saved?', a: 'No, the calculation runs in your browser and nothing is sent anywhere.' },
    ],
  },
  'social-image-maker': {
    steps: [
      'Choose a platform preset: YouTube thumbnail, Instagram square, Instagram story or LinkedIn banner.',
      'Type the headline and the subtext.',
      'Pick a background colour, or drop in an optional background image, which is darkened so the text stays readable.',
      'Press the export button to download the PNG.',
    ],
    faq: [
      { q: 'What size is a YouTube thumbnail?', a: 'The tool uses 1280 by 720 pixels at a 16:9 ratio. Selecting that preset sets it for you.' },
      { q: 'How do I keep text legible?', a: 'Keep the headline short. The tool wraps and shrinks the text to fit, and darkens a background image, but strong contrast and short wording still read best on a phone.' },
      { q: 'Can I change the font or text position?', a: 'No. The text is centred and sized automatically, so the controls are the headline, subtext, background colour and optional image.' },
      { q: 'Is my artwork uploaded?', a: 'No, the image is composed in your browser and stays on your device.' },
    ],
  },
  'social-text-tools': {
    steps: [
      'Type or paste your post text into the Post Caption box.',
      'Check the counters for X / Twitter, Instagram caption, LinkedIn post and YouTube title. A count turns red when you are over that limit.',
      'Enter your hashtag keywords, separated by commas or spaces, and read the formatted hashtag line below.',
      'Press Copy Post + Hashtags to copy the caption followed by the tags.',
    ],
    faq: [
      { q: 'Why do my counts differ from the platform?', a: 'Platforms count links and emoji in their own ways, and limits can change. Treat the counter as a close guide and leave a small margin.' },
      { q: 'What does the hashtag formatter do?', a: 'It turns your keywords into a list of tags with a single # symbol each, and removes duplicates.' },
      { q: 'Is the text stored?', a: 'No, it is processed in your browser and not saved.' },
    ],
  },
  'image-circle-crop': {
    steps: [
      'Add a photo.',
      'Use the Zoom slider and the Move horizontally and Move vertically sliders so the face or subject sits inside the circle.',
      'Optionally set a Ring width above zero and choose the ring colour.',
      'Choose PNG or WebP and press Download.',
    ],
    faq: [
      { q: 'Why is the downloaded image still square?', a: 'The file is a square image with transparent corners around the circle, which is the normal way circles are stored.' },
      { q: 'Which format should I keep?', a: 'PNG or WebP, the only two offered, so the corners stay transparent.' },
      { q: 'Does my photo get uploaded?', a: 'No, the crop is created locally in your browser.' },
    ],
  },
  'meme-generator': {
    steps: [
      'Upload an image for the meme.',
      'Type the top text and the bottom text.',
      'Adjust the text size, the UPPERCASE option and the text and outline colours if you like.',
      'Choose a format and press Download.',
    ],
    faq: [
      { q: 'Why is the text white with a black outline?', a: 'That is the default classic meme style, chosen because it stays readable on almost any picture. You can change both colours.' },
      { q: 'Can I leave the top or bottom blank?', a: 'Yes, only the text you fill in is drawn.' },
      { q: 'Is my image uploaded anywhere?', a: 'No, the meme is created in your browser.' },
    ],
  },
  'social-image-resizer': {
    steps: [
      'Add your image.',
      'Choose a size preset from the list, such as Instagram, X, LinkedIn, Facebook, YouTube, Open Graph, Profile picture or Pinterest.',
      'Choose Fit: Cover crops to fill, Contain keeps the whole image on a background colour, and Stretch distorts it to fit. With Cover, use the focus sliders to choose which part stays visible.',
      'Choose PNG or JPEG and press Download, or press All sizes as ZIP.',
    ],
    faq: [
      { q: 'Why does the image get cropped?', a: 'With Cover fit, when the picture has a different shape from the target size, the edges are trimmed to fill it exactly.' },
      { q: 'How can I keep the whole picture?', a: 'Switch Fit to Contain, which scales the image to sit fully inside the frame and fills the leftover space with a background colour you pick.' },
      { q: 'Is anything uploaded?', a: 'No, the resizing happens in your browser.' },
    ],
  },
  'instagram-image-resizer': {
    steps: [
      'Add your photo.',
      'Choose a preset: square post (1080 x 1080), portrait post (1080 x 1350) or story / reel (1080 x 1920).',
      'With Cover fit, move the horizontal and vertical focus sliders so the important part stays in frame, or switch to Contain to keep the whole image.',
      'Choose PNG or JPEG and press Download, or press All sizes as ZIP for all three.',
    ],
    faq: [
      { q: 'Which Instagram size gets the most space?', a: 'Portrait (4:5) takes up more of the feed than a square, so it is often preferred for photos.' },
      { q: 'What is the story size?', a: 'The story / reel preset is a tall 9:16 shape at 1080 by 1920 pixels.' },
      { q: 'What do the focus sliders do?', a: 'They decide which part of the image stays visible when the edges are cropped to fit.' },
    ],
  },
  'youtube-thumbnail-resizer': {
    steps: [
      'Add your artwork or photo.',
      'Choose the YouTube thumbnail (1280 x 720) or YouTube channel banner (2560 x 1440) preset.',
      'Use the focus sliders (or switch Fit to Contain) so the key content is visible.',
      'Choose PNG or JPEG and press Download.',
    ],
    faq: [
      { q: 'What are the YouTube sizes?', a: 'This tool produces thumbnails at 1280 by 720 pixels and channel banners at 2560 by 1440 pixels.' },
      { q: 'Is there a file size limit?', a: 'YouTube limits the file size of uploaded thumbnails. JPG is usually smaller than PNG for photos, so switch the format to JPEG if your file is too large, and check YouTube for the current limit.' },
      { q: 'Why keep text near the centre of a banner?', a: 'Banners are cropped differently on TV, desktop and mobile, and only the central area shows everywhere.' },
    ],
  },
  'og-image-resizer': {
    steps: [
      'Add the image you want to show in link previews.',
      'Keep the Open Graph / link preview 1200 x 630 preset, or choose the Facebook post or LinkedIn post preset, and set the focus sliders to frame the important part.',
      'Choose PNG or JPEG and press Download, then reference the file in your og:image tag.',
    ],
    faq: [
      { q: 'What is an Open Graph image?', a: 'The picture shown when your link is shared on social networks and chat apps.' },
      { q: 'Why 1200 by 630?', a: 'It is a roughly 1.91:1 ratio that works for Facebook, LinkedIn and most other previews.' },
      { q: 'Why is my preview not updating?', a: 'Platforms cache previews. Use their debugger tools to refresh after you replace the image.' },
    ],
  },
  'x-image-resizer': {
    steps: [
      'Add your image.',
      'Choose the X post image (1600 x 900) or the X header (1500 x 500) preset.',
      'Adjust the focus sliders, or switch Fit to Contain.',
      'Choose PNG or JPEG and press Download.',
    ],
    faq: [
      { q: 'What is the header size on X?', a: 'The header preset is 1500 by 500 pixels, a wide 3:1 shape.' },
      { q: 'Why does my header look cropped on mobile?', a: 'Part of the banner is covered by the profile photo and crops differ by device, so keep important content away from the edges and the lower left.' },
      { q: 'Is my image uploaded?', a: 'No, resizing is done locally in your browser.' },
    ],
  },
  'linkedin-image-resizer': {
    steps: [
      'Add an image.',
      'Choose the LinkedIn post (1200 x 627) or LinkedIn banner (1584 x 396) preset.',
      'Adjust the focus sliders, or switch Fit to Contain.',
      'Choose PNG or JPEG and press Download.',
    ],
    faq: [
      { q: 'What size is the LinkedIn banner preset?', a: 'It is 1584 by 396 pixels, a very wide shape.' },
      { q: 'Where does the profile photo sit on the banner?', a: 'It overlaps part of the lower left, so keep text and logos away from that area.' },
      { q: 'Do I need to upload anything?', a: 'No. Your image is processed in your browser, not on a server.' },
    ],
  },
  'profile-picture-resizer': {
    steps: [
      'Add a photo.',
      'With Cover fit, use the horizontal and vertical focus sliders so your face sits in the square.',
      'Choose PNG or JPEG and press Download 400x400.',
    ],
    faq: [
      { q: 'Why a square 400 by 400 image?', a: 'Most services show avatars as squares or circles, and 400 pixels is sharp enough for the sizes they use.' },
      { q: 'Will the platform crop it into a circle?', a: 'Often yes, so leave some space around your face and keep it centred. For a ready-made circle with a ring, use the Circle Crop tool.' },
      { q: 'Can I zoom in?', a: 'This tool has focus sliders but no zoom. Crop closer first with the Image Cropper if you need a tighter frame.' },
      { q: 'Is my photo uploaded?', a: 'No, the crop and resize are done in your browser.' },
    ],
  },
  'thread-splitter': {
    steps: [
      'Paste your long text into the Long text box.',
      'Choose a Platform limit from the list: X / Twitter (280), Bluesky (300), Mastodon (500), Threads-style (1000) or LinkedIn (3000).',
      'Leave Number posts (1/n) ticked to add a 1/n marker to each post, or untick it for plain posts.',
      'Review the posts shown, then copy each one with its Copy button, or use Copy all, and publish them in order.',
    ],
    faq: [
      { q: 'How does it avoid cutting words in half?', a: 'Text is split at sentence endings and line breaks where possible. A single sentence that is too long is cut at a space so words stay whole.' },
      { q: 'Does the numbering count towards the limit?', a: 'Yes, the 1/n marker takes up characters, so each post is trimmed to leave room for it.' },
      { q: 'Can I set my own limit?', a: 'No, you pick one of the listed platform limits. Platform limits can change, and some instances differ, so check yours and choose the closest option.' },
    ],
  },
  'line-break-formatter': {
    steps: [
      'Paste your text into the input box.',
      'Choose an operation: replace line breaks with spaces, remove all line breaks, keep paragraphs while joining wrapped lines, double-space, remove empty lines and trim, join lines with commas, convert to HTML <br>, or convert to Windows (CRLF).',
      'Review the Result panel, which also shows the character count.',
      'Press Copy to copy the cleaned text.',
    ],
    faq: [
      { q: 'Why does text copied from a PDF have odd breaks?', a: 'PDFs break lines at the page width. Use Replace line breaks with spaces, or Keep paragraphs, join wrapped lines, to join them back into normal paragraphs.' },
      { q: 'Will paragraph spacing be lost?', a: 'Choose Keep paragraphs, join wrapped lines. It joins wrapped lines but keeps blank-line paragraph breaks.' },
      { q: 'Is my text saved?', a: 'No, it is processed in your browser and not stored.' },
    ],
  },
};
