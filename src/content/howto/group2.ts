import type { HowTo } from '../howto';

export const GROUP2: Record<string, HowTo> = {
  'pdf-viewer': {
    steps: [
      'Drop a PDF onto the tool or click to browse for it.',
      'Use the previous and next page buttons to move through the document; the header shows which page you are on.',
      'Use the zoom in and zoom out buttons to read small print; the current zoom (50% to 300%) is shown between them.',
      'Click the circular-arrow button at the right of the toolbar to close the file and open a different PDF.',
    ],
    faq: [
      { q: 'Can I edit the PDF here?', a: 'No, this is a read-only viewer. Use the other PDF tools on the site to rotate, stamp, sign or reorganise pages.' },
      { q: 'The page looks blank or fails to open. Why?', a: 'The file may be damaged or password-protected. If it is protected, try the Unlock PDF tool first and then open the result.' },
      { q: 'Does the document leave my computer?', a: 'No. The PDF is rendered by your browser from the local file, so confidential contracts or statements are safe to open.' },
    ],
  },
  'image-to-pdf': {
    steps: [
      'Drop one or more PNG, JPEG or WebP images onto the tool.',
      'Use the up and down arrows beside each file to set the page order, or the trash button to drop an image.',
      'Pick a page size (A4 Page, US Letter or Fit to Image) and a margin in points (0 to 100, default 24).',
      'Click Generate PDF; images-combined.pdf is downloaded.',
    ],
    faq: [
      { q: 'What does Fit to Image do?', a: 'Each page is sized to the image plus the margin on every side, so the image is not scaled down. A4 and Letter instead fit the image onto a standard sheet, centred, using a landscape sheet for landscape images.' },
      { q: 'Which image formats work?', a: 'PNG, JPEG and WebP. WebP is converted to PNG in your browser first. Other formats such as HEIC are not accepted, so convert them first.' },
      { q: 'Are my photos uploaded?', a: 'No. The PDF is assembled locally in your browser, so personal photos and scanned IDs never reach a server.' },
    ],
  },
  'pdf-to-text': {
    steps: [
      'Drop a PDF onto the tool.',
      'Wait a moment while text is read from every page; each page appears under its own "--- Page N ---" heading.',
      'Click Copy Text to put it on your clipboard, or Download .TXT to save it as a text file.',
    ],
    faq: [
      { q: 'Why does it say no selectable text was found?', a: 'The PDF is probably a scan or a set of photographed pages. This tool reads the text layer only and does not perform OCR.' },
      { q: 'Will tables and columns keep their layout?', a: 'Not exactly. Text is read in the order stored in the file, so multi-column pages and tables can come out jumbled and may need tidying.' },
      { q: 'Is the document sent anywhere?', a: 'No, extraction runs in your browser, so reports and contracts remain on your device.' },
    ],
  },
  'pdf-watermark': {
    steps: [
      'Drop a PDF onto the tool.',
      'Type the watermark text, for example CONFIDENTIAL or DRAFT.',
      'Adjust font size (16 to 96 pt), opacity (5% to 90%) and angle (-90 to 90 degrees) with the sliders.',
      'Click Apply Watermark & Download.',
    ],
    faq: [
      { q: 'Which pages get the watermark?', a: 'Every page, centred on the page. If you only want some pages stamped, extract them first with Extract PDF Pages.' },
      { q: 'Can I use accented or non-Latin text?', a: 'No. The built-in font only draws plain Latin letters, digits and punctuation, and the tool shows an error otherwise. Long text is shrunk automatically to fit the page.' },
      { q: 'What opacity should I use?', a: 'Around 15 to 30% keeps the page readable while still being obvious. Go higher only for short words in large type.' },
      { q: 'Can the watermark be removed later?', a: 'It is drawn over the page content, so a determined person with PDF editing software may be able to remove it. Treat it as a notice, not as security.' },
    ],
  },
  'pdf-sign': {
    steps: [
      'Drop the PDF you want to sign.',
      'Draw your signature in the box with a mouse, trackpad or finger.',
      'Choose the Target Page (it defaults to the last page), a Placement (Bottom Right, Bottom Left or Center) and, if you want, an Optional Annotation / Date Label such as a signing date. The label is printed just below the signature. Use Clear to redraw.',
      'Click Embed Signature & Download PDF.',
    ],
    faq: [
      { q: 'Is this a legally binding digital signature?', a: 'It places an image of your handwritten signature on the page, like signing a printout. It is not a certificate-based cryptographic signature, so check what your recipient requires.' },
      { q: 'Can I place the signature anywhere on the page?', a: 'Placement is limited to bottom right, bottom left or center of the chosen page. To sign more pages, run the tool again on the output.' },
      { q: 'Is my signature stored?', a: 'No. The drawing and the PDF stay in your browser and are not uploaded or saved.' },
    ],
  },
  'pdf-extract-pages': {
    steps: [
      'Drop a PDF onto the tool.',
      'In Pages to extract, enter page numbers and ranges such as 1-3, 5, 8-.',
      'Run the tool and download the new PDF, named with an "extracted-" prefix.',
    ],
    faq: [
      { q: 'What does an open-ended range like 8- mean?', a: 'It selects page 8 through to the last page, so you do not need to know the total page count.' },
      { q: 'Does the original file change?', a: 'No. A new PDF is created and your original stays as it was.' },
      { q: 'What if I want the opposite?', a: 'Use Delete PDF Pages to name the pages to remove and keep everything else.' },
    ],
  },
  'pdf-delete-pages': {
    steps: [
      'Drop a PDF onto the tool.',
      'Enter the pages to delete, for example 2, 4-6.',
      'Run it and download the trimmed PDF.',
    ],
    faq: [
      { q: 'Can I delete every page?', a: 'No. If your selection would leave nothing, the tool shows an error instead of producing an empty file.' },
      { q: 'Are page numbers counted from the original?', a: 'Yes, all numbers refer to the pages of the file you dropped, not to any renumbering after deletion.' },
      { q: 'Is deleted content really gone?', a: 'The output is built only from the pages you keep, so removed pages are not included in the new file.' },
    ],
  },
  'pdf-reorder-pages': {
    steps: [
      'Drop a PDF onto the tool.',
      'Type the new page order in New page order, such as 3,1,2 or 5-1.',
      'Run it and download the reordered PDF.',
    ],
    faq: [
      { q: 'What happens to pages I leave out?', a: 'They are dropped from the output. List every page you want to keep, in the order you want them.' },
      { q: 'Can I repeat a page?', a: 'Yes. An order like 1,2,2,3 puts page 2 in twice.' },
      { q: 'Is there a quick way to reverse everything?', a: 'A descending range such as 10-1 works, or use Reverse PDF Pages, which does it without needing the page count.' },
    ],
  },
  'pdf-rotate-pages': {
    steps: [
      'Drop a PDF onto the tool.',
      'Optionally enter pages to rotate; leave the field blank to rotate every page.',
      'Choose 90 degrees clockwise, 180 degrees or 90 degrees counter-clockwise.',
      'Run it and download the rotated file.',
    ],
    faq: [
      { q: 'Which option fixes a sideways scan?', a: 'If the top of the page points left, choose 90 degrees clockwise; if it points right, choose 90 degrees counter-clockwise.' },
      { q: 'Does rotating twice stack?', a: 'Yes, the rotation is added to whatever the page already has. Running the tool again on the output rotates it further.' },
      { q: 'Is the content re-rendered or degraded?', a: 'No. Only the page rotation flag changes, so text stays sharp and selectable.' },
    ],
  },
  'pdf-duplicate-pages': {
    steps: [
      'Drop a PDF onto the tool.',
      'Enter the pages to duplicate, such as 1 or 2-3.',
      'Set Extra copies of each; 1 means every chosen page appears twice.',
      'Run it and download the PDF.',
    ],
    faq: [
      { q: 'Where do the copies go?', a: 'Each copy is placed in place, right after its original page, rather than at the end of the document.' },
      { q: 'When is this useful?', a: 'Common cases are repeating a form page that must be filled in several times, or printing multiple copies of a cover sheet.' },
      { q: 'Does file size double?', a: 'Not necessarily, but it grows with each added page, especially if the duplicated pages contain large images.' },
    ],
  },
  'pdf-reverse-pages': {
    steps: [
      'Drop a PDF onto the tool.',
      'Run it; there are no settings to choose.',
      'Download the PDF, which now starts with the last page.',
    ],
    faq: [
      { q: 'Why reverse a PDF?', a: 'Scanners that feed pages face-down often produce a document in backwards order, and some printers stack output in reverse.' },
      { q: 'Does it change the pages themselves?', a: 'No, only their order. Orientation and content are untouched.' },
      { q: 'What if I need a custom order instead?', a: 'Use Reorder PDF Pages and type the sequence you want.' },
    ],
  },
  'pdf-odd-even-pages': {
    steps: [
      'Drop a PDF onto the tool.',
      'Choose Keep: odd pages (1, 3, 5...) or even pages (2, 4, 6...).',
      'Run it and download the filtered PDF.',
    ],
    faq: [
      { q: 'How does this help with duplex scans?', a: 'If a single-sided scanner scanned fronts then backs, you can split them into odd and even files and recombine them with Merge Front & Back Scans.' },
      { q: 'What if there are no even pages?', a: 'A one-page PDF has no even pages, and the tool reports an error rather than creating an empty file.' },
      { q: 'Can I get both sets?', a: 'Run the tool twice, once with each choice, to produce two separate PDFs.' },
    ],
  },
  'pdf-page-numbers': {
    steps: [
      'Drop a PDF onto the tool.',
      'Set the Format, using {n} for the page number and {total} for the page count, for example Page {n} of {total}.',
      'Choose a position, first number, font and font size; tick Skip the first page to leave a cover unnumbered.',
      'Run it and download the numbered PDF.',
    ],
    faq: [
      { q: 'How do I start numbering at a different number?', a: 'Change First number. Useful when this PDF is a later chapter of a longer document.' },
      { q: 'Does skipping the cover shift the numbers?', a: 'The cover is simply left unstamped; the other pages are numbered from your First number setting in file order.' },
      { q: 'Which fonts are available?', a: 'Helvetica, Times and Courier, which are built into every PDF reader.' },
    ],
  },
  'pdf-header-footer': {
    steps: [
      'Drop a PDF onto the tool.',
      'Fill in any of the six slots: header left, center or right and footer left, center or right.',
      'Use tokens where needed: {n} page number, {total} page count, {date} today, {file} file name.',
      'Set the font size, run it and download the PDF.',
    ],
    faq: [
      { q: 'Do I have to fill every slot?', a: 'No. Fill in at least one; empty slots are left blank. Footer center starts with "Page {n} of {total}".' },
      { q: 'Can I use accented or non-Latin characters?', a: 'The text uses standard PDF fonts, so characters outside the basic Latin set may be replaced. Keep headers to plain text.' },
      { q: 'Will long text collide with other slots?', a: 'It can. Keep the left, center and right texts short or reduce the font size.' },
    ],
  },
  'pdf-add-date': {
    steps: [
      'Drop a PDF onto the tool.',
      'Leave the date blank for today, or type one as YYYY-MM-DD.',
      'Pick a display format, an optional label such as "Received:", a position and font size.',
      'Tick First page only if you do not need it on every page, then run and download.',
    ],
    faq: [
      { q: 'Which date formats are offered?', a: 'ISO (2026-12-13), long (December 13, 2026), day/month/year and month/day/year. Pick the one your reader expects to avoid confusion.' },
      { q: 'What does today mean?', a: 'It uses your device clock at the moment you run the tool.' },
      { q: 'Is the date a verified timestamp?', a: 'No. It is plain text drawn on the page and proves nothing by itself.' },
    ],
  },
  'pdf-bates-numbering': {
    steps: [
      'Drop a PDF onto the tool.',
      'Enter a Prefix (for example CASE-), a Start number, the number of Digits for zero padding and an optional Suffix.',
      'Choose where the label goes and its font size.',
      'Run it and download the stamped PDF.',
    ],
    faq: [
      { q: 'What does a Bates label look like?', a: 'With prefix ABC-, start 1 and 6 digits you get ABC-000001, ABC-000002 and so on, one per page.' },
      { q: 'How do I continue numbering across several PDFs?', a: 'Set Start number to the next unused number when you process the following file.' },
      { q: 'Is this suitable for legal discovery?', a: 'It produces the standard sequential labels, but confirm your court or counsel\'s formatting rules for position and prefix.' },
    ],
  },
  'pdf-metadata-editor': {
    steps: [
      'Drop a PDF; the existing values are loaded into the fields.',
      'Edit Title, Author, Subject, Keywords (comma separated), Creator or Producer.',
      'Run it and download the PDF with the updated properties.',
    ],
    faq: [
      { q: 'Where does this metadata show up?', a: 'In the document properties of PDF readers, in search indexes and sometimes as the browser tab title when the PDF is opened.' },
      { q: 'Can I clear a field?', a: 'Yes, empty the field and save. To strip everything at once, use Remove PDF Metadata.' },
      { q: 'Is my file uploaded to read its properties?', a: 'No. The properties are read and written in your browser, so titles and author names are not shared.' },
    ],
  },
  'pdf-remove-metadata': {
    steps: [
      'Drop a PDF onto the tool.',
      'Run it to clear the document info and remove the XMP metadata stream.',
      'Download the cleaned copy, named with a "clean-" prefix.',
    ],
    faq: [
      { q: 'What gets removed?', a: 'Author, title, subject, keywords, creator, producer and the XMP metadata block that many editors embed.' },
      { q: 'Does it remove text visible on the pages?', a: 'No. Page content is untouched, so names or addresses printed on the pages remain. Use Redact PDF for that.' },
      { q: 'Why do this before sharing?', a: 'Metadata can reveal your name, your company software or draft titles you would rather not send out.' },
    ],
  },
  'pdf-page-counter': {
    steps: [
      'Drop a PDF onto the tool.',
      'Read the page count and file size shown in the result.',
      'Download the small text report if you need to keep a record.',
    ],
    faq: [
      { q: 'Does it work on big files?', a: 'Yes. Only the page structure is read, so even large PDFs are counted quickly.' },
      { q: 'Why might the count differ from the page labels in my reader?', a: 'Some PDFs use labels like i, ii, iii for front matter. This tool counts the physical pages in the file.' },
      { q: 'Is the file read by a server?', a: 'No, the count is computed locally in your browser.' },
    ],
  },
  'pdf-page-info': {
    steps: [
      'Drop a PDF onto the tool.',
      'Review the list that shows each page\'s size, orientation and the closest standard paper size.',
      'Download the report as a text file if you need it.',
    ],
    faq: [
      { q: 'Which units are shown?', a: 'Sizes are listed in points, inches and millimetres so you can compare with print specifications.' },
      { q: 'Why does one page have a different size?', a: 'Merged documents often mix sizes, for example a Letter page inside an A4 file. Use Resize PDF Pages to make them uniform.' },
      { q: 'How is a rotated page reported?', a: 'The tool reads the page rotation as stored in the file, so a scan flagged as rotated is reported accordingly.' },
    ],
  },
  'text-to-pdf': {
    steps: [
      'Type or paste your text into the Text box; line breaks are kept and long lines wrap.',
      'Choose a font (Helvetica, Times or Courier), a font size and a page size.',
      'Set the margin in millimetres.',
      'Run it and download text.pdf.',
    ],
    faq: [
      { q: 'Why do some characters turn into question marks?', a: 'The built-in PDF fonts only cover Latin-1, so characters outside that set, such as emoji or non-Latin scripts, are replaced with "?".' },
      { q: 'How many pages will it make?', a: 'As many as the text needs at your chosen font size and margin; the result summary shows the page count.' },
      { q: 'Which font suits code or logs?', a: 'Courier is monospaced, so columns and indentation line up.' },
    ],
  },
  'markdown-to-pdf': {
    steps: [
      'Paste your Markdown into the editor; a short sample is provided.',
      'Set the base font size, page size and margin in millimetres.',
      'Run it and download markdown.pdf.',
    ],
    faq: [
      { q: 'What Markdown is supported?', a: 'Headings, paragraphs, lists, quotes, code blocks and tables are laid out. Bold, italic, links and images are flattened to plain text.' },
      { q: 'Can I include images?', a: 'No, images are not rendered. For richer layout, use HTML to PDF and print through your browser.' },
      { q: 'Will non-English text work?', a: 'Standard PDF fonts are used, so characters outside the Latin-1 range may not display correctly.' },
    ],
  },
  'html-to-pdf': {
    steps: [
      'Paste your HTML into the box.',
      'Run it; your browser\'s print dialog opens with the rendered page.',
      'Choose Save as PDF as the destination and save.',
    ],
    faq: [
      { q: 'Why does a print dialog appear instead of a download?', a: 'The PDF is produced by your browser\'s own print engine, which gives the same result as printing that page.' },
      { q: 'Do scripts in my HTML run?', a: 'No, scripts are disabled. Only the static markup and CSS are rendered.' },
      { q: 'How can I control page breaks and size?', a: 'Use CSS print rules such as page-break-before in your HTML, and set paper size and margins in the print dialog.' },
    ],
  },
  'pdf-crop': {
    steps: [
      'Drop a PDF onto the tool.',
      'Enter how many millimetres to trim from the top, bottom, left and right (10 mm each by default).',
      'Run it and download the cropped PDF.',
    ],
    faq: [
      { q: 'Is the cropped content deleted?', a: 'No. It is hidden outside the new page box but still stored in the file, so do not use this to hide sensitive material. Use Redact PDF for that.' },
      { q: 'Are the same margins applied to every page?', a: 'Yes, all pages are cropped by the same amounts.' },
      { q: 'What if I crop too much?', a: 'If the values leave almost nothing of the page, the tool reports an error.' },
    ],
  },
  'pdf-resize-pages': {
    steps: [
      'Drop a PDF onto the tool.',
      'Choose a target size: A4, Letter, A3, A5, Legal or Tabloid.',
      'Leave Keep each page\'s portrait/landscape orientation ticked unless you want everything in one orientation.',
      'Run it and download the resized PDF.',
    ],
    faq: [
      { q: 'Is content scaled or cropped?', a: 'Each page is scaled to fit the new size, so nothing is cut off, but you may see extra white space on one axis.' },
      { q: 'Do links and form fields survive?', a: 'No. The pages are redrawn onto the new sheet, so links and fillable fields are not carried over.' },
      { q: 'When is this useful?', a: 'For printing a mixed-size document uniformly, for example converting US Letter files to A4.' },
    ],
  },
  'pdf-add-margins': {
    steps: [
      'Drop a PDF onto the tool.',
      'Set the top, bottom, left and right margins in millimetres.',
      'Tick Keep page size to shrink content inside the margins instead of enlarging each page.',
      'Run it and download the PDF.',
    ],
    faq: [
      { q: 'What is the difference between the two modes?', a: 'Unticked, each page grows larger by the margin amounts. Ticked, the page stays the same size and the content is scaled down to fit.' },
      { q: 'Why add margins?', a: 'To leave room for hole punches, binding or handwritten notes, or when a printer cuts off the edge of full-bleed pages.' },
      { q: 'Are links preserved?', a: 'No, links and form fields are not carried over after the pages are redrawn.' },
    ],
  },
  'pdf-nup': {
    steps: [
      'Drop a PDF onto the tool.',
      'Choose Pages per sheet: 2, 4, 6 or 9.',
      'Pick the sheet size and whether to draw borders around each page.',
      'Run it and download the combined PDF.',
    ],
    faq: [
      { q: 'How are the pages arranged?', a: 'Two per sheet goes side by side in landscape, four makes a 2 by 2 grid, six a 3 by 2 landscape grid and nine a 3 by 3 grid.' },
      { q: 'Will 9 per sheet be readable?', a: 'Each page is shrunk a lot, so it suits slide handouts with large text rather than dense documents.' },
      { q: 'Does this make a folded booklet?', a: 'No. For fold-in-half printing use PDF Booklet Maker.' },
    ],
  },
  'pdf-booklet': {
    steps: [
      'Drop a PDF onto the tool.',
      'Tick Draw fold guide if you want a line down the centre of each sheet.',
      'Run it and download the booklet PDF.',
      'Print double-sided, flipping on the short edge, then fold the stack in half.',
    ],
    faq: [
      { q: 'Why are blank pages added?', a: 'Booklets need a multiple of four pages, so blanks are appended to fill the last sheet. The result message tells you how many.' },
      { q: 'Which duplex setting should I use?', a: 'Choose double-sided printing that flips on the short edge. The wrong edge makes the back pages upside down.' },
      { q: 'What page size will it produce?', a: 'Two original pages sit side by side on each sheet side, so the sheet is wider than the originals.' },
    ],
  },
  'pdf-interleave': {
    steps: [
      'Drop the Front sides (odd pages) PDF in the first slot and the Back sides PDF in the second.',
      'Keep Back-side scan is in reverse order ticked (it is on by default) if you flipped the stack and scanned the backs last page first; untick it if the backs are already in order.',
      'Run it and download interleaved.pdf.',
    ],
    faq: [
      { q: 'What is this for?', a: 'A single-sided scanner scans a double-sided stack twice. This tool merges the two scans into one document with fronts and backs alternating.' },
      { q: 'How do I know if the back scan is reversed?', a: 'If you flipped the whole stack over without re-ordering it, the backs come out last page first and the box should stay ticked. Untick it if the backs are already in order.' },
      { q: 'What if the page counts differ?', a: 'The extra pages from the longer file are appended at the end, and the result message points this out.' },
    ],
  },
  'pdf-extract-images': {
    steps: [
      'Drop a PDF onto the tool.',
      'Set Skip images smaller than (px) to ignore tiny icons and decorations; 16 is the default.',
      'Run it and download the ZIP of PNG files.',
    ],
    faq: [
      { q: 'Why did it find no images?', a: 'Vector graphics and charts are drawn as shapes, not images. A scanned PDF may also be one big page image, which is extracted as a single file.' },
      { q: 'Are images saved at original quality?', a: 'They are decoded from the PDF and saved as PNG at their embedded resolution, so you get what the file contains.' },
      { q: 'Is the PDF uploaded?', a: 'No. Images are pulled out and zipped in your browser.' },
    ],
  },
  'pdf-compare': {
    steps: [
      'Drop the Original PDF in the first slot and the Changed PDF in the second.',
      'Leave Ignore whitespace-only differences ticked to skip spacing noise.',
      'Click Run and read the line-by-line diff of removed and added text shown on the page.',
    ],
    faq: [
      { q: 'Does it compare appearance too?', a: 'No, it compares extracted text only. Changes to images, colours or layout will not show up.' },
      { q: 'What do the counts mean?', a: 'The summary lists how many lines were removed from the first file and added in the second. If both are zero, the text is identical.' },
      { q: 'Why is there little to compare for scans?', a: 'Scanned PDFs have no text layer, and OCR is not performed, so there is almost nothing to diff.' },
    ],
  },
  'pdf-redact': {
    steps: [
      'Drop a PDF onto the tool.',
      'Enter words or phrases to black out in Text to redact, one per line (matching ignores case).',
      'Optionally add manual areas in the form "page x% y% w% h%", measured from the top-left, or "all" for every page.',
      'Choose a quality (110, 150 or 220 dpi) and download the redacted PDF.',
    ],
    faq: [
      { q: 'Is the hidden text really removed?', a: 'Yes. Pages with redactions are converted to images with black boxes burned in, so the covered text no longer exists in the file.' },
      { q: 'What is the trade-off?', a: 'Redacted pages lose selectable text and may increase in size. Pages with no redactions can stay as they were.' },
      { q: 'What if nothing is found?', a: 'If no match or area applies, the tool reports it and produces no file. Check spelling or switch to a manual area.' },
    ],
  },
  'pdf-flatten-form': {
    steps: [
      'Fill in the form fields in your usual PDF reader and save the file.',
      'Drop the filled PDF onto this tool.',
      'Run it and download the flattened copy.',
    ],
    faq: [
      { q: 'What does flattening do?', a: 'It bakes the field values into the page as ordinary content, so the form can no longer be edited or accidentally changed.' },
      { q: 'It says there are no form fields. Why?', a: 'The PDF has no fillable fields, which is common for scanned forms or those printed to PDF. There is nothing to flatten.' },
      { q: 'Can I undo it?', a: 'No, so keep the original fillable file if you may need to change answers later.' },
    ],
  },
  'pdf-size-analyzer': {
    steps: [
      'Drop a PDF onto the tool.',
      'Click Run.',
      'Read the report: for each category (Images, Embedded fonts, Form XObjects, Structure streams, Metadata, page content and other streams, and structure/dictionaries) it lists the object count, size and percentage of the file. A "Largest images" list of up to ten images, with pixel size and filter, follows when the PDF contains images.',
      'Use Copy or Download (size-analysis.txt) to keep the report, then decide whether to compress images or simplify the source file.',
    ],
    faq: [
      { q: 'Why is my PDF so large?', a: 'Usually because of high-resolution images, followed by embedded fonts. The breakdown shows which is the main cause.' },
      { q: 'Are the numbers exact?', a: 'No. They are approximate, based on the compressed stream sizes as stored in the file.' },
      { q: 'How do I shrink it afterwards?', a: 'If images dominate, run it through the PDF Compressor tool or re-export the source with lower image resolution.' },
      { q: 'Does it change my file?', a: 'No, it only reports. Nothing is modified or uploaded.' },
    ],
  },
  'pdf-word-counter': {
    steps: [
      'Drop a PDF onto the tool.',
      'Read the word count, character count and estimated reading time.',
    ],
    faq: [
      { q: 'Why does it say no text was found?', a: 'The PDF is likely scanned images. There is no OCR here, so only PDFs with a real text layer can be counted.' },
      { q: 'Are headers, footers and page numbers counted?', a: 'Yes, anything stored as text is included, so counts can run slightly higher than the body text alone.' },
      { q: 'How is reading time worked out?', a: 'It is estimated from the word count at an average adult reading speed, so treat it as a rough guide.' },
    ],
  },
  'pdf-to-html': {
    steps: [
      'Drop a PDF onto the tool.',
      'Click Run; each page becomes a section with a "Page N" heading and the HTML appears on the page.',
      'Click Copy to copy the HTML, or Download to save it as an .html file named after your PDF.',
    ],
    faq: [
      { q: 'Will the layout be preserved?', a: 'No. This is a text-only conversion; paragraphs are guessed from line breaks and images, fonts and columns are not kept.' },
      { q: 'Why is the output empty for my scan?', a: 'Scanned PDFs have no text layer and OCR is not supported, so there is nothing to convert.' },
      { q: 'Can I style the result?', a: 'The page includes a small basic stylesheet. Edit it, or paste the body into your own template.' },
    ],
  },
  'pdf-unlock': {
    steps: [
      'Drop a password-protected PDF and enter its password when asked.',
      'Choose an output quality: 110, 150 or 220 dpi.',
      'Run it and download the unprotected copy.',
    ],
    faq: [
      { q: 'Can this crack a PDF I do not have the password for?', a: 'No. You must know the password; the tool only removes the protection from a file you can already open.' },
      { q: 'Why is the new file larger and not searchable?', a: 'Each page is re-rendered as an image into a fresh PDF, so text is no longer selectable and the size can grow. Higher dpi looks sharper but is bigger.' },
      { q: 'Is the password sent anywhere?', a: 'No, the password is used locally in your browser to open the file and is never transmitted.' },
    ],
  },
  'json-csv-converter': {
    steps: [
      'Paste JSON or CSV into the input box.',
      'Click JSON → CSV for an array of objects, or CSV → JSON for a table with a header row.',
      'Check the result in the output pane.',
      'Copy it, or click Save to download converted.csv or converted.json.',
    ],
    faq: [
      { q: 'How are nested objects handled?', a: 'Nested keys are flattened into columns when converting to CSV, and rebuilt into nested objects when converting back.' },
      { q: 'Do all objects need the same keys?', a: 'No. The CSV columns are the union of all keys; missing values are left blank.' },
      { q: 'Why does it say Invalid JSON?', a: 'Usually a trailing comma, single quotes or an unquoted key. Fix the syntax and try again.' },
    ],
  },
  'chart-generator': {
    steps: [
      'Enter a Chart Title and choose bar, line or donut.',
      'Type or paste your data in the CSV Data (Label, Value) box as label, value pairs, one per line. A header row such as "Label,Value" is detected and skipped automatically.',
      'Check the live preview and edit the data until it looks right.',
      'Export with the SVG or PNG button.',
    ],
    faq: [
      { q: 'What data format is expected?', a: 'Two columns: a label, then a number, such as "Jan, 120". Non-numeric values are treated as 0.' },
      { q: 'SVG or PNG?', a: 'SVG stays sharp at any size and is editable in design tools. PNG (1920 x 1080 on a white background) is simpler for slides and documents.' },
      { q: 'Why is my donut chart empty?', a: 'Donut charts use only positive values, so zero, negative or non-numeric rows are left out. At least one positive value is needed.' },
      { q: 'Can I plot several series?', a: 'No, the chart takes one value per label. Create separate charts for different series.' },
    ],
  },
  'csv-analyzer': {
    steps: [
      'Paste your CSV into the input box.',
      'Pick the delimiter and keep First row is header ticked if you have column names.',
      'Run it to see row and column counts and a profile of each column.',
    ],
    faq: [
      { q: 'What is reported per column?', a: 'The detected type (number, boolean, date or text), empty and unique counts and, for numbers, min, max, mean, median and standard deviation. Text columns show the five most common values.' },
      { q: 'How is a column\'s type decided?', a: 'A column counts as a number only if every non-empty value is numeric, so one stray word makes it text.' },
      { q: 'Is my data uploaded?', a: 'No, the profile is calculated in your browser, so customer lists and exports stay with you.' },
    ],
  },
  'csv-cleaner': {
    steps: [
      'Paste your CSV into the input box.',
      'Tick the clean-ups you want, such as trim whitespace, remove empty rows or columns, remove duplicate rows, normalize headers to snake_case or lowercase values.',
      'Run it and copy or download the tidied CSV.',
    ],
    faq: [
      { q: 'What does header normalization do?', a: 'It lowercases header names and replaces spaces and symbols with underscores, so "First Name (Legal)" becomes first_name_legal.' },
      { q: 'Does trimming change spacing inside values?', a: 'Yes, it also collapses runs of repeated spaces inside a cell into one.' },
      { q: 'Are duplicates compared on the whole row?', a: 'Yes, rows must match in every column. To dedupe by key columns, use Duplicate Row Finder.' },
    ],
  },
  'csv-validator': {
    steps: [
      'Paste your CSV.',
      'Choose the delimiter.',
      'Run it and read the verdict: VALID or INVALID plus a list of issues with row numbers.',
    ],
    faq: [
      { q: 'What problems are detected?', a: 'Rows with too many or too few fields, empty or duplicate header names and quoting errors such as an unclosed quote.' },
      { q: 'Why do row numbers seem off by one?', a: 'Row 1 is the header, so the first data row is reported as row 2, matching the line number in a text editor.' },
      { q: 'How do I fix a ragged row?', a: 'Usually a value contains a comma without being wrapped in double quotes. Add the quotes or choose a different delimiter.' },
    ],
  },
  'csv-delimiter-converter': {
    steps: [
      'Paste your CSV.',
      'Set From to the current delimiter and To to Comma, Tab, Semicolon or Pipe.',
      'Optionally tick Quote all fields.',
      'Run it and copy or download the converted file.',
    ],
    faq: [
      { q: 'Why would I need a semicolon?', a: 'Many European versions of Excel use semicolons because the comma is their decimal separator. A comma CSV opens as one column there.' },
      { q: 'Are values containing the new delimiter handled?', a: 'Yes, they are quoted automatically so the columns stay aligned.' },
      { q: 'What does Quote all fields do?', a: 'It wraps every value in double quotes, which some importers require, even for plain numbers.' },
    ],
  },
  'tsv-csv-converter': {
    steps: [
      'Paste your data.',
      'Choose the direction: TSV to CSV or CSV to TSV.',
      'Run it and copy or download the result.',
    ],
    faq: [
      { q: 'What is TSV?', a: 'Tab-separated values: like CSV, but fields are separated by a tab. Cells copied out of a spreadsheet and pasted as text are usually TSV.' },
      { q: 'What about commas or quotes inside values?', a: 'They are quoted properly when writing CSV, so the converted file reads back correctly.' },
      { q: 'Can I paste straight from Excel or Google Sheets?', a: 'Yes. Copy the cells, paste them in and choose TSV to CSV.' },
    ],
  },
  'column-split-merge': {
    steps: [
      'Paste your CSV with a header row.',
      'Choose Split column or Merge columns.',
      'Enter the column name or number (comma-separated for merging), the separator and, optionally, names for the new columns.',
      'Run it and copy the result.',
    ],
    faq: [
      { q: 'How do I split a full name?', a: 'Choose Split column, enter the name column, use a space as the separator and name the new columns, for example first,last.' },
      { q: 'Are the original columns kept?', a: 'Yes, new columns are added at the end and the originals stay, so you can delete them afterwards.' },
      { q: 'What if a column name does not match?', a: 'The error lists the available column names so you can correct the spelling, or you can use the column number instead.' },
    ],
  },
  'sort-filter-data': {
    steps: [
      'Paste your CSV with a header row.',
      'Enter the column to Sort by, choose ascending or descending, and set Compare as to Auto, Number or Text.',
      'To filter, enter the filter column, pick an operator (equals, contains, >, is empty and others) and a value.',
      'Run it and copy the rows.',
    ],
    faq: [
      { q: 'Why does 10 sort before 9?', a: 'The values were compared as text. Set Compare as to Number, or leave it on Auto, which picks numeric when the whole column is numbers.' },
      { q: 'Which happens first, filtering or sorting?', a: 'Rows are filtered first and the remaining rows are then sorted.' },
      { q: 'Where do empty values go?', a: 'Blank cells are always placed at the end of the sorted column.' },
    ],
  },
  'duplicate-row-finder': {
    steps: [
      'Paste your CSV.',
      'Enter key columns separated by commas to match on specific fields, or leave blank to compare entire rows.',
      'Tick Ignore case if "ALICE" and "alice" should count as the same.',
      'Choose output: Report, Unique rows (CSV) or Duplicates only (CSV).',
    ],
    faq: [
      { q: 'What does the report show?', a: 'The total rows, unique rows and number of duplicates, and for each group the file line numbers where it appears so you can find them in the source.' },
      { q: 'Which copy is kept in Unique rows?', a: 'The first occurrence of each row or key is kept and later ones are dropped.' },
      { q: 'How do I find duplicate customers by email?', a: 'Enter the email column as the key and tick Ignore case so that capitalisation differences are caught.' },
    ],
  },
  'missing-value-analyzer': {
    steps: [
      'Paste your CSV with a header row.',
      'Optionally add extra tokens, comma-separated, to treat as missing, such as unknown or TBD.',
      'Run it and read the table of missing counts and percentages per column.',
    ],
    faq: [
      { q: 'What counts as missing by default?', a: 'Empty cells and the values NA, N/A, null, NaN, none, a dash and a question mark, ignoring case.' },
      { q: 'What does the summary line tell me?', a: 'How many rows contain at least one missing value and how many are fully complete.' },
      { q: 'Does it fill or delete the gaps?', a: 'No, it only reports. Use CSV Cleaner or Sort & Filter Data to remove incomplete rows.' },
    ],
  },
  'statistics-calculator': {
    steps: [
      'Enter numbers separated by spaces, commas or new lines.',
      'Run it to see the count, sum, mean, median, mode, min, max and range.',
      'Read the variance, standard deviation, quartiles and percentiles below.',
    ],
    faq: [
      { q: 'Population or sample standard deviation?', a: 'Both are given. Use the sample figure when your numbers are a subset of a larger group, and the population figure when you have every value.' },
      { q: 'What if there is no mode?', a: 'If all values are unique it reports that there is none; if several tie, all are listed.' },
      { q: 'Can I paste text with other words?', a: 'Yes. The tool picks out the numbers, including negatives, decimals and scientific notation, and ignores everything else.' },
    ],
  },
  'csv-to-sql': {
    steps: [
      'Paste your CSV with a header row.',
      'Set the Table name and choose a dialect: PostgreSQL, MySQL, SQL Server or SQLite.',
      'Choose Rows per INSERT, whether to include CREATE TABLE, and whether empty values become NULL.',
      'Run it and copy or download the .sql file.',
    ],
    faq: [
      { q: 'How are column types chosen?', a: 'From the data: whole numbers become INTEGER, other numbers NUMERIC, true/false BOOLEAN and the rest text. Review them before using in production.' },
      { q: 'Why does the dialect matter?', a: 'It changes how names are quoted: double quotes, backticks for MySQL or square brackets for SQL Server.' },
      { q: 'Are quotes in values escaped?', a: 'Yes, single quotes are doubled so names like O\'Brien do not break the statement. Still review generated SQL before running it on a live database.' },
    ],
  },
  'json-to-sql': {
    steps: [
      'Paste a JSON array of objects.',
      'Set the Table name and choose a dialect.',
      'Choose Rows per INSERT and whether to include CREATE TABLE.',
      'Run it and copy or download the SQL.',
    ],
    faq: [
      { q: 'What if objects have different keys?', a: 'Columns are the union of all keys, and missing values are inserted as NULL.' },
      { q: 'How are nested objects or arrays stored?', a: 'They are written as JSON text in a single column, so you may want to flatten the data first.' },
      { q: 'Does it accept a single object?', a: 'Yes, a lone object is treated as a one-row array. Anything else, such as an array of plain values, is rejected.' },
    ],
  },
  'mock-data-generator': {
    steps: [
      'List your fields one per line as name:type, for example email:email or age:int(18,65).',
      'Set the number of Rows (up to 10,000) and the Format, JSON or CSV.',
      'Run it and copy or download the generated data.',
    ],
    faq: [
      { q: 'Which types are available?', a: 'id, uuid, firstname, lastname, fullname, email, phone, int, float, bool, date, datetime, city, country, company, word, sentence, ip, url, color and username. An unknown type produces an error listing them all.' },
      { q: 'How do I limit a number\'s range?', a: 'Add a range in brackets, such as int(1,100) or float(0,5).' },
      { q: 'Is the data real?', a: 'No. It is randomly made up from small built-in lists with example.com addresses, so it is safe for demos and tests. It changes on every run.' },
    ],
  },
};
