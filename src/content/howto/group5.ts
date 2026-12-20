import type { HowTo } from '../howto';

export const GROUP5: Record<string, HowTo> = {
  // ---------------------------------------------------------------- design
  'gradient-generator': {
    steps: [
      'Pick the gradient type: linear, radial or conic.',
      'Choose the start and end colours with the colour pickers.',
      'For linear and conic gradients, drag the Angle slider (0 to 360). It is hidden for radial gradients.',
      'Check the live preview, then press Copy CSS.',
    ],
    faq: [
      { q: 'What is the difference between the three types?', a: 'Linear blends colours along a straight line at the angle you set. Radial spreads outward from the centre in a circle. Conic sweeps colours around a centre point, like a colour wheel or pie chart, and ends back on the start colour.' },
      { q: 'What does the angle mean?', a: '0deg points up, 90deg points right, 180deg points down. For conic gradients the angle sets where the sweep starts.' },
      { q: 'Can I use more than two colours?', a: 'No. The tool has a start and an end colour. For more stops, copy the output and add extra colour stops by hand.' },
      { q: 'What exactly gets copied?', a: 'A full declaration such as background: linear-gradient(135deg, #4f46e5, #06b6d4); that you can paste into any rule.' },
    ],
  },
  'palette-generator': {
    steps: [
      'Look at the five colours shown when the tool opens.',
      'Click the lock icon under any colour you want to keep.',
      'Press Generate Palette to re-roll only the unlocked colours.',
      'Click a swatch to copy its hex code, or press Copy CSS Variables to copy all five as --color-1 to --color-5.',
    ],
    faq: [
      { q: 'How are the colours chosen?', a: 'Unlocked swatches get a random hue with moderate to high saturation and mid-range lightness. Locking is how you steer the result: lock your brand colour and keep re-rolling the others.' },
      { q: 'Will the palette pass accessibility checks?', a: 'Not automatically. Random colours can be too close in brightness for readable text, so test text and background pairs in the WCAG Contrast Checker.' },
      { q: 'What can I export?', a: 'CSS variables, copied to the clipboard as a :root block. There is no JSON export, so copy swatches one by one if you need hex values for tokens.' },
    ],
  },
  'contrast-checker': {
    steps: [
      'Type a hex code (3 or 6 digits) or use the picker for the foreground (text) colour.',
      'Do the same for the background colour.',
      'Read the contrast ratio and the PASS or FAIL badges for AA and AAA, normal and large text.',
      'Check the sample text preview on the right, and adjust a colour until the rows you need pass.',
    ],
    faq: [
      { q: 'What ratios do I need?', a: 'WCAG AA requires 4.5:1 for normal text and 3:1 for large text (about 18pt, or 14pt bold). AAA raises these to 7:1 and 4.5:1.' },
      { q: 'How is the ratio calculated?', a: 'It compares the relative luminance of the two colours: (lighter + 0.05) / (darker + 0.05), giving a value from 1:1 up to 21:1.' },
      { q: 'Does it work for icons and borders?', a: 'The ratio is the same maths. WCAG asks for at least 3:1 for meaningful graphics and interface component boundaries.' },
    ],
  },
  'css-generator': {
    steps: [
      'Drag the Offset X, Offset Y, Blur, Spread and Border Radius sliders in the Box Shadow & Border Radius panel and watch the preview card change.',
      'Press Copy CSS to copy the border-radius and box-shadow lines shown in the code box.',
      'Further down, set the base size (12 to 24 px) and pick a ratio in the Typography Scale Generator.',
      'Read the six sizes shown, from large headings down to small text, and copy the pixel values by hand.',
    ],
    faq: [
      { q: 'Can I set different corners separately?', a: 'No. This tool has a single Border Radius slider that applies to all four corners. For separate corners use the Border Radius Generator.' },
      { q: 'What do blur and spread do in a shadow?', a: 'Blur softens the edge of the shadow. Spread grows (positive) or shrinks (negative) the shadow before blurring.' },
      { q: 'Can I change the shadow colour?', a: 'No. The shadow colour is fixed to a soft dark tone (rgba(15, 23, 42, 0.18)). Edit it in the copied CSS, or use the Shadow Generator for colour and opacity controls.' },
      { q: 'Does the type scale produce CSS?', a: 'No. It shows a preview and the rounded pixel size for each step; the Copy CSS button only covers the shadow and radius. The Type Scale Generator tool outputs CSS variables.' },
    ],
  },
  'color-extractor': {
    steps: [
      'Drop an image onto the tool or click to browse.',
      'Set the number of colours with the slider (2 to 16, default 8).',
      'Review the dominant colours shown as swatches with HEX, RGB and the share of the image each covers.',
      'Click a swatch to copy its HEX, or use Copy all HEX, Copy CSS variables or Copy JSON.',
    ],
    faq: [
      { q: 'How does it pick colours?', a: 'It shrinks the image, then splits its pixels into the number of colour groups you asked for (median cut) and averages each group. More colours picks up smaller accents.' },
      { q: 'Why does a colour I see not appear?', a: 'Small details cover few pixels, so they get merged into the nearest larger group. Increase the number of colours to capture them.' },
      { q: 'Is my image uploaded?', a: 'No. The image is read and analysed locally in your browser tab and never leaves your device.' },
    ],
  },
  'screenshot-studio': {
    steps: [
      'Drop a screenshot onto the tool or choose an image file.',
      'Pick a Device frame: Browser window, App window, Phone or No frame. For a browser frame you can edit the address bar text and tick Dark window.',
      'Choose a Background: one of seven preset gradients (with an angle slider), a solid colour, or Transparent.',
      'Adjust Padding, Corner radius (not for the phone frame) and Shadow, then pick PNG, JPG or WebP and press Download.',
    ],
    faq: [
      { q: 'What format is the download?', a: 'PNG, JPG or WebP, chosen in the Format menu next to the Download button. JPG and WebP have a quality slider.' },
      { q: 'How do I make the background transparent?', a: 'Set Background to Transparent and download as PNG or WebP. JPG cannot hold transparency, so the empty area is filled with white.' },
      { q: 'Can I pick my own gradient colours?', a: 'No. You choose from seven preset gradients and set their angle.' },
      { q: 'Can I move or zoom the screenshot inside the frame?', a: 'No. The screenshot fills the frame at its own proportions (wide images are scaled down to 1600 px). Crop it first if you need a different area.' },
      { q: 'Does my screenshot leave my computer?', a: 'No. The framing and shadows are drawn locally in the browser, so unreleased designs stay private.' },
    ],
  },
  'placeholder-image': {
    steps: [
      'Enter the width and height in pixels, or press a preset such as 1280x720 or 1200x630.',
      'Choose the Background and Text colour, and type Custom text if you do not want the size shown.',
      'For PNG, JPG or WebP, pick the Format (and quality for JPG or WebP) beside the Download button and press it.',
      'For a scalable file, press Download SVG instead.',
    ],
    faq: [
      { q: 'Which format should I pick?', a: 'SVG stays tiny and sharp at any size. PNG, JPG and WebP are better when a tool or platform only accepts raster images.' },
      { q: 'What text appears on the image?', a: 'By default the image shows its own dimensions, such as 800 x 600, over faint diagonal lines. Custom text replaces the dimensions.' },
      { q: 'Is there a size limit?', a: 'Width and height are capped at 8000 px each; larger values are clamped. Very large images can still be slow to export.' },
    ],
  },
  'image-to-ascii': {
    steps: [
      'Drop an image onto the tool.',
      'Set the width in characters (20 to 250, default 100); more characters means more detail.',
      'Choose a character set (Standard, Detailed, Blocks, Binary or Simple), then adjust contrast and tick Invert brightness if the picture looks reversed.',
      'Press Copy text, Download .txt or Download PNG.',
    ],
    faq: [
      { q: 'Why does my result look squashed or stretched?', a: 'Text characters are taller than they are wide. The tool compensates, but you need a monospaced font when pasting the result elsewhere.' },
      { q: 'Which images work best?', a: 'High-contrast subjects with a clear outline, such as logos, faces and silhouettes. Busy photos turn into noise.' },
      { q: 'When should I use Invert brightness?', a: 'The default maps dark pixels to dense characters, which suits black text on a light page. Invert it for light text on a dark background.' },
      { q: 'Does it upload my picture?', a: 'No. The conversion runs entirely on your device and the image is not sent anywhere.' },
    ],
  },
  'shadow-generator': {
    steps: [
      'Set the horizontal and vertical offset with the X and Y sliders.',
      'Adjust blur, spread and opacity, and choose the shadow colour.',
      'Tick Inset if you want the shadow inside the box.',
      'Copy the box-shadow line from the output.',
    ],
    faq: [
      { q: 'How do I make a soft, realistic shadow?', a: 'Use a small Y offset, a large blur, zero or negative spread and a low opacity such as 0.1 to 0.2.' },
      { q: 'Can I stack several shadows?', a: 'This tool creates one shadow at a time. CSS allows several separated by commas, so you can paste outputs together.' },
      { q: 'What does inset do?', a: 'It draws the shadow inside the element edge, which gives a pressed or recessed look.' },
    ],
  },
  'border-radius-generator': {
    steps: [
      'Drag the slider for each corner: top-left, top-right, bottom-right and bottom-left.',
      'Tick the link option to move all four corners together.',
      'Watch the preview box update.',
      'Copy the border-radius CSS.',
    ],
    faq: [
      { q: 'How do I make a perfect circle?', a: 'Use a square element and set the radius to 50% or a value at least half of the width. For pills, use a very large value on a rectangle.' },
      { q: 'What order do the four values follow?', a: 'CSS lists them clockwise from the top-left: top-left, top-right, bottom-right, bottom-left.' },
      { q: 'Does the output use px or percent?', a: 'Corner values are generated in pixels. Change them to percentages by hand if you want the shape to scale with the element.' },
    ],
  },
  'text-shadow-generator': {
    steps: [
      'Type your own sample text in the preview text box.',
      'Set the X and Y offsets and the blur radius.',
      'Choose the shadow colour and opacity.',
      'Copy the text-shadow CSS.',
    ],
    faq: [
      { q: 'How do I get a glow effect?', a: 'Set both offsets to 0, use a bright colour that matches the text and raise the blur to 10 to 20px.' },
      { q: 'Why is the text shadow hard to read?', a: 'High opacity and tiny blur can make letters look doubled. Lower the opacity or increase the blur.' },
      { q: 'Is there a spread value?', a: 'No. Unlike box-shadow, text-shadow only has offset, blur and colour, which is why spread is missing here.' },
    ],
  },
  'glassmorphism-generator': {
    steps: [
      'Choose the two backdrop colours that sit behind the glass card.',
      'Set the blur amount for the frosted effect.',
      'Adjust transparency until the card is see-through enough.',
      'Copy the CSS and apply it to your card element.',
    ],
    faq: [
      { q: 'Why does the blur do nothing on my page?', a: 'backdrop-filter only blurs what is behind the element, so there must be an image or gradient behind it. It also needs a semi-transparent background.' },
      { q: 'Is backdrop-filter widely supported?', a: 'Current Chrome, Edge, Safari and Firefox support it. Keep a solid-ish fallback background for very old browsers.' },
      { q: 'Does heavy blur hurt performance?', a: 'Large blur values on big or animated areas can be costly on weak devices. Use moderate values for scrolling or moving elements.' },
    ],
  },
  'neumorphism-generator': {
    steps: [
      'Pick the base colour, which should match your page background.',
      'Choose a shape: raised, pressed or flat.',
      'Adjust the distance slider to control how strong the soft shadows look.',
      'Copy the CSS and use the same base colour on the page background.',
    ],
    faq: [
      { q: 'Why must the element match the background?', a: 'The effect relies on a light and a dark shadow on a surface of the same colour. A different background breaks the illusion.' },
      { q: 'Is neumorphism accessible?', a: 'Low contrast between element and background can make controls hard to see. Add clear text, icons or borders for important buttons.' },
      { q: 'Which shape should I use for buttons?', a: 'Raised for normal buttons, pressed for the active or toggled-on state, flat for subtle containers.' },
    ],
  },
  'neo-brutalism-generator': {
    steps: [
      'Choose the box colour and the border colour.',
      'Set the border width with the slider.',
      'Adjust the distance to move the hard offset shadow further out.',
      'Copy the CSS and apply it to your card or button.',
    ],
    faq: [
      { q: 'What defines the neo-brutalist look?', a: 'Thick dark borders, flat saturated colours and solid shadows with no blur, offset to one corner.' },
      { q: 'How do I make a pressed hover state?', a: 'On hover, shift the element by the same distance as the shadow and set the shadow to 0. It looks like the button is pushed in.' },
      { q: 'Does it use any images?', a: 'No. It is pure CSS using border and box-shadow, so it loads instantly.' },
    ],
  },
  'css-button-generator': {
    steps: [
      'Select a style: solid, outline, soft or gradient.',
      'Choose the colours for the button.',
      'Set padding and corner radius with the sliders.',
      'Copy the CSS and add it to your button class.',
    ],
    faq: [
      { q: 'Does the CSS include hover styles?', a: 'The generator outputs the base look. Add a :hover rule yourself, for example a slightly darker colour or a small translate.' },
      { q: 'Which style is best for secondary actions?', a: 'Outline or soft buttons make good secondary actions next to a solid primary button.' },
      { q: 'How do I make a pill shaped button?', a: 'Raise the radius slider to its maximum, which rounds the ends fully.' },
    ],
  },
  'css-blob-generator': {
    steps: [
      'Set the number of points that define the shape.',
      'Raise or lower randomness to make it more regular or more wobbly.',
      'Change the seed number, or press the randomise button, to get a different blob.',
      'Copy the clip-path CSS and apply it to an element.',
    ],
    faq: [
      { q: 'What is the seed for?', a: 'The same seed always produces the same blob, so you can reproduce a shape you liked later.' },
      { q: 'How do I fill the blob with an image or colour?', a: 'clip-path cuts the element to the shape, so give that element any background or image and it will fill the blob.' },
      { q: 'Does the shape scale?', a: 'The path uses percentages, so it scales with the element size.' },
    ],
  },
  'css-clamp-generator': {
    steps: [
      'Choose the property: font-size, padding, margin, gap or width.',
      'Enter the minimum and maximum size in pixels.',
      'Enter the minimum and maximum viewport widths where scaling should start and stop.',
      'Copy the clamp() value into your CSS.',
    ],
    faq: [
      { q: 'How does clamp() work?', a: 'clamp(min, preferred, max) uses the preferred fluid value but never goes below the min or above the max. The tool calculates the preferred part as a vw and rem mix.' },
      { q: 'Why is a rem value used?', a: 'Mixing rem with vw keeps text responsive to the visitor\'s browser font-size setting, which is better for accessibility than pure vw.' },
      { q: 'What viewport values should I use?', a: 'A common range is 320px to 1280px, but use the smallest and largest widths where your design actually changes.' },
    ],
  },
  'css-pattern-generator': {
    steps: [
      'Pick a pattern such as dots, grid, stripes or checkers.',
      'Choose the background colour and the pattern colour.',
      'Use the size slider to make the pattern larger or finer.',
      'Copy the CSS background rules.',
    ],
    faq: [
      { q: 'Why use CSS instead of an image?', a: 'CSS patterns add no download, stay sharp at any zoom level and are easy to recolour.' },
      { q: 'Why do I need background-size?', a: 'The pattern is a tile repeated across the element. The generated CSS includes the size so the tile repeats correctly.' },
      { q: 'Can I layer a pattern over a gradient?', a: 'Yes. Background properties accept comma-separated layers, so you can combine the output with another gradient.' },
    ],
  },
  'mesh-gradient-generator': {
    steps: [
      'Pick the colours for the layers.',
      'Change the seed, or press the randomise button, to move the colour blobs around.',
      'Compare variations until one looks right.',
      'Copy the CSS and use it as a background.',
    ],
    faq: [
      { q: 'Is this a real mesh gradient?', a: 'CSS has no true mesh gradient. The effect is built by layering several radial gradients, which looks very similar.' },
      { q: 'Can I get the same result again?', a: 'Yes. The same seed and colours always produce the same layout.' },
      { q: 'Can I use it behind text?', a: 'Yes, but check contrast. Busy colourful areas can make text hard to read, so test with the contrast checker.' },
    ],
  },
  'px-rem-converter': {
    steps: [
      'Set your root font size in pixels, which is 16 in most browsers.',
      'Type a pixel value, or type a rem value to convert the other way.',
      'Read the px, rem and em results shown below.',
    ],
    faq: [
      { q: 'What is the formula?', a: 'rem = px / root font size. With a 16px root, 24px is 1.5rem.' },
      { q: 'Why are rem and em the same here?', a: 'They match when the parent font size equals the root size. Inside a nested element with a different font size, em values will differ.' },
      { q: 'Should I set html to 62.5%?', a: 'That trick makes 1rem equal 10px but overrides the user\'s browser setting. Leaving the root at 100% and converting is friendlier to accessibility.' },
    ],
  },
  'viewport-unit-calculator': {
    steps: [
      'Enter the viewport width and height in pixels.',
      'Enter the size in pixels you want to convert.',
      'Choose the target unit: vw, vh, vmin or vmax.',
      'Read the converted value and the pixel size of 1vw, 1vh, 1vmin and 1vmax.',
    ],
    faq: [
      { q: 'What is 1vw?', a: 'It equals 1% of the viewport width, so on a 1440px wide screen 1vw is 14.4px.' },
      { q: 'What are vmin and vmax?', a: 'vmin is 1% of the smaller viewport side and vmax is 1% of the larger one. They keep elements proportional in both orientations.' },
      { q: 'Why does 100vh look wrong on phones?', a: 'Mobile browser toolbars change the visible height. Use dvh units where supported if you need the exact visible area.' },
    ],
  },
  'grid-8px-calculator': {
    steps: [
      'Enter the pixel value you want to snap.',
      'Leave the grid unit at 8, or change it to 4, 10 or your own spacing.',
      'Read the nearest, round down and round up results.',
    ],
    faq: [
      { q: 'Why use an 8px grid?', a: 'Most screen sizes divide evenly by 8, so spacing stays consistent and designers and developers share a small set of values.' },
      { q: 'What does Multiples show?', a: 'It shows how many grid units fit in your value, for example 20px on an 8px grid is 2.5 units.' },
      { q: 'How is nearest decided?', a: 'The value is divided by the grid unit, rounded to the closest whole number and multiplied back.' },
    ],
  },
  'golden-ratio-calculator': {
    steps: [
      'Enter a known length in any unit.',
      'Read the larger part, the smaller part and the totals.',
      'Use the visual split bar to check proportions at a glance.',
    ],
    faq: [
      { q: 'What is the golden ratio?', a: 'It is about 1.618, the number where the whole divided by the larger part equals the larger part divided by the smaller part.' },
      { q: 'How do I use it in layout?', a: 'Split a container into roughly 62% and 38%, such as a main column and a sidebar. Font sizes and spacing can also scale by 1.618.' },
      { q: 'Is it an exact rule?', a: 'It is a guideline. It often gives pleasing proportions, but good design still depends on content and balance.' },
    ],
  },
  'type-scale-generator': {
    steps: [
      'Enter the base font size in pixels, usually 16.',
      'Choose a scale ratio such as major third or perfect fourth from the Scale dropdown.',
      'Review the generated sizes from small to large.',
      'Copy the CSS variables into your project.',
    ],
    faq: [
      { q: 'How is each size calculated?', a: 'Each step multiplies or divides the base by the ratio. A 16px base with a 1.25 ratio gives 20px, 25px, 31.25px and so on.' },
      { q: 'Which ratio should I choose?', a: 'Smaller ratios like 1.125 or 1.2 suit dense interfaces. Larger ratios like 1.5 give dramatic headings on landing pages.' },
      { q: 'How many steps do I need?', a: 'Most sites use five or six. Delete the extra variables you will not use.' },
    ],
  },
  'dpi-print-size-calculator': {
    steps: [
      'Enter the image width and height in pixels, and the DPI you want to print at.',
      'Read the print size in inches, centimetres and millimetres.',
      'To go the other way, pick a target paper size or enter custom inches.',
      'Check the pixels needed, the effective DPI and the quality rating.',
    ],
    faq: [
      { q: 'What DPI should I print at?', a: '300 DPI is the standard for sharp photos and print. 150 DPI is fine for posters viewed from a distance.' },
      { q: 'How is print size calculated?', a: 'Inches = pixels / DPI. A 3000 x 2000 image at 300 DPI prints at 10 x 6.67 inches.' },
      { q: 'What do the quality labels mean?', a: 'They rate the effective DPI: 300 or more is Excellent, 200 or more Good, 150 or more Fair and anything lower is Low.' },
    ],
  },
  'color-blindness-simulator': {
    steps: [
      'Drop an image onto the tool.',
      'Choose a condition: protanopia, deuteranopia, tritanopia or achromatopsia.',
      'Compare the simulated view with the original.',
      'Change colours or add labels and patterns if important information disappears.',
    ],
    faq: [
      { q: 'What do the conditions mean?', a: 'Protanopia and deuteranopia affect red and green perception, tritanopia affects blue and yellow, and achromatopsia means no colour vision at all.' },
      { q: 'Is the simulation exact?', a: 'It uses standard colour transformation matrices, which is a good approximation. Real vision varies between people.' },
      { q: 'Are my images kept private?', a: 'Yes. The effect is applied to the image locally in your browser and nothing is uploaded.' },
    ],
  },
  'noise-texture-generator': {
    steps: [
      'Set the tile size in pixels.',
      'Choose mono or colour noise, and set the base and noise colours.',
      'Adjust intensity for subtle or heavy grain.',
      'Download the PNG and tile it as a background image.',
    ],
    faq: [
      { q: 'Why is it tileable?', a: 'The texture is a square that repeats without visible seams, so a small tile can cover a large background.' },
      { q: 'What does the seed do?', a: 'The same seed gives the same noise pattern. Change it for a different texture.' },
      { q: 'What size should I use?', a: '256 to 512px is usually enough and keeps the file small. Larger tiles show less repetition but weigh more.' },
    ],
  },
  'svg-viewer': {
    steps: [
      'Paste SVG code into the box (a sample is loaded), or drop an SVG file.',
      'Check the rendered preview on the right.',
      'Switch the preview between checker, white and dark backgrounds to see transparency and contrast.',
    ],
    faq: [
      { q: 'Why does my SVG show nothing?', a: 'Common causes are invalid XML or a root element that is not <svg>, in which case an error is shown. A missing xmlns attribute, or no width, height or viewBox, can also leave the preview blank or oddly sized.' },
      { q: 'What is the checker background for?', a: 'It shows which parts are transparent, so you can tell empty areas from white fills.' },
      { q: 'Does it run scripts inside the SVG?', a: 'No. It is only for previewing artwork, so do not rely on embedded scripts working.' },
    ],
  },
  'svg-optimizer': {
    steps: [
      'Paste your SVG code or drop an SVG file.',
      'Keep ticked what to strip: Remove comments, Remove metadata, Remove editor data (all on by default).',
      'Set Decimals (0 to 8, default 2) for the numbers in paths and coordinates.',
      'Compare Original, Optimized and Saved, check the preview, then press Copy or Download SVG (saved as name.min.svg).',
    ],
    faq: [
      { q: 'Will optimising change how it looks?', a: 'Removing comments and editor data does not. Lowering decimals can shift curves very slightly, so check the preview with the lowest setting.' },
      { q: 'What is editor data?', a: 'Inkscape and Sodipodi tags and attributes, such as namedview and layer names. Data added by other editors, like Illustrator, is not specifically removed.' },
      { q: 'Is my SVG sent to a server?', a: 'No. The cleanup runs in the browser, so logos and unreleased artwork stay on your machine.' },
    ],
  },
  'svg-inspector': {
    steps: [
      'Paste your SVG code or drop a file.',
      'Read the width, height, viewBox and file size, plus the total number of elements, colours and ids.',
      'Review the element counts per tag and the list of colours.',
      'Check the Warnings list for anything risky or missing before using the file.',
    ],
    faq: [
      { q: 'What safety warnings can appear?', a: 'It flags script tags, event handler attributes (onclick and similar), javascript: URLs and foreignObject. It also warns about duplicate ids, a missing xmlns and a missing viewBox. It does not check external references.' },
      { q: 'Why check ids?', a: 'Duplicate ids can clash when several SVGs are inlined on one page, breaking gradients and masks. The tool shows how many ids there are and warns when any are duplicated.' },
      { q: 'Why does it say colours are not declared?', a: 'Only colours written in fill, stroke, stop-color or color attributes are listed. Colours set in CSS or style attributes, or inherited from the page, are not counted.' },
    ],
  },

  // ------------------------------------------------------------- utilities
  'barcode-generator': {
    steps: [
      'Choose the Format: CODE128, EAN-13, EAN-8, UPC-A, CODE39 or ITF-14.',
      'Type the value to encode; the hint under the fields states what that format accepts.',
      'Fix any error shown if the value does not suit the format.',
      'Press Download SVG, or choose a Scale (1x to 8x) and press Download PNG.',
    ],
    faq: [
      { q: 'Which format should I use?', a: 'CODE128 handles any text and is a good default. EAN-13, EAN-8 and UPC-A are for retail products, and ITF-14 is for cartons.' },
      { q: 'Why does it say my value is invalid?', a: 'Retail formats need a fixed number of digits. For EAN-13 give 12 digits (the check digit is added for you) or 13 with a correct check digit; UPC-A takes 11 or 12, EAN-8 takes 7 or 8, ITF-14 takes 13 or 14. CODE39 only allows capitals, digits and - . $ / + % and space.' },
      { q: 'SVG or PNG?', a: 'SVG stays crisp when printed at any size. Use PNG when a tool only accepts raster images.' },
    ],
  },
  'calculator-suite': {
    steps: [
      'Open the tab you need: Scientific, Financial, Percentage, Aspect Ratio, Compound Interest, Date Difference or Random Number.',
      'Enter your values, or type an expression in the scientific calculator and press Enter or =.',
      'Read the results, which update as you change the inputs (the Random Number tab changes only when you press Roll).',
      'In the scientific tab, click an entry in the History list to load that expression again.',
    ],
    faq: [
      { q: 'Does the scientific calculator use eval?', a: 'No. It uses its own safe expression parser, so only maths is evaluated.' },
      { q: 'Degrees or radians?', a: 'Use the DEG/RAD switch before using trig functions (DEG is the default). sin(90) is 1 in degrees but about 0.894 in radians.' },
      { q: 'What does the financial tab cover?', a: 'Four sub-tabs: Loan / EMI (tenure in years or months), Simple vs Compound interest, SIP / Recurring Deposit, and ROI / CAGR. Results are estimates based on constant rates and do not include fees.' },
      { q: 'What do the Percentage, Date Difference and Random tabs do?', a: 'Percentage answers "what is X% of Y". Date Difference gives the days and weeks between two dates. Random Number rolls a whole number between your minimum and maximum.' },
    ],
  },
  'stopwatch': {
    steps: [
      'Press Start to begin timing.',
      'Press Lap to record split times without stopping the clock.',
      'Press Pause to stop, then Start to continue, or Reset to clear everything.',
    ],
    faq: [
      { q: 'How accurate is it?', a: 'It measures elapsed real time rather than counting ticks, so it stays accurate to a few milliseconds even if the tab is busy.' },
      { q: 'Does it keep running in a background tab?', a: 'The elapsed time is based on the clock, so it stays correct when you return, though the display may only update when the tab is visible.' },
      { q: 'What is the difference between lap and total time?', a: 'A lap is the time since the previous lap, while total is the time since you started.' },
    ],
  },
  'countdown-timer': {
    steps: [
      'Enter hours, minutes and seconds.',
      'Press Start to begin counting down.',
      'Pause or reset as needed.',
      'An alarm sounds when the time reaches zero.',
    ],
    faq: [
      { q: 'Will the alarm sound if the tab is in the background?', a: 'Most browsers allow it, but some limit sound in inactive tabs. Keep the tab open and your volume up for important timers.' },
      { q: 'What is the longest timer?', a: 'You can enter any number of hours, so a full day or more works fine.' },
      { q: 'Does it survive a page reload?', a: 'No. Reloading the page resets the timer, so keep the tab open.' },
    ],
  },
  'pomodoro-timer': {
    steps: [
      'Start the focus session and work on one task only.',
      'When it ends, take the short break shown.',
      'After four focus rounds you get a longer break.',
      'Use Pause, Reset or Skip if your plans change.',
    ],
    faq: [
      { q: 'What is the Pomodoro technique?', a: 'Work in focused blocks, traditionally 25 minutes, with a short break between them and a longer break after four rounds.' },
      { q: 'Can I skip a break?', a: 'Yes, press Skip to jump to the next phase. Regular breaks do help you stay fresh, though.' },
      { q: 'Does it track my history?', a: 'No. It only runs the cycle in front of you and does not store your sessions.' },
    ],
  },
  'time-zone-converter': {
    steps: [
      'Choose the date and time and the time zone you are starting from.',
      'Add the other time zones you need.',
      'Read the converted time in every zone.',
    ],
    faq: [
      { q: 'Does it handle daylight saving time?', a: 'Yes. It uses the browser\'s time zone database, so each zone applies its correct offset for the date you chose.' },
      { q: 'Why is the date different in another zone?', a: 'Zones far apart can be on a different calendar day at the same moment, so check the date shown beside each time.' },
      { q: 'Why did a time shift near a DST change?', a: 'Clocks skip or repeat an hour on those dates, so some local times do not exist or occur twice.' },
    ],
  },
  'working-days-calculator': {
    steps: [
      'Enter the start date and end date.',
      'Choose the weekend: Saturday + Sunday, Friday + Saturday, or Sunday only.',
      'Leave Include end date ticked to count the end day, or untick it to stop the day before.',
      'Type any holidays as YYYY-MM-DD dates, separated by commas, spaces or semicolons.',
      'Read Working days, Weekend days, Holidays on workdays and Calendar days.',
    ],
    faq: [
      { q: 'Are the start and end dates included?', a: 'The start date is always counted. The end date is counted when Include end date is ticked, which is the default. So Monday to Friday of one week gives five working days.' },
      { q: 'How do I enter holidays?', a: 'Type dates as YYYY-MM-DD, separated by commas, spaces or semicolons. Anything not in that format is ignored. A holiday that falls on a weekend is counted as a weekend day, not subtracted twice.' },
      { q: 'What if the end date is before the start date?', a: 'The two dates are swapped automatically, so you still get the count for that span.' },
    ],
  },
  'add-subtract-days': {
    steps: [
      'Enter the start date.',
      'Choose Add or Subtract.',
      'Enter the amount and pick the unit: days, weeks, months, years or business. For business days a holiday box appears for dates to skip (YYYY-MM-DD).',
      'Read the resulting date and its weekday.',
    ],
    faq: [
      { q: 'What happens when adding a month to 31 January?', a: 'Calendar maths clamps to the last day of the target month, so the result lands on the end of February instead of overflowing.' },
      { q: 'What do business days skip?', a: 'Saturdays and Sundays, plus any dates you type into the holiday box that appears when the unit is business. The weekend is always Saturday and Sunday here.' },
      { q: 'Can I go backwards in time?', a: 'Yes. Use Subtract, for example to find the date 90 days before a deadline.' },
    ],
  },
  'age-calculator': {
    steps: [
      'Enter the date of birth.',
      'Optionally change the "Age at date" (it starts as today) to calculate age on a specific day.',
      'Read the age in years, months and days.',
      'See the total days, months and weeks lived, the days until the next birthday and the weekday you were born on.',
    ],
    faq: [
      { q: 'How are leap-day birthdays handled?', a: 'In a non-leap year the next-birthday countdown treats the birthday as 1 March, because 29 February does not exist that year.' },
      { q: 'What if the birth date is after the "age at" date?', a: 'The tool shows an error instead of a result, since age cannot be negative.' },
      { q: 'Can I calculate the age on a past or future date?', a: 'Yes. Set the "Age at date" to any day on or after the birth date and the result is calculated for that day.' },
      { q: 'Is the date of birth stored?', a: 'No. It is processed in your browser and not saved or sent anywhere.' },
    ],
  },
  'time-duration-calculator': {
    steps: [
      'Type one duration per line, such as 1:30, 2h 15m, 45m or 90s.',
      'Put a minus sign in front of any line you want to subtract.',
      'Read the total in hours, minutes and seconds.',
    ],
    faq: [
      { q: 'What formats are accepted?', a: 'H:MM, mixed units like 2h 15m, plain seconds like 90s, and a bare number, which is read as minutes.' },
      { q: 'Can the total be negative?', a: 'Yes. If you subtract more than you add, the result is shown as a negative duration.' },
      { q: 'What is it good for?', a: 'Adding timesheet entries, video or track lengths, or working out the time left on a project.' },
    ],
  },
  'bmi-calculator': {
    steps: [
      'Choose metric (kg, cm) or imperial (lb, in) units.',
      'Enter your weight and height.',
      'Read your BMI and its category.',
    ],
    faq: [
      { q: 'What is the formula?', a: 'Metric: weight in kg divided by height in metres squared. Imperial: 703 x weight in lb divided by height in inches squared.' },
      { q: 'What are the categories?', a: 'Under 18.5 is underweight, 18.5 to 24.9 normal, 25 to 29.9 overweight and 30 or more obese.' },
      { q: 'How reliable is BMI?', a: 'It is a rough screening number. It ignores muscle mass, age and body shape, so a clinician is the right person to interpret it.' },
    ],
  },
  'calorie-calculator': {
    steps: [
      'Choose sex and enter your age, height in cm and weight in kg.',
      'Pick the activity level that best matches a typical week.',
      'Read your BMR and your maintenance calories (TDEE).',
      'Use the weight loss and gain targets as a starting point.',
    ],
    faq: [
      { q: 'Which formula is used?', a: 'Mifflin-St Jeor: 10 x kg + 6.25 x cm - 5 x age, then +5 for men or -161 for women. TDEE is BMR times the activity multiplier.' },
      { q: 'How do I pick the activity level?', a: 'Sedentary is desk work with little exercise (x1.2). Moderate is exercise three to five days a week (x1.55). Be honest, because people tend to overestimate.' },
      { q: 'Are the loss and gain figures safe?', a: 'They are simple -250, -500 and +500 kcal adjustments. Treat the output as an estimate, not medical advice.' },
    ],
  },
  'tip-calculator': {
    steps: [
      'Enter the bill amount.',
      'Set the tip percentage.',
      'Enter how many people are splitting the bill.',
      'Read the tip, total and the amount per person.',
    ],
    faq: [
      { q: 'Is the tip calculated before or after tax?', a: 'It uses whatever bill amount you type. Enter the pre-tax subtotal if you tip on that, or the full total if you tip on the total.' },
      { q: 'How is the split calculated?', a: 'The total with tip is divided by the number of people, which must be at least one.' },
      { q: 'What tip is normal?', a: 'It varies by country, from none to 20% or more. Check local custom if you are travelling.' },
    ],
  },
  'discount-calculator': {
    steps: [
      'Enter the original price.',
      'Enter the discount percentage, and a second one if two discounts stack.',
      'Add a tax percentage if tax is applied after the discount.',
      'Read the sale price, the amount saved, the effective discount and the final price.',
    ],
    faq: [
      { q: 'Why is 20% plus 10% not 30% off?', a: 'The second discount applies to the already reduced price. The combined discount works out to 28%, which the tool shows as the effective discount.' },
      { q: 'Is tax added before or after the discount?', a: 'After. The tax percentage is applied to the discounted price.' },
      { q: 'Can I find the original price from the sale price?', a: 'This tool works forward from the original price. To go backwards, divide the sale price by (1 minus the discount fraction).' },
    ],
  },
  'percentage-change-calculator': {
    steps: [
      'Enter the old value.',
      'Enter the new value.',
      'Read the percentage change and whether it is an increase or a decrease.',
    ],
    faq: [
      { q: 'What is the formula?', a: '(new - old) / |old| x 100. Going from 80 to 100 is +25%.' },
      { q: 'Why is the old value not allowed to be 0?', a: 'A percentage change from zero is undefined because you would divide by zero.' },
      { q: 'Why is a 50% drop then a 50% rise not back to the start?', a: 'The second change applies to a smaller number. 100 down 50% is 50, and 50 up 50% is only 75.' },
    ],
  },
  'ratio-calculator': {
    steps: [
      'Enter A and B for the ratio you know.',
      'Enter C, the value that corresponds to A.',
      'Read D so that A:B equals C:D.',
      'Check the simplified ratio and the A / B value.',
    ],
    faq: [
      { q: 'How is D found?', a: 'D = B x C / A. For 16:9 with C of 1920, D is 1080.' },
      { q: 'When is the ratio simplified?', a: 'When A and B are whole numbers, it divides both by their greatest common divisor, so 1920:1080 shows as 16:9.' },
      { q: 'Can I use decimals?', a: 'Yes for solving D. The simplified form only appears for whole numbers.' },
    ],
  },
  'fuel-cost-calculator': {
    steps: [
      'Enter the trip distance in kilometres.',
      'Enter your car\'s consumption in litres per 100 km.',
      'Enter the fuel price per litre.',
      'Optionally split the cost between several people.',
    ],
    faq: [
      { q: 'How is the cost calculated?', a: 'Litres = distance x consumption / 100, and cost = litres x price. Cost per km and per person are derived from that.' },
      { q: 'How do I find my consumption figure?', a: 'Fill the tank, drive, refill, then divide litres added by distance driven and multiply by 100.' },
      { q: 'What if I have miles per gallon?', a: 'This tool uses L/100 km. Divide 235.2 by your US mpg to convert.' },
    ],
  },
  'electricity-cost-calculator': {
    steps: [
      'Enter the appliance power in watts, found on its label.',
      'Enter how many hours per day it runs.',
      'Enter your price per kWh from your bill.',
      'Read the cost per day, per month (30 days) and per year.',
    ],
    faq: [
      { q: 'What is the formula?', a: 'kWh = watts / 1000 x hours. Cost = kWh x price per kWh.' },
      { q: 'Why is my real bill different?', a: 'Many appliances such as fridges and ACs cycle on and off, so average draw is lower than the label wattage. Tiered tariffs and fixed charges also matter.' },
      { q: 'How do I find the price per kWh?', a: 'Your bill shows the unit rate. If it has slabs, use the rate that applies to your usage level.' },
    ],
  },
  'running-pace-calculator': {
    steps: [
      'Enter the distance in kilometres.',
      'Enter your finish time as hours, minutes and seconds.',
      'Read the pace per km and per mile, and your speed in km/h.',
      'Check the predicted times for 5K, 10K, half marathon and marathon at that pace.',
    ],
    faq: [
      { q: 'How are the race predictions made?', a: 'They simply scale your pace by the distance. Real marathon times are usually slower than a 10K pace multiplied, because of fatigue.' },
      { q: 'How do I convert to a mile pace?', a: 'The tool multiplies the per-km pace by 1.609344 for you.' },
      { q: 'What does a pace like 5:15 mean?', a: 'It means five minutes fifteen seconds for each kilometre (or mile, depending on the line).' },
    ],
  },
  'roman-numeral-converter': {
    steps: [
      'Type a number from 1 to 3999 to get its Roman numeral.',
      'Or type a Roman numeral to get the number.',
      'Copy the result.',
    ],
    faq: [
      { q: 'Why is the limit 3999?', a: 'Standard Roman numerals have no symbol above M (1000) and repeat a symbol at most three times, so the largest number is MMMCMXCIX.' },
      { q: 'How does subtraction work?', a: 'A smaller symbol before a larger one is subtracted: IV is 4, IX is 9, XL is 40, XC is 90, CD is 400, CM is 900.' },
      { q: 'Is there a zero?', a: 'No. Roman numerals have no zero, so 0 cannot be converted.' },
    ],
  },
  'number-to-words': {
    steps: [
      'Type or paste a number; commas are ignored.',
      'Tick Indian system (lakh, crore) for lakh and crore, or leave it unticked for the western system (million, billion).',
      'Set Casing to lower or title.',
      'Press Copy to copy the spelled-out text.',
    ],
    faq: [
      { q: 'What is the difference between the systems?', a: 'Western groups digits in threes, so 1,000,000 is one million. The Indian system groups as 12,34,567 and says twelve lakh thirty-four thousand.' },
      { q: 'Does it handle decimals and negatives?', a: 'Yes. Decimals are read digit by digit after the word "point", and a leading minus sign gives "minus". Scientific notation such as 1e6 is not accepted.' },
      { q: 'How big a number can I enter?', a: 'Up to 18 digits in the whole-number part. Longer numbers show an error. Western names go up to quadrillion.' },
    ],
  },
  'amount-in-words': {
    steps: [
      'Enter the amount, with up to two decimal places (commas are fine).',
      'Select the currency: USD, EUR, GBP, INR, CAD or AUD.',
      'Set Cents style to Cheque fraction (for example 56/100) or In words.',
      'Press Copy and paste the result into your cheque or invoice.',
    ],
    faq: [
      { q: 'Why add "only" or a fraction?', a: 'The result always ends with "Only", and the cheque fraction style writes cents as 56/100. Both make it harder for anyone to add extra digits to a cheque.' },
      { q: 'Does it support rupees with lakh and crore?', a: 'Yes, but only for INR. Choose INR and the amount is worded with lakh and crore; every other currency uses the western system.' },
      { q: 'What amounts are accepted?', a: 'Positive numbers with at most two decimals. Negative amounts and more than two decimals show an error. The text is always in title case.' },
      { q: 'Should I double-check the output?', a: 'Yes. Always compare the words with the figures before you sign, since banks may reject a mismatch.' },
    ],
  },
  'random-name-generator': {
    steps: [
      'Set how many names you need (1 to 200).',
      'Press Generate.',
      'Press Copy all, or Generate again for a fresh set.',
    ],
    faq: [
      { q: 'Are these real people?', a: 'No. First and last names are combined at random from built-in lists, so any match with a real person is coincidence.' },
      { q: 'What can I use them for?', a: 'Test data, mock-ups, demo accounts and placeholder content. Do not use them for anything that needs real or unique identities.' },
      { q: 'Are the results unique each time?', a: 'They are random, so repeats are possible in large batches. The lists hold 40 first and 40 last names, so there are only 1,600 possible combinations.' },
    ],
  },
  'random-color-generator': {
    steps: [
      'Press Generate new colors to get a fresh set of random hex colours.',
      'Lock any colour you like so it stays.',
      'Click a colour to copy its hex code, or use Copy all.',
    ],
    faq: [
      { q: 'Do the colours go well together?', a: 'No. They are random, not designed as a palette. Use the palette generator for harmonious sets.' },
      { q: 'What does locking do?', a: 'A locked colour is kept when you press generate again, so you can build up the set gradually.' },
      { q: 'What format is the output?', a: 'Six-digit hex codes like #4f46e5, ready for CSS or design tools.' },
    ],
  },
  'random-picker': {
    steps: [
      'Enter your options in the box, one per line; blank lines are ignored.',
      'Set Pick to how many winners you want (it cannot exceed the number of lines).',
      'Tick Remove picked if the winners should be deleted from the list automatically.',
      'Press Pick to see the winners, separated by commas.',
    ],
    faq: [
      { q: 'Is the pick fair?', a: 'Each line has an equal chance, and a line cannot be picked twice in one draw. The tool uses a secure random shuffle.' },
      { q: 'How do I give someone better odds?', a: 'List their name several times. Each line is one entry, so a name listed twice can win twice in the same draw.' },
      { q: 'What does Remove picked do?', a: 'When ticked, the winners are removed from the list right when you press Pick, so the next draw cannot choose them again. Untick it to keep the list as it is.' },
      { q: 'Is it suitable for official draws?', a: 'It uses the browser\'s cryptographic random generator, which is fine for casual raffles. Legally regulated draws may need an audited method.' },
    ],
  },
  'dice-roller': {
    steps: [
      'Choose how many dice to roll.',
      'Select the number of sides from d4 up to d100.',
      'Add a modifier if the game calls for one.',
      'Press Roll to see each die and the total.',
    ],
    faq: [
      { q: 'What does d20 mean?', a: 'A die with 20 sides, so each roll gives a number from 1 to 20.' },
      { q: 'How is the total worked out?', a: 'It is the sum of all dice plus the modifier, which can be negative.' },
      { q: 'Are the rolls truly random?', a: 'They come from your browser\'s random number generator, which is more than good enough for games.' },
    ],
  },
  'coin-flip': {
    steps: [
      'Press Flip.',
      'See heads or tails appear.',
      'Keep flipping and watch the heads and tails tally.',
      'Press Reset to clear the count.',
    ],
    faq: [
      { q: 'Is it a fair coin?', a: 'Yes, each flip is independent with a 50% chance of either side.' },
      { q: 'Why do I get streaks?', a: 'Random sequences contain runs more often than people expect. Five heads in a row is not a sign of a bias.' },
      { q: 'Does the tally survive a reload?', a: 'No, it resets when you reload the page.' },
    ],
  },
  'tone-generator': {
    steps: [
      'Choose a waveform: sine, square, sawtooth or triangle.',
      'Enter a frequency between 20 and 20,000 Hz.',
      'Set the volume low first.',
      'Press Play, and Stop when finished.',
      'To keep the sound, use the download button to save a 5-second WAV file named after the frequency.',
    ],
    faq: [
      { q: 'How do the waveforms sound?', a: 'Sine is smooth and pure, triangle is mellow, square is hollow and buzzy, and sawtooth is bright and sharp.' },
      { q: 'What is a good test frequency?', a: '440 Hz is the musical note A4. Most adults hear roughly 20 Hz to 16 kHz, so the highest values may be silent to you.' },
      { q: 'Is it safe for speakers and ears?', a: 'Start at low volume, especially with square waves and high frequencies, and avoid long listening at loud levels.' },
    ],
  },
  'noise-generator': {
    steps: [
      'Choose the Noise colour: white, pink (the default) or brown.',
      'Set the Volume slider.',
      'Press Play to start the looping sound, and Stop when done. Changing the colour stops playback.',
      'Press Download 10 s WAV if you want a noise file for later.',
    ],
    faq: [
      { q: 'What is the difference between the colours?', a: 'White noise has equal energy at all frequencies and sounds hissy. Pink has more bass and sounds softer. Brown is deepest, like a rumble or waterfall.' },
      { q: 'Which is best for focus or sleep?', a: 'It is personal. Many people find pink or brown noise easier to listen to for long periods than white noise.' },
      { q: 'Does it need an internet connection?', a: 'No. The noise is generated on your device, so it works offline once the page has loaded. Downloads are WAV files.' },
    ],
  },
  'metronome': {
    steps: [
      'Set the tempo in BPM.',
      'Set the beats per bar, so the first beat is accented.',
      'Press Play and practise along.',
      'Press Stop when finished.',
    ],
    faq: [
      { q: 'What BPM should I practise at?', a: 'Start slower than the target tempo, get the passage clean, then raise the BPM a few clicks at a time.' },
      { q: 'What does the accent do?', a: 'The downbeat, the first beat of each bar, is louder so you can hear where the bar starts.' },
      { q: 'Is the timing accurate?', a: 'Clicks are scheduled with the browser audio clock, which is far steadier than a timer based on setInterval.' },
    ],
  },
};
