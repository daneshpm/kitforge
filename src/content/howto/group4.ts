import type { HowTo } from '../howto';

export const GROUP4: Record<string, HowTo> = {
  'text-transformer': {
    steps: [
      'Paste or type your text into the input box.',
      'Click a transformation button: UPPERCASE, lowercase, Title Case, Sentence case, camelCase, snake_case, kebab-case, Remove Duplicate Lines, Sort Lines A-Z, Clean Extra Spaces, Remove Empty Lines, Reverse Text or Reverse Lines.',
      'The result replaces the text in the same box. Click Undo if you want the previous version back.',
      'Press Copy to use the text elsewhere.',
    ],
    faq: [
      { q: 'Can I chain several transformations?', a: 'Yes. Each button works on the text currently in the box, so you can click one after another, for example Remove Empty Lines and then Sort Lines A-Z.' },
      { q: 'What is the difference between Reverse Text and Reverse Lines?', a: 'Reverse Text flips every character, so the last letter comes first. Reverse Lines keeps each line intact and only flips the order of the lines.' },
      { q: 'Does Sort Lines A-Z change my original text?', a: 'Yes, the text in the box is replaced with the sorted version. Press Undo to restore the earlier text.' },
    ],
  },
  'text-extractor': {
    steps: [
      'Paste the messy text, such as an email thread or web page copy, into the input box.',
      'Pick Extract URLS, Extract EMAILS or Extract NUMBERS.',
      'Leave Unique only ticked to drop repeats, or untick it to keep every occurrence.',
      'Press Copy to put the list on your clipboard, one item per line.',
    ],
    faq: [
      { q: 'Does it find links without http?', a: 'It matches addresses starting with http://, https:// or www. A bare domain such as example.com with no prefix is not picked up.' },
      { q: 'Why is trailing punctuation missing from my URLs?', a: 'Commas, full stops and closing brackets at the very end of a link are trimmed, because they usually belong to the sentence rather than the address.' },
      { q: 'Are numbers with commas handled?', a: 'Yes. Values like 1,250.50 and negative numbers are kept as one number rather than split apart.' },
    ],
  },
  'lorem-ipsum': {
    steps: [
      'Set how many paragraphs you want and how many sentences each should contain.',
      'Choose the format: plain text or HTML with each paragraph wrapped in p tags.',
      'Tick or untick the option that starts with the classic "Lorem ipsum dolor sit amet" opening.',
      'Generate, then copy the placeholder text into your design or page.',
    ],
    faq: [
      { q: 'Are there limits on the amount?', a: 'You can generate up to 100 paragraphs with up to 50 sentences each. Values outside that range are clamped.' },
      { q: 'Is the text the same every time?', a: 'No. Sentences are assembled randomly from a Latin word list, so each run differs, apart from the optional classic first sentence.' },
      { q: 'Is Lorem Ipsum meaningful text?', a: 'It is pseudo-Latin filler with no real meaning. Replace it with real copy before publishing so layouts are tested with realistic content.' },
    ],
  },
  'slug-generator': {
    steps: [
      'Enter one title per line; each line becomes its own slug.',
      'Pick the separator: hyphen, underscore or dot.',
      'Keep Lowercase ticked for typical URLs, and set a maximum length if your CMS limits it (0 means no limit).',
      'Copy the generated slugs.',
    ],
    faq: [
      { q: 'How are accents and symbols handled?', a: 'Accented letters are reduced to their plain form (crème becomes creme), the German sharp s becomes ss, an ampersand becomes "and", and other symbols turn into the separator.' },
      { q: 'What happens when a slug is cut by the max length?', a: 'The slug is truncated at the limit and any separator left dangling at the end is removed.' },
      { q: 'Do non-Latin scripts work?', a: 'Characters outside A-Z and 0-9 are removed or replaced, so titles in scripts such as Chinese or Hindi will produce empty or very short slugs. Transliterate them first.' },
    ],
  },
  'case-converter': {
    steps: [
      'Paste your text into the input box.',
      'Choose a case from the dropdown, or leave it on All cases to see every style at once.',
      'Read the converted output; with All cases each style gets its own labelled block.',
      'Copy the version you need.',
    ],
    faq: [
      { q: 'How does it split words for camelCase or snake_case?', a: 'It breaks text at spaces, punctuation, underscores and existing camel-case boundaries, so "helloWorld_fooBar" converts cleanly to any other style.' },
      { q: 'Is conversion done line by line?', a: 'In All cases mode each line is converted separately. In a single mode the whole text is converted as one piece.' },
      { q: 'What is the difference between Title Case and Sentence case?', a: 'Title Case capitalises the first letter of every word. Sentence case capitalises only the first letter after a full stop, question mark or exclamation mark.' },
    ],
  },
  'find-replace': {
    steps: [
      'Paste your text into the input box.',
      'Type what to find and what to replace it with.',
      'Set the options: Regular expression, Ignore case, Whole word and Replace all.',
      'Review the output and copy it.',
    ],
    faq: [
      { q: 'How do I use capture groups?', a: 'Turn on Regular expression, wrap part of the pattern in brackets, and refer to it as $1, $2 and so on in the replacement.' },
      { q: 'Why do I get an invalid regular expression error?', a: 'The pattern has a syntax problem such as an unclosed bracket. Fix it, or untick Regular expression to search for the characters literally.' },
      { q: 'What does Whole word do?', a: 'It only matches the search term when it stands alone, so searching "cat" will not change "category".' },
    ],
  },
  'text-diff': {
    steps: [
      'Paste the original text in the first box and the changed text in the second.',
      'Choose how to compare: by lines, words or characters.',
      'In lines mode you can tick Ignore whitespace to skip spacing-only differences.',
      'Read the result and copy it if needed.',
    ],
    faq: [
      { q: 'How are differences marked?', a: 'In lines mode removed lines start with a minus and added lines with a plus. In words and characters mode removed text appears as [-text-] and added text as {+text+}.' },
      { q: 'Which mode should I use?', a: 'Lines suits code and lists. Words suits edited prose. Characters is best for catching a single changed letter or digit.' },
      { q: 'Is my text sent anywhere to compare it?', a: 'No. The comparison runs in your browser, so contracts, drafts or code you paste never leave your device.' },
    ],
  },
  'remove-duplicate-lines': {
    steps: [
      'Paste your list, one item per line.',
      'Choose whether to ignore case, trim whitespace when comparing, and remove empty lines.',
      'Pick whether to keep the first or the last occurrence of each repeated line.',
      'Copy the cleaned list.',
    ],
    faq: [
      { q: 'Will it re-order my lines?', a: 'No. The original order is kept; only the repeats are dropped.' },
      { q: 'Why is "Apple" treated differently from "apple"?', a: 'Comparison is case-sensitive unless you tick Ignore case. Tick it if capitalisation should not matter.' },
      { q: 'What does trimming do?', a: 'With Trim whitespace on, "item" and "item " with a trailing space count as the same line, which is usually what you want for pasted lists.' },
    ],
  },
  'sort-lines': {
    steps: [
      'Paste the lines you want sorted.',
      'Select a sort mode: A to Z, Z to A, Natural, Numeric, or by length (short or long first).',
      'Tick Ignore case and Remove empty lines as needed.',
      'Copy the sorted result.',
    ],
    faq: [
      { q: 'What is natural sorting?', a: 'It compares embedded numbers by value, so file2 comes before file10. Plain A to Z would put file10 first.' },
      { q: 'How does Numeric mode treat lines?', a: 'It reads the number at the start of each line. Lines that do not begin with a number are treated as zero.' },
      { q: 'Does it sort letters with accents correctly?', a: 'A to Z uses simple character-code comparison, so accented letters can land after Z. Natural mode follows locale rules and handles them better.' },
    ],
  },
  'reverse-lines': {
    steps: [
      'Paste your text.',
      'Choose what to reverse: the order of lines, characters in each line, words in each line, or the whole text character by character.',
      'Read the result in the output box.',
      'Copy it.',
    ],
    faq: [
      { q: 'What is the difference between the four modes?', a: 'Order of lines flips top to bottom. Characters in each line mirrors every line. Words in each line reverses word order per line. Whole text mirrors everything including line order.' },
      { q: 'Does reversing characters break emoji?', a: 'Characters are reversed by code point, so most emoji survive, but emoji built from several joined parts may come out scrambled.' },
      { q: 'Can I undo it?', a: 'Run the same mode on the output to get the original back.' },
    ],
  },
  'shuffle-lines': {
    steps: [
      'Paste a list with one item per line.',
      'Leave Remove empty lines ticked to ignore blanks.',
      'The shuffled list appears in the output box straight away; press Regenerate for a new random order.',
      'Copy the shuffled list.',
    ],
    faq: [
      { q: 'Is the shuffle truly random?', a: 'It uses the browser cryptographic random source with a standard Fisher-Yates shuffle, so every ordering is equally likely.' },
      { q: 'Can I get the same order twice?', a: 'There is no seed, so the order cannot be reproduced. Copy a result you like before reshuffling.' },
      { q: 'What can I use it for?', a: 'Picking a random speaking order, randomising quiz questions or mixing a playlist or reading list.' },
    ],
  },
  'add-line-numbers': {
    steps: [
      'Paste your text.',
      'Set the starting number and the separator that follows each number, such as ". " or ": ".',
      'Choose Pad numbers to align them, and Skip empty lines if blanks should stay unnumbered.',
      'Tick Remove existing numbers instead to strip numbering, then copy the output.',
    ],
    faq: [
      { q: 'Can it remove numbers that are already there?', a: 'Yes. Tick the remove option and it strips a leading number plus a following dot, bracket, colon, dash or bar from each line.' },
      { q: 'Does it start at 1?', a: 'By default, but you can set any start value, including 0.' },
      { q: 'Do skipped empty lines use up a number?', a: 'No. With Skip empty lines on, blank lines stay blank and numbering continues without a gap.' },
    ],
  },
  'extract-emails': {
    steps: [
      'Paste any text that contains email addresses.',
      'Keep Unique only ticked to remove repeats, and tick Sort for alphabetical order.',
      'Choose the output separator: new line, comma or space.',
      'Copy the list.',
    ],
    faq: [
      { q: 'Does it check that addresses really exist?', a: 'No. It only finds text shaped like an address. It cannot tell whether a mailbox is active.' },
      { q: 'How do I get a comma-separated list?', a: 'Choose Comma as the separator, which is handy for pasting into a mail client recipient field.' },
      { q: 'Are the addresses I paste sent anywhere?', a: 'No. Matching runs locally in your browser, so a customer list or inbox export stays on your device.' },
    ],
  },
  'extract-numbers': {
    steps: [
      'Paste text containing numbers, such as an invoice or report.',
      'Choose whether to keep only unique values and whether to sort them.',
      'Select the output separator.',
      'Copy the extracted numbers.',
    ],
    faq: [
      { q: 'Are decimals, negatives and thousands separators supported?', a: 'Yes. Values such as -12, 3.5 and 1,250.75 are each recognised as one number.' },
      { q: 'How does Sort order the results?', a: 'Numbers are sorted by value, not as text, so 9 comes before 10. Commas are ignored when comparing.' },
      { q: 'Why did digits inside a word get skipped?', a: 'Digits attached to letters, such as in an ID like abc123, are not treated as separate numbers.' },
    ],
  },
  'extract-phone-numbers': {
    steps: [
      'Paste the text that contains phone numbers.',
      'Tick Unique only and Sort if you want a tidy list.',
      'Pick a separator for the output.',
      'Copy the numbers.',
    ],
    faq: [
      { q: 'Which formats does it recognise?', a: 'Numbers with an optional country code, brackets around the area code, and spaces, dots or dashes between groups, as long as they contain 7 to 15 digits.' },
      { q: 'Can it miss or over-match numbers?', a: 'Phone formats vary worldwide, so check the list. Long ID numbers or dates with 7 or more digits can occasionally be picked up.' },
      { q: 'Are the numbers reformatted?', a: 'No. Each is returned exactly as written in your text.' },
    ],
  },
  'extract-hashtags': {
    steps: [
      'Paste a post, caption or document.',
      'Choose Unique only, Sort and the separator you prefer.',
      'Review the list of hashtags found.',
      'Copy them, for example to reuse in another post.',
    ],
    faq: [
      { q: 'What counts as a hashtag?', a: 'A hash sign followed by letters, digits or underscores, containing at least one letter. A lone #1 is not counted.' },
      { q: 'Does it work with non-English hashtags?', a: 'Yes. Letters from any script are accepted.' },
      { q: 'Are duplicates in different case merged?', a: 'No. #Travel and #travel are treated as different entries.' },
    ],
  },
  'extract-mentions': {
    steps: [
      'Paste text from social posts or chat logs.',
      'Set Unique only, Sort and the output separator.',
      'Check the @mentions listed.',
      'Copy the result.',
    ],
    faq: [
      { q: 'Are email addresses mistaken for mentions?', a: 'No. An at sign preceded by a word character, as in name@site.com, is not counted as a mention.' },
      { q: 'Which characters can a handle contain?', a: 'Letters, digits, underscores and dots inside the name. A trailing dot at the end of a sentence is left off.' },
      { q: 'Does it verify the accounts exist?', a: 'No. It only reads the text; it never contacts any social network.' },
    ],
  },
  'strip-html-tags': {
    steps: [
      'Paste the HTML source into the input box.',
      'Keep the line-break option ticked so paragraphs and list items stay on separate lines.',
      'Read the plain text in the output.',
      'Copy it.',
    ],
    faq: [
      { q: 'What happens to script and style content?', a: 'Script, style, noscript and template elements are removed completely, including their contents, so no code leaks into the text.' },
      { q: 'Are HTML entities decoded?', a: 'Yes. Entities such as &amp; and &nbsp; become the real characters.' },
      { q: 'Is the HTML run when I paste it?', a: 'No. It is parsed into an inert document and only the text is read, so scripts are never executed.' },
    ],
  },
  'markdown-to-html': {
    steps: [
      'Paste or type Markdown into the input box.',
      'Leave GitHub-flavored on for tables and strikethrough, and tick the line-break option if single newlines should become br tags.',
      'Review the generated HTML source.',
      'Press Copy, or Download to save it as an .html file.',
    ],
    faq: [
      { q: 'Is the output a full web page?', a: 'No. It is an HTML fragment with headings, paragraphs and so on. Wrap it in your own page template and stylesheet.' },
      { q: 'Does it sanitise the HTML?', a: 'Raw HTML you type into the Markdown is passed through unchanged. Sanitise the output before inserting it into a site that accepts untrusted input.' },
      { q: 'Why is my table not rendering?', a: 'Tables need the GitHub-flavored option on, plus a header row and a divider row of dashes.' },
    ],
  },
  'html-to-markdown': {
    steps: [
      'Paste HTML into the input box.',
      'Read the converted Markdown in the output.',
      'Check headings, lists, links and tables, then fix anything unusual by hand.',
      'Press Copy, or Download to save it as an .md file.',
    ],
    faq: [
      { q: 'Which elements are converted?', a: 'Headings, paragraphs, bold, italic, strikethrough, code and code blocks, links, images, blockquotes, nested lists, rules and simple tables.' },
      { q: 'What happens to scripts, styles and unknown tags?', a: 'Script, style and head content is dropped. Unknown tags are removed but their text is kept.' },
      { q: 'Are complex tables supported?', a: 'Tables become basic pipe tables using the cell text only, so merged cells and nested formatting are flattened.' },
    ],
  },
  'markdown-toc': {
    steps: [
      'Paste your Markdown document.',
      'Set the minimum and maximum heading level to include.',
      'Tick Numbered list if you prefer 1. style items over bullets.',
      'Copy the generated list and paste it near the top of your document.',
    ],
    faq: [
      { q: 'How are the anchor links built?', a: 'Heading text is lowercased, punctuation is dropped and spaces become hyphens, matching GitHub. Repeated headings get -1, -2 suffixes.' },
      { q: 'Are headings inside code blocks counted?', a: 'No. Lines inside fenced code blocks are ignored, so comments that start with # do not appear.' },
      { q: 'I get "No headings found". Why?', a: 'No heading falls in the chosen level range. Headings also need a space after the hash marks, for example "## Title".' },
    ],
  },
  'fancy-text-generator': {
    steps: [
      'Type or paste a short piece of text.',
      'Scroll through the list of styles, which updates instantly.',
      'Copy the style you like.',
      'Paste it into a bio, caption or username field.',
    ],
    faq: [
      { q: 'Why do some letters or digits not change?', a: 'Some styles only cover letters, and a few Unicode letters are missing from certain alphabets. Those characters stay as they are.' },
      { q: 'Is it safe to use for important text?', a: 'These are special Unicode characters, not fonts. Screen readers may read them badly and search will not match them, so avoid them for key information.' },
      { q: 'Will it look the same everywhere?', a: 'Not always. Older devices or apps without the right font may show empty boxes for some styles.' },
    ],
  },
  'whitespace-visualizer': {
    steps: [
      'Paste the text you are debugging.',
      'Look at the visualised output, where spaces, tabs, line ends and hidden characters have visible markers.',
      'Check the legend and counts below it.',
      'Fix the problem in your source, for example a stray tab or non-breaking space.',
    ],
    faq: [
      { q: 'What do the symbols mean?', a: 'A dot is a space, an arrow is a tab, a pilcrow marks a line feed, and a small circle is a non-breaking space. Zero-width characters show as labels like [ZWSP].' },
      { q: 'How can I tell Windows from Unix line endings?', a: 'Windows endings show a carriage return symbol before the line break marker. Unix endings show only the line break marker.' },
      { q: 'Why does my text have invisible characters?', a: 'They often come from copying out of web pages, PDFs or chat apps. A zero-width space or BOM can break code, URLs and string comparisons.' },
    ],
  },
  'unicode-inspector': {
    steps: [
      'Paste the characters you want to examine.',
      'Read one row per character showing its code point, decimal value, UTF-8 bytes, UTF-16 length and escape sequence.',
      'Use the summary line to compare code points with bytes.',
      'Copy any value you need for code or documentation.',
    ],
    faq: [
      { q: 'Why is the byte count bigger than the character count?', a: 'UTF-8 uses 1 byte for basic Latin letters but 2 to 4 bytes for others, so an emoji takes 4 bytes while counting as one character.' },
      { q: 'What is the UTF-16 units figure?', a: 'JavaScript strings use UTF-16. Characters above U+FFFF, like most emoji, take two units, which is why their string length is 2.' },
      { q: 'Does it show combining marks?', a: 'Yes. Every code point gets its own row, so a letter plus a combining accent shows as two rows.' },
    ],
  },
  'reading-time-calculator': {
    steps: [
      'Paste your article, script or speech.',
      'Adjust the reading speed and speaking speed if your audience differs from the defaults.',
      'Read the word count and the estimated reading, speaking and skimming times.',
      'Edit the text and watch the times update.',
    ],
    faq: [
      { q: 'What speeds are used by default?', a: 'Reading is set to 225 words per minute and speaking to 150. Skimming is calculated at twice the reading speed.' },
      { q: 'Which speed should I use for a presentation?', a: 'Use the speaking figure. Slower, deliberate delivery is nearer 120 words per minute, so lower the value to match.' },
      { q: 'Are images and code counted?', a: 'Only the words you paste are counted. Add extra time yourself for images, tables or code samples.' },
    ],
  },
  'character-counter': {
    steps: [
      'Type or paste your text.',
      'Read the counts for characters with and without spaces, bytes, letters, digits and more.',
      'Compare against the limit of the platform you are writing for.',
      'Trim the text until you are under the limit.',
    ],
    faq: [
      { q: 'What is the difference between characters and bytes?', a: 'Characters are what you see. Bytes are the storage size in UTF-8, which is larger for accented letters, non-Latin scripts and emoji.' },
      { q: 'Why can the UTF-16 length differ from the character count?', a: 'Emoji and rare characters take two UTF-16 units. Some systems count in those units, which is why a platform limit can disagree with a simple count.' },
      { q: 'Are line breaks counted?', a: 'Yes, they count as characters in the with-spaces total. The no-spaces total removes all whitespace including line breaks.' },
    ],
  },
  'sentence-counter': {
    steps: [
      'Paste your writing into the input box.',
      'Read the total number of sentences with the average, longest and shortest length in words.',
      'Scan the numbered list to spot overly long sentences.',
      'Split or tighten them and recheck.',
    ],
    faq: [
      { q: 'How does it decide where a sentence ends?', a: 'A sentence ends at a full stop, question mark, exclamation mark or ellipsis followed by a space. Closing quotes and brackets are kept with the sentence.' },
      { q: 'Why are abbreviations splitting sentences?', a: 'Text like "e.g. this" has a full stop followed by a space, so it can be counted as a boundary. Treat counts in such text as approximate.' },
      { q: 'What is a good sentence length?', a: 'For general web writing, an average of 15 to 20 words is easy to read. Occasional longer sentences are fine.' },
    ],
  },
  'paragraph-counter': {
    steps: [
      'Paste your text, separating paragraphs with a blank line.',
      'Read the total paragraph count.',
      'Review the per-paragraph word and sentence counts.',
      'Break up any paragraph that is much longer than the others.',
    ],
    faq: [
      { q: 'What counts as a paragraph?', a: 'A block of text separated from the next by at least one blank line. A single line break alone does not start a new paragraph.' },
      { q: 'Are empty blocks counted?', a: 'No. Blank or whitespace-only gaps are ignored.' },
      { q: 'Why does my text show one paragraph?', a: 'The lines are probably separated by single line breaks. Add an empty line between paragraphs.' },
    ],
  },
  'duplicate-word-finder': {
    steps: [
      'Paste your draft.',
      'Set Ignore case, the minimum word length to consider and the minimum number of repeats to report.',
      'Read the list of repeated words with counts, most frequent first.',
      'Check the consecutive duplicates line for accidental double words.',
    ],
    faq: [
      { q: 'How can I skip small words like "a" and "of"?', a: 'Raise Ignore words shorter than to 3 or 4 so short filler words are left out of the report.' },
      { q: 'What are consecutive duplicates?', a: 'Words typed twice in a row, such as "the the", which are usually typos. They are listed separately at the end.' },
      { q: 'Does it help with overused words?', a: 'Yes. Set the repeat threshold higher, for example 5, to see only the words you rely on most.' },
    ],
  },
  'trim-extra-spaces': {
    steps: [
      'Paste your text.',
      'Choose the clean-up options: trim each line, collapse repeated spaces and tabs, collapse multiple blank lines, remove all blank lines, or join into one line.',
      'Review the cleaned output.',
      'Copy it.',
    ],
    faq: [
      { q: 'What does Collapse multiple blank lines do?', a: 'It reduces runs of empty lines to a single blank line so paragraphs stay separate but gaps are tidy. Remove all blank lines deletes them entirely.' },
      { q: 'Does Join into a single line lose paragraphs?', a: 'Yes. Every line is trimmed and joined with a single space, so paragraph breaks disappear.' },
      { q: 'Are tabs affected?', a: 'With Collapse repeated spaces/tabs on, tabs and runs of spaces become a single space, which also removes tab-based indentation inside lines.' },
    ],
  },
  'business-calculators': {
    steps: [
      'In the Margin, Markup & Break-Even panel, enter unit cost, selling price, fixed costs and the sales tax percentage (amounts are in dollars).',
      'Read Profit / Unit, Gross Margin, Markup, Break-Even Units and Price + Tax as they update.',
      'In the Expense Report panel, edit the date, category and amount of each row, and add or remove rows.',
      'Press Export CSV to save the expense report as a spreadsheet file.',
    ],
    faq: [
      { q: 'What is the difference between margin and markup?', a: 'Margin is profit as a percentage of the selling price. Markup is profit as a percentage of cost. A 50% markup equals only a 33% margin.' },
      { q: 'What does break-even mean here?', a: 'It is the number of units you must sell so that revenue covers your fixed costs, based on the profit you make per unit.' },
      { q: 'Is my expense data stored or shared?', a: 'The figures live only in the open page and are lost when you close it. Export the CSV if you want to keep them.' },
    ],
  },
  'receipt-generator': {
    steps: [
      'Fill in the receipt number, date and payment method.',
      'Enter who received the payment and who paid, then list each item with a quantity and price.',
      'Pick the currency and add tax percentage or discount if needed, then edit the notes.',
      'Press Download PDF.',
    ],
    faq: [
      { q: 'Is a receipt the same as an invoice?', a: 'No. A receipt confirms money already received, while an invoice asks for payment. Use the invoice generator to request payment.' },
      { q: 'How is the total calculated?', a: 'Item quantity times price is summed, the discount is taken off, and then tax is applied. The preview shows the figures before you download.' },
      { q: 'Are my business details uploaded?', a: 'No. The PDF is built in your browser and saved straight to your device, so names and amounts are never sent to a server.' },
    ],
  },
  'quote-generator': {
    steps: [
      'Enter the quote number, date and a Valid until date.',
      'Fill in your details under From and the client under Prepared for.',
      'Add line items with quantities and prices, then set currency, tax and discount.',
      'Add terms in the notes and download the PDF.',
    ],
    faq: [
      { q: 'What is the difference between a quote and an estimate?', a: 'An estimate is an approximate cost that can change. A quote is a fixed price offer. The document is titled Quotation, so state in the notes if figures are approximate.' },
      { q: 'Does it use the Valid until date?', a: 'It is printed on the PDF as a text field, so you can enter any wording, such as 30 days from issue.' },
      { q: 'Can I change the currency?', a: 'Yes. Choose one from the currency dropdown and every amount in the PDF uses that symbol.' },
    ],
  },
  'purchase-order-generator': {
    steps: [
      'Set the PO number, date and the Delivery by field.',
      'Enter buyer and vendor details in the two address boxes.',
      'List items with quantity and unit price, and set currency, tax and discount.',
      'Add delivery or payment instructions in notes and press Download PDF.',
    ],
    faq: [
      { q: 'Who sends the purchase order?', a: 'The buyer sends it to the vendor to confirm what they want to buy, in what quantity and at what price.' },
      { q: 'Is the PO number automatic?', a: 'It starts as PO-0001. Edit it to match your own numbering before downloading.' },
      { q: 'Does it include prices?', a: 'Yes. Unlike a packing slip, a purchase order shows unit prices, tax and a total.' },
    ],
  },
  'proforma-invoice-generator': {
    steps: [
      'Edit the proforma number, date and the Payment terms field.',
      'Fill in the seller and buyer details.',
      'Add items, set the currency, and enter tax and discount if applicable.',
      'Review the totals and download the PDF.',
    ],
    faq: [
      { q: 'What is a proforma invoice for?', a: 'It is a preliminary bill sent before goods or services are delivered, often for customs, advance payment or approval. It is not a tax invoice.' },
      { q: 'Which payment terms are filled in?', a: 'The field starts as 100% advance. Change it to match your agreement, such as 50% advance and 50% on delivery.' },
      { q: 'Can I turn it into a final invoice?', a: 'Not directly. Create the final invoice with the invoice generator once the sale is confirmed.' },
    ],
  },
  'credit-note-generator': {
    steps: [
      'Enter the credit note number and date, and put the original invoice number in the Original invoice field.',
      'Fill in who issued the note and who it is issued to.',
      'List the items being credited, with quantities and prices as positive values.',
      'Download the PDF; the totals appear as negative amounts.',
    ],
    faq: [
      { q: 'When is a credit note used?', a: 'When you reduce what a customer owes after an invoice, for returns, billing errors or discounts granted later.' },
      { q: 'Should I type negative prices?', a: 'No. Enter normal positive prices; the document shows the totals as negative on its own.' },
      { q: 'Does it cancel the original invoice automatically?', a: 'No. It is only a document. Record the credit in your accounts and reference the original invoice number.' },
    ],
  },
  'packing-slip-generator': {
    steps: [
      'Set the packing slip number and date, and add your order reference.',
      'Enter the Ship from and Ship to addresses.',
      'List each item with a description and quantity; there are no price fields.',
      'Add handling notes and press Download PDF.',
    ],
    faq: [
      { q: 'Why does the slip have no prices?', a: 'A packing slip lists what is in the box so the recipient can check the delivery. Pricing belongs on the invoice.' },
      { q: 'Do I need to enter tax or currency?', a: 'No. Tax, discount and currency settings are hidden because they do not apply to a packing slip.' },
      { q: 'Can I include multiple items?', a: 'Yes. Add as many rows as you need, and remove any row you do not want.' },
    ],
  },
  'simple-bill-generator': {
    steps: [
      'Edit the bill number, date and the Due date.',
      'Enter who the bill is from and who it is for.',
      'Add items with quantities and prices, then set currency, tax and discount.',
      'Check the Amount due and download the PDF.',
    ],
    faq: [
      { q: 'How is a simple bill different from a full invoice?', a: 'It is a lighter document with the essentials only: parties, items, tax and total due. Use an invoice generator if you need extra fields.' },
      { q: 'Can I add a discount?', a: 'Yes. Enter a fixed discount amount (not a percentage). It is deducted from the subtotal before tax is applied.' },
      { q: 'Where can I put payment details?', a: 'Use the Notes box for bank details, UPI IDs or a thank-you message. It is printed on the PDF.' },
    ],
  },
  'commission-calculator': {
    steps: [
      'Enter the total sales amount and the commission rate.',
      'Add a base salary if you earn one.',
      'Set Your share of the deal if the sale is split with colleagues; 100 means the full deal is yours.',
      'Read the commission, base salary and total earnings.',
    ],
    faq: [
      { q: 'How is commission calculated?', a: 'Sales times the commission rate, then multiplied by your deal share. A 7.5% rate on 50,000 at 100% share gives 3,750.' },
      { q: 'What if I split a deal 50/50?', a: 'Set the share to 50. The commission is halved but the base salary is not.' },
      { q: 'Does it handle tiered commission?', a: 'No. It applies one flat rate. For tiers, calculate each band separately and add the results.' },
    ],
  },
  'revenue-calculator': {
    steps: [
      'Enter units sold, the price per unit and the variable cost per unit.',
      'Add your fixed costs for the period.',
      'Read revenue, total costs, profit, profit margin and break-even units.',
      'Change the price or volume to test scenarios.',
    ],
    faq: [
      { q: 'What are variable and fixed costs?', a: 'Variable costs rise with each unit sold, like materials. Fixed costs stay the same regardless, like rent or software subscriptions.' },
      { q: 'How is break-even computed?', a: 'Fixed costs divided by the profit per unit (price minus variable cost), rounded up to a whole unit.' },
      { q: 'Why does break-even show as not available?', a: 'If the price is not higher than the variable cost, each sale loses money and break-even can never be reached.' },
    ],
  },
  'roas-calculator': {
    steps: [
      'Enter the revenue generated by your ads.',
      'Enter the total ad spend for the same period.',
      'Read ROAS, return per unit of spend and ROI.',
      'Compare against your break-even ROAS to decide on budget.',
    ],
    faq: [
      { q: 'What is the difference between ROAS and ROI?', a: 'ROAS is revenue divided by ad spend. ROI here is that ratio minus 1, shown as a percentage, so a ROAS of 4x equals 300% ROI on ad cost.' },
      { q: 'What is a good ROAS?', a: 'It depends on your margins. If you keep 25% profit before ads, you need at least 4x to break even.' },
      { q: 'Does ROAS include other costs?', a: 'No. It only considers ad spend, not product cost, shipping or staff time, so it is not the same as profit.' },
    ],
  },
  'ctr-calculator': {
    steps: [
      'Enter the number of clicks.',
      'Enter the number of impressions.',
      'Read the click-through rate as a percentage.',
      'Compare it across campaigns or ad creatives.',
    ],
    faq: [
      { q: 'How is CTR calculated?', a: 'Clicks divided by impressions, multiplied by 100. 450 clicks on 30,000 impressions is 1.5%.' },
      { q: 'What is a typical CTR?', a: 'It varies widely by channel. Search ads often see several percent, while display ads are frequently well below 1%.' },
      { q: 'Why does it ask for impressions above zero?', a: 'Dividing by zero is undefined, so with no impressions there is no rate to show.' },
    ],
  },
  'cpm-calculator': {
    steps: [
      'Enter your total ad spend.',
      'Enter the number of impressions delivered.',
      'Read the cost per 1,000 impressions.',
      'Use it to compare platforms or campaigns.',
    ],
    faq: [
      { q: 'What does CPM stand for?', a: 'Cost per mille, meaning cost per thousand impressions. It measures the price of reach, not of clicks.' },
      { q: 'How is it calculated?', a: 'Spend divided by impressions, multiplied by 1,000. 500 spent on 120,000 impressions is about 4.17.' },
      { q: 'When should I use CPM instead of CPC?', a: 'CPM suits awareness campaigns where views matter. CPC suits campaigns where you want traffic.' },
    ],
  },
  'cpc-calculator': {
    steps: [
      'Enter the total ad spend.',
      'Enter the number of clicks received.',
      'Read the cost per click.',
      'Compare it with the value of a visit or lead to judge profitability.',
    ],
    faq: [
      { q: 'How is CPC calculated?', a: 'Total spend divided by total clicks. 500 over 800 clicks gives about 0.63 per click.' },
      { q: 'Is this the same as the bid I set?', a: 'No. This is your actual average cost. Platforms charge up to your max bid, so the real figure is usually lower.' },
      { q: 'Why is zero clicks not allowed?', a: 'You cannot divide by zero clicks, so the tool asks for at least one.' },
    ],
  },
  'conversion-rate-calculator': {
    steps: [
      'Enter the number of conversions, such as sales or sign-ups.',
      'Enter the visitors or clicks that produced them.',
      'Optionally add ad spend to see cost per conversion.',
      'Read the conversion rate and, if applicable, cost per conversion.',
    ],
    faq: [
      { q: 'How is conversion rate worked out?', a: 'Conversions divided by visitors, times 100. 36 sales from 1,800 visitors is 2%.' },
      { q: 'When does cost per conversion appear?', a: 'Only when you enter an ad spend above zero and have at least one conversion.' },
      { q: 'Should I count visitors or clicks?', a: 'Use whichever your goal is measured against, and stay consistent so that comparisons between periods are fair.' },
    ],
  },
  'vat-calculator': {
    steps: [
      'Enter the amount.',
      'Set the VAT rate; it starts at 20%.',
      'Choose whether the amount excludes VAT (add it) or includes VAT (remove it).',
      'Read the net, VAT and gross amounts.',
    ],
    faq: [
      { q: 'How do I find the VAT inside a gross price?', a: 'Choose "Including VAT" and enter the gross price. The tool divides by 1 plus the rate to find the net price and shows the VAT portion.' },
      { q: 'Why not just subtract 20% from the gross?', a: 'Because VAT is charged on the net price. Taking 20% off 120 gives 96, but the real net is 100.' },
      { q: 'Which rate should I use?', a: 'Use the rate in your country for the item type. Standard, reduced and zero rates differ, so check your tax authority.' },
    ],
  },
  'gst-calculator': {
    steps: [
      'Enter the amount.',
      'Set the GST rate; it starts at 18%.',
      'Choose whether the amount is exclusive of GST (add) or inclusive (remove).',
      'Read the net, GST and gross amounts along with the CGST and SGST halves.',
    ],
    faq: [
      { q: 'What are CGST and SGST?', a: 'For sales within one state, GST is split equally between the central and state governments, so each is half of the total GST.' },
      { q: 'What about inter-state sales?', a: 'Those use IGST, which is the full GST amount. Use the total GST line as your IGST figure and ignore the CGST and SGST split.' },
      { q: 'Which GST slabs exist?', a: 'Common slabs are 5%, 12%, 18% and 28%, with some goods at 0% or special rates. Enter the rate for your item.' },
    ],
  },
  'sales-tax-calculator': {
    steps: [
      'Enter the amount.',
      'Type your local sales tax rate; it starts at 8.25%.',
      'Choose whether the amount is before tax or already includes it.',
      'Read the net amount, tax and total.',
    ],
    faq: [
      { q: 'How do I back out tax from a receipt total?', a: 'Select "Including Sales tax" and enter the total paid. The tool shows the pre-tax price and how much tax was charged.' },
      { q: 'What rate should I enter?', a: 'Use the combined state, county and city rate where you are selling or buying. Rates vary by location.' },
      { q: 'Does it handle several tax rates at once?', a: 'No. Enter one combined rate, for example the state and local rates added together.' },
    ],
  },
  'mortgage-calculator': {
    steps: [
      'Enter the home price and the down payment as a percentage.',
      'Add the yearly interest rate and the term in years.',
      'Enter yearly property tax and insurance.',
      'Read the loan amount, monthly principal and interest, monthly tax and insurance, total monthly payment and total interest.',
    ],
    faq: [
      { q: 'What is included in the monthly payment?', a: 'Principal and interest, plus one twelfth of your yearly property tax and insurance. Other costs such as HOA fees or mortgage insurance are not included.' },
      { q: 'Why is total interest so large?', a: 'Interest is charged on the outstanding balance for the whole term, so a 30-year loan can cost nearly as much in interest as the loan itself.' },
      { q: 'Is this a lender quote?', a: 'No. It is an estimate based on fixed-rate payments. Actual offers depend on your lender, credit and fees.' },
    ],
  },
  'freelance-rate-calculator': {
    steps: [
      'Enter your desired yearly take-home income.',
      'Add your yearly business expenses and your tax rate.',
      'Enter billable hours per week and weeks off per year.',
      'Read the gross revenue needed, hourly rate, daily rate and billable hours per year.',
    ],
    faq: [
      { q: 'Why use billable hours rather than total hours?', a: 'Admin, marketing and unpaid calls take time too. Entering only billable hours, often 20 to 30 a week, avoids undercharging.' },
      { q: 'How is the hourly rate worked out?', a: 'Take-home pay is grossed up for tax, expenses are added, and the total is divided by the billable hours in the weeks you work.' },
      { q: 'How is the daily rate set?', a: 'It is the hourly rate multiplied by 8. Adjust it yourself if your working day is shorter.' },
    ],
  },
  'contact-qr-generator': {
    steps: [
      'Fill in your name, company, job title, phone, email, website and address.',
      'Watch the QR code update as you type.',
      'Download the QR as a PNG, or download the .vcf contact file.',
      'Print the QR on a card, or share it; scanning it lets people save your contact.',
    ],
    faq: [
      { q: 'What is a vCard?', a: 'It is a standard file format for contact details. Phones read it from the QR and offer to add a new contact.' },
      { q: 'Will it still work if I change my number later?', a: 'No. The details are written into the code itself, so a changed phone number or email means generating a new QR.' },
      { q: 'Are my contact details sent to a server?', a: 'No. The QR and the file are generated in your browser, so your details stay on your device.' },
    ],
  },
};
