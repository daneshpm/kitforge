import type { HowTo } from '../howto';

export const GROUP3: Record<string, HowTo> = {
  // ---------------- developer ----------------
  'xml-formatter': {
    steps: [
      'Paste your XML into the input box, or drop an .xml file onto the tool.',
      'Click Format to indent it with one element per line, or Minify to strip the whitespace between tags.',
      'If the XML is malformed, read the error message, fix the tag it points to and run it again.',
      'Copy the result or download it.',
    ],
    faq: [
      { q: 'Why do I get an error instead of formatted output?', a: 'The tool checks that the XML is well-formed first. Unclosed or mismatched tags, an unquoted attribute value or an unescaped & will all stop it, so fix those before formatting.' },
      { q: 'Does minifying change the meaning of my XML?', a: 'It removes whitespace between tags only. If your document relies on whitespace inside mixed text content, compare the result before using it.' },
      { q: 'Is my XML sent to a server?', a: 'No. Parsing and formatting run in your browser, so config files and payloads stay on your machine.' },
    ],
  },
  'yaml-formatter': {
    steps: [
      'Paste your YAML or drop a .yaml / .yml file in.',
      'Click Format to validate it and re-indent it with two spaces, or choose the JSON option to convert it to JSON.',
      'If there is a syntax error, the message tells you where; fix the indentation or quoting and run it again.',
      'Copy or download the output.',
    ],
    faq: [
      { q: 'Does it support multiple documents in one file?', a: 'Yes. Documents separated by --- are all read. When formatting they are written back separated by ---, and when converting to JSON they become an array.' },
      { q: 'Why did my YAML fail to parse?', a: 'The usual culprits are tabs used for indentation, inconsistent indent levels, and values containing a colon that need quotes.' },
      { q: 'Will comments survive formatting?', a: 'No. Formatting re-writes the data from its parsed form, so YAML comments are dropped. Keep a copy if the comments matter.' },
    ],
  },
  'sql-formatter': {
    steps: [
      'Paste a SQL query (a long one-liner is fine) into the input box.',
      'Click Format to get consistent keyword casing and one clause per line.',
      'Review the layout, then copy it into your editor, migration or pull request.',
    ],
    faq: [
      { q: 'Which SQL dialects does it handle?', a: 'It lays out standard clauses such as SELECT, FROM, WHERE, JOIN, GROUP BY and ORDER BY. It is a layout tool and does not run or validate your query against a specific database.' },
      { q: 'Does formatting change what the query does?', a: 'No. Only whitespace and keyword case change. Table names, string values and logic stay as you wrote them.' },
      { q: 'Is it safe to paste production queries?', a: 'The formatting happens locally in your browser, so the query is not uploaded. Still avoid pasting real credentials or customer data into any tool.' },
    ],
  },
  'css-formatter': {
    steps: [
      'Paste your CSS or drop a .css file onto the tool.',
      'Click Format to put each declaration on its own line, or Minify to shrink it for production.',
      'Copy the result back into your stylesheet.',
    ],
    faq: [
      { q: 'When should I use the Minify button?', a: 'Use it for the version you ship. It removes comments and whitespace to cut file size. Keep the formatted version as your source file.' },
      { q: 'Does it fix invalid CSS?', a: 'No. It reformats what you give it. A missing brace or semicolon stays missing, so check the output in a browser.' },
      { q: 'Will minifying break my styles?', a: 'Plain whitespace and comment removal is safe, but test the result if you use unusual hacks or comment-based conditional rules.' },
    ],
  },
  'html-minifier': {
    steps: [
      'Paste your HTML or drop an .html file onto the tool.',
      'Click Minify to collapse the whitespace between tags, or Beautify to re-indent it for reading.',
      'Copy the output or download it.',
    ],
    faq: [
      { q: 'Is minified HTML always safe?', a: 'Usually, but whitespace inside <pre>, <textarea> and inline text can matter visually. Open the minified page and check it before deploying.' },
      { q: 'How much smaller will it get?', a: 'Savings depend on how much indentation and how many comments the source has. Heavily indented templates shrink the most, and gzip on your server shrinks it further.' },
      { q: 'What is the difference from the HTML Formatter?', a: 'This page offers both directions in one place. The HTML Formatter tool is focused on pretty-printing with an adjustable indent size.' },
    ],
  },
  'url-encoder': {
    steps: [
      'Paste the text or URL part you want to convert into the input box.',
      'Click Encode to percent-encode it, or Decode to turn %XX sequences back into readable text.',
      'Copy the result and use it in your query string or link.',
    ],
    faq: [
      { q: 'Does it encode the whole URL or just a value?', a: 'It uses encodeURIComponent, which is meant for a single value such as a query parameter. It also encodes characters like / ? and &, so do not run a complete URL through it unless you want those escaped too.' },
      { q: 'Why does Decode show an error?', a: 'A stray % that is not followed by two hex digits, such as 100%, is not valid percent-encoding. Encode it as %25 first.' },
      { q: 'Why is a space shown as %20 and not +?', a: 'Percent-encoding uses %20. The + form only applies to form-encoded bodies, and most servers accept %20 in URLs.' },
    ],
  },
  'html-encoder': {
    steps: [
      'Paste the text or markup you want to escape.',
      'Click Encode to convert & < > and quote characters to entities such as &amp; and &lt;.',
      'Click Decode to turn entities back into their characters.',
      'Copy the result.',
    ],
    faq: [
      { q: 'Which characters are escaped?', a: 'Ampersand, less-than, greater-than, double quote and single quote. Other characters, including accented letters and emoji, are left as they are.' },
      { q: 'When do I need this?', a: 'Use it when you want to show HTML code as visible text on a page, or put user text inside an HTML attribute or element safely.' },
      { q: 'Is encoding enough to prevent XSS?', a: 'It helps in text and attribute contexts, but safe output depends on where the text lands. Use your framework\'s built-in escaping for real pages.' },
    ],
  },
  'color-converter': {
    steps: [
      'Pick a colour with the colour picker, or type a value such as #4f46e5, rgb(79, 70, 229) or hsl(243, 75%, 59%).',
      'Watch the preview and the HEX, RGB, HSL and CMYK values update together.',
      'Click Copy next to the format you need.',
    ],
    faq: [
      { q: 'Are the CMYK values exact for print?', a: 'No. CMYK here is a mathematical conversion from RGB. Printers use colour profiles, so printed colours can look different. Check a proof for brand-critical work.' },
      { q: 'Which input formats are accepted?', a: 'HEX, rgb() and hsl() notation. If a value is not recognised, the tool will not update, so check the brackets and commas.' },
      { q: 'Why do HSL values sometimes differ by one from other tools?', a: 'Values are rounded to whole numbers, so converting back and forth can move a value by one step.' },
    ],
  },
  'json-validator': {
    steps: [
      'Paste your JSON into the input box.',
      'Run the validator. A valid document shows a summary; an invalid one shows the line and column of the first error.',
      'Go to that position, fix the problem and validate again.',
    ],
    faq: [
      { q: 'What mistakes does it catch most often?', a: 'Trailing commas, single-quoted strings, unquoted keys, comments and missing commas between items. None of these are allowed in strict JSON.' },
      { q: 'Does it report every error at once?', a: 'It reports the first error it finds. Fix it and validate again to see the next one.' },
      { q: 'Is my JSON uploaded?', a: 'No. Validation runs locally in your browser, so API responses and config files stay with you.' },
    ],
  },
  'json-diff': {
    steps: [
      'Paste the original JSON into the first box and the modified JSON into the second.',
      'Run the comparison.',
      'Read the list: + marks added paths, - marks removed paths and ~ marks values that changed (shown as old -> new).',
    ],
    faq: [
      { q: 'Does the order of keys matter?', a: 'No. Objects are compared by key, so reordering keys is not reported as a change. Order inside arrays does matter, because items are compared by position.' },
      { q: 'How are paths written?', a: 'Object keys use dots (owner.id) and array positions use brackets (items[1].qty).' },
      { q: 'What if one side is not valid JSON?', a: 'You will get a parse error with a line and column. Fix that side first, since both documents must parse before they can be compared.' },
    ],
  },
  'json-schema-generator': {
    steps: [
      'Paste a representative sample of your JSON.',
      'Run the generator to get a draft-07 JSON Schema.',
      'Review the schema, tighten it where needed, and copy or download it.',
    ],
    faq: [
      { q: 'How accurate is an inferred schema?', a: 'It only knows what the sample shows. Every key in the sample is marked required, and numbers are typed as integer or number. Edit the result for optional fields, enums, formats and limits.' },
      { q: 'What happens with arrays of mixed items?', a: 'Object items in an array are merged into one schema, with only the keys present in every item kept as required. Other mixed values become a list of allowed types.' },
      { q: 'Which schema version is produced?', a: 'JSON Schema draft-07, which most validators and editors understand.' },
    ],
  },
  'json-to-typescript': {
    steps: [
      'Paste a sample JSON document.',
      'Set the root type name and choose whether to generate interface or type declarations.',
      'Run it and copy the generated TypeScript into your project.',
    ],
    faq: [
      { q: 'How are optional fields decided?', a: 'In arrays of objects, a key missing from some items is marked optional with a ?. A key that appears in a single plain object is treated as required.' },
      { q: 'What about null and empty arrays?', a: 'A null value is typed as null, and an empty array becomes unknown[] because there is nothing to infer from. Widen those types by hand if you know better.' },
      { q: 'Should I trust the types for production?', a: 'Treat them as a starting point. The types come from one sample, so check them against your API documentation or schema.' },
    ],
  },
  'json-flatten-unflatten': {
    steps: [
      'Paste your JSON (for Flatten) or a flat object with dotted keys (for Unflatten).',
      'Choose the mode and, if your keys use something other than a dot, set the delimiter.',
      'Run it and copy the result.',
    ],
    faq: [
      { q: 'How are arrays represented?', a: 'Array positions appear in brackets, for example items[0].sku. Unflatten reads that notation and rebuilds real arrays.' },
      { q: 'What if my keys already contain dots?', a: 'Change the delimiter to a character that does not appear in your keys, such as / or __, then flatten and unflatten with the same one.' },
      { q: 'What happens to empty objects and arrays?', a: 'They are kept as values at their path, so the flat form still shows where they were.' },
    ],
  },
  'json-escape-unescape': {
    steps: [
      'Paste your text, for example a snippet with quotes and line breaks.',
      'Choose Escape to prepare it for use inside a JSON string, or Unescape to reverse it.',
      'Copy the result into your JSON file or code.',
    ],
    faq: [
      { q: 'What gets escaped?', a: 'Double quotes, backslashes and control characters such as newlines and tabs become sequences like \\", \\\\, \\n and \\t.' },
      { q: 'Do I include the surrounding quotes?', a: 'Paste only the text itself. After escaping, add your own quotes around it when you place it in JSON.' },
      { q: 'Why does Unescape fail?', a: 'The input probably has an invalid sequence, such as a lone backslash. Check that it came from a JSON string and was not cut off.' },
    ],
  },
  'json-minifier': {
    steps: [
      'Paste your formatted JSON.',
      'Run the minifier to remove all whitespace between tokens.',
      'Copy or download the compact one-line result.',
    ],
    faq: [
      { q: 'Does minifying change my data?', a: 'No. Only insignificant whitespace is removed. Keys, values and their order stay identical.' },
      { q: 'Why did I get an error?', a: 'The JSON is validated while it is parsed, so a syntax error such as a trailing comma stops the minifier. The message shows the line and column.' },
      { q: 'How can I make it readable again?', a: 'Use the JSON Formatter or the JSON Viewer to expand the minified text.' },
    ],
  },
  'json-sort-keys': {
    steps: [
      'Paste your JSON.',
      'Choose Ascending or Descending order and set the indent size.',
      'Run it and copy the sorted result.',
    ],
    faq: [
      { q: 'Are nested objects sorted too?', a: 'Yes. Keys are sorted at every level, including objects inside arrays. The order of array items themselves is not changed.' },
      { q: 'Why sort keys at all?', a: 'A stable key order makes diffs in version control smaller and makes two JSON files easier to compare by eye.' },
      { q: 'Does the order of keys matter to my program?', a: 'JSON objects are unordered by definition, so well-behaved consumers do not rely on it. A few legacy tools do, so check before replacing a file.' },
    ],
  },
  'jsonpath-tester': {
    steps: [
      'Paste your JSON into the first box.',
      'Type a JSONPath expression in the second box, starting with $ (for example $.items[?(@.qty>2)].sku).',
      'Run the query and read the matches along with the path of each one.',
    ],
    faq: [
      { q: 'Which syntax is supported?', a: 'Dot and bracket child access, wildcards (*), recursive descent (..), array indexes and slices, and filters such as [?(@.price<10)]. Filters can compare with ==, !=, >, <, >= and <=, and use a regex with =~ written as /pattern/flags.' },
      { q: 'Why do I see no results?', a: 'The expression must start with $. Also check key names and capitalisation, and remember that a filter only matches when the field exists on the item.' },
      { q: 'Will it match other JSONPath libraries exactly?', a: 'Core queries behave the same, but libraries differ on edge cases. Re-test in your own library before relying on an unusual expression.' },
    ],
  },
  'yaml-json-converter': {
    steps: [
      'Paste your YAML or JSON into the input box.',
      'Pick the direction: YAML to JSON, or JSON to YAML.',
      'Set the indent size and run the conversion, then copy the output.',
    ],
    faq: [
      { q: 'Does anything get lost in conversion?', a: 'YAML comments and anchors do not exist in JSON, so comments are dropped and anchors are expanded into plain values.' },
      { q: 'Why are some YAML values turned into numbers or booleans?', a: 'YAML guesses types, so unquoted yes, true, 1.0 or 0123 may not stay as text. Put quotes around values that must remain strings.' },
      { q: 'How is this different from the YAML Formatter?', a: 'This tool is dedicated to converting both ways with an indent setting. The YAML Formatter focuses on cleaning up YAML and can also output JSON.' },
    ],
  },
  'json-viewer': {
    steps: [
      'Paste JSON into the input, or drop a .json file.',
      'Expand and collapse nodes in the tree to explore the structure.',
      'Type in the search box to find keys or values.',
    ],
    faq: [
      { q: 'Can it open large files?', a: 'It handles typical API responses and exports well. Very large files may feel slow because the whole tree is built in the browser, so collapse nodes you do not need.' },
      { q: 'What does the search match?', a: 'Both keys and values, so you can look for a field name or for a specific piece of data.' },
      { q: 'Is the file uploaded?', a: 'No. The tree is built locally in your browser and nothing is sent to a server.' },
    ],
  },
  'curl-converter': {
    steps: [
      'Paste a cURL command, such as one copied from your browser\'s network tab.',
      'Choose the target: fetch (JavaScript), axios (JavaScript) or requests (Python).',
      'Run the conversion and copy the generated code.',
    ],
    faq: [
      { q: 'Which cURL options are understood?', a: 'The common ones: the URL, the method, headers and request body. Unusual flags may be ignored, so read the output and compare it with your command.' },
      { q: 'Does it keep my Authorization header?', a: 'Yes, headers are copied as they are. Replace real tokens with placeholders before sharing the generated code.' },
      { q: 'Does the tool send the request?', a: 'No. It only translates the command into code. Nothing is called.' },
    ],
  },
  'fetch-generator': {
    steps: [
      'Choose the HTTP method and enter the URL.',
      'Add headers, one per line in Name: value form.',
      'Add a body if the method needs one.',
      'Copy the generated fetch() call into your code.',
    ],
    faq: [
      { q: 'Is the body sent for GET requests?', a: 'Browsers do not allow a body on GET or HEAD, so use POST, PUT or PATCH when you need one.' },
      { q: 'Will it handle JSON for me?', a: 'Put your JSON text in the Body field and set Content-Type: application/json in the headers. The code uses what you entered.' },
      { q: 'Does it call the API?', a: 'No, it only builds the code. Run it in your own app or the browser console.' },
    ],
  },
  'axios-generator': {
    steps: [
      'Pick the method and type the URL.',
      'Enter headers as Name: value lines.',
      'Add a request body if needed.',
      'Copy the Axios code into your project.',
    ],
    faq: [
      { q: 'Do I need to install Axios?', a: 'Yes. Add it with npm install axios (or your package manager) and import it before using the snippet.' },
      { q: 'Why choose Axios over fetch?', a: 'Axios parses JSON automatically and treats HTTP error statuses as errors, which some teams prefer. fetch needs no dependency.' },
      { q: 'Does it send the request?', a: 'No. This tool only generates code and makes no network calls.' },
    ],
  },
  'curl-generator': {
    steps: [
      'Select the method and enter the URL.',
      'List headers one per line as Name: value.',
      'Add a body for POST, PUT or PATCH requests.',
      'Copy the curl command and run it in your terminal.',
    ],
    faq: [
      { q: 'Does quoting work on Windows?', a: 'The command uses single quotes, which suit macOS, Linux and Git Bash. In Windows cmd or PowerShell you may need to change the quoting.' },
      { q: 'Should I leave tokens in the command?', a: 'Avoid pasting live secrets into shared history or tickets. Use a placeholder and substitute your real value when running it.' },
      { q: 'Can I turn a curl command back into code?', a: 'Yes, use the cURL Converter tool for fetch, axios or Python requests.' },
    ],
  },
  'url-parser': {
    steps: [
      'Paste a full URL, including https://.',
      'Run the parser.',
      'Read the breakdown: protocol, host, port, path, query parameters and fragment.',
    ],
    faq: [
      { q: 'Why does it say my URL is invalid?', a: 'A URL needs a scheme such as https://. Text like example.com/page on its own cannot be parsed.' },
      { q: 'Are query values decoded?', a: 'Yes. Each parameter is listed as decoded name = value, so %20 appears as a space.' },
      { q: 'Does the fragment reach the server?', a: 'No. The part after # stays in the browser and is not sent in the HTTP request.' },
    ],
  },
  'url-cleaner': {
    steps: [
      'Paste one URL per line.',
      'Optionally tick Remove entire query string, Remove #fragment or Remove trailing slash.',
      'Run it and copy the cleaned links.',
    ],
    faq: [
      { q: 'What gets removed by default?', a: 'Known tracking parameters such as utm_*, fbclid, gclid, msclkid, mc_cid and igshid. Other parameters, like color=red, are kept.' },
      { q: 'Could cleaning break a link?', a: 'Rarely. Some sites use parameters named like trackers for real content, such as a ref. If a cleaned link misbehaves, use the original.' },
      { q: 'Does it check where the link goes?', a: 'No. It only edits the text of the URL and never opens it.' },
    ],
  },
  'query-string-tool': {
    steps: [
      'Choose Parse to JSON or Build from JSON.',
      'Paste a query string (with or without the leading ?) or a flat JSON object.',
      'Run it and copy the result.',
    ],
    faq: [
      { q: 'What happens with repeated keys such as tag=a&tag=b?', a: 'Repeated keys are turned into a list of values when parsing, and a list becomes repeated keys when building.' },
      { q: 'Is encoding handled for me?', a: 'Yes. Special characters are percent-decoded when parsing and encoded when building.' },
      { q: 'Can the JSON be nested?', a: 'Query strings are flat, so keep the JSON to simple key and value pairs.' },
    ],
  },
  'utm-link-builder': {
    steps: [
      'Enter the website URL you want to promote.',
      'Fill in the required source, medium and campaign fields.',
      'Optionally add term (paid keywords) and content (to tell variants apart).',
      'Copy the finished link with its UTM parameters.',
    ],
    faq: [
      { q: 'How should I name values?', a: 'Use lowercase and underscores consistently, for example newsletter, email and spring_sale. Analytics tools treat Email and email as different values.' },
      { q: 'What do the fields mean?', a: 'Source is where the traffic comes from, medium is the channel type, campaign is the promotion name, term is a paid keyword and content separates links in the same ad or email.' },
      { q: 'Does it work if the URL already has parameters?', a: 'Yes, the UTM parameters are added to the existing query string.' },
    ],
  },
  'nano-id-generator': {
    steps: [
      'Set the length (the default is 21) and how many IDs you want.',
      'Keep the default URL-friendly alphabet, or type your own characters.',
      'Generate and copy the IDs.',
    ],
    faq: [
      { q: 'How long should an ID be?', a: 'Longer means fewer collisions. The default 21 characters with the standard alphabet is plenty for most apps. Shorter IDs are fine for small datasets but collide sooner.' },
      { q: 'Is it random enough for security?', a: 'IDs are drawn from the browser\'s cryptographic random generator. Do not use a short ID as the only protection for sensitive data.' },
      { q: 'What happens with a custom alphabet?', a: 'IDs use only the characters you provide. A smaller alphabet carries less randomness per character, so lengthen the ID to compensate.' },
    ],
  },
  'uuid-v7-generator': {
    steps: [
      'Choose how many UUIDs you need.',
      'Tick Uppercase if your system expects capital letters.',
      'Generate and copy the list.',
    ],
    faq: [
      { q: 'How is v7 different from v4?', a: 'A v7 UUID starts with a millisecond timestamp, so values sort in the order they were created. That keeps database indexes tidier than fully random v4 IDs.' },
      { q: 'Does it leak the creation time?', a: 'Yes, the timestamp can be read from the ID. If creation time is private, use v4 instead.' },
      { q: 'Are the IDs globally unique?', a: 'The remaining bits are random, so collisions are extremely unlikely in practice.' },
    ],
  },
  'jwt-generator': {
    steps: [
      'Choose the algorithm: HS256, HS384 or HS512.',
      'Enter the secret and edit the payload claims.',
      'Tick Add iat if you want an issued-at time, and set the expiry in seconds (0 means no expiry).',
      'Generate the token and copy it.',
    ],
    faq: [
      { q: 'Is this safe for production tokens?', a: 'Use it for testing and development. Do not enter your real production signing secret into any web page.' },
      { q: 'Why only HMAC algorithms?', a: 'HS256, HS384 and HS512 sign with a shared secret. RSA and ECDSA signing are not offered here.' },
      { q: 'Can I decode a token to check it?', a: 'Yes. Paste the token into the JWT Decoder tool to see the header and payload.' },
    ],
  },
  'chmod-calculator': {
    steps: [
      'Type an octal mode such as 644 or 0755, or a symbolic one such as rwxr-xr-x.',
      'Read the breakdown for owner, group and others.',
      'Copy the ready-made chmod command.',
    ],
    faq: [
      { q: 'What do the digits mean?', a: 'Each digit is a sum: read is 4, write is 2 and execute is 1. 755 therefore gives the owner everything and the group and others read plus execute.' },
      { q: 'Which permissions are common?', a: '644 for regular files, 755 for scripts and directories, and 600 for private files such as SSH keys.' },
      { q: 'Does it handle setuid and sticky bits?', a: 'You can enter a four-digit octal mode, but the output is based on the last three digits (owner, group, others).' },
    ],
  },
  'subnet-calculator': {
    steps: [
      'Enter an IPv4 address with a prefix, such as 192.168.1.10/24, one per line. A netmask in place of the prefix also works.',
      'Run the calculation.',
      'Read the network, netmask, wildcard, broadcast, host range and host count for each entry.',
    ],
    faq: [
      { q: 'Why are usable hosts two fewer than the total?', a: 'The first address is the network and the last is the broadcast, so neither can be given to a host. /31 and /32 are special cases and are handled without that subtraction.' },
      { q: 'Does it support IPv6?', a: 'No, only IPv4.' },
      { q: 'What is the wildcard mask?', a: 'It is the inverse of the netmask, used in some router and firewall access lists.' },
    ],
  },
  'ip-range-to-cidr': {
    steps: [
      'Enter a range per line as start - end, for example 192.168.0.1 - 192.168.0.200.',
      'Run the conversion.',
      'Copy the list of CIDR blocks that exactly cover the range.',
    ],
    faq: [
      { q: 'Why do I get several blocks?', a: 'A CIDR block has to start on a size boundary, so most ranges need more than one block. The tool returns the smallest number that covers the range exactly.' },
      { q: 'Can I use a different separator?', a: 'The words "to" or a comma between the addresses also work.' },
      { q: 'Does it support IPv6?', a: 'No. Only IPv4 ranges are supported, and the start must not be after the end.' },
    ],
  },
  'number-base-converter': {
    steps: [
      'Enter one or more numbers.',
      'Leave Input base on Auto, or choose 2, 8, 10, 16 or 36 explicitly.',
      'Read the binary, octal, decimal, hex and base 36 results.',
    ],
    faq: [
      { q: 'How does Auto detect the base?', a: 'It looks for prefixes: 0b for binary, 0o for octal and 0x for hex. Anything without a prefix is read as decimal. Pick the base yourself when you enter bare hex digits such as ff.' },
      { q: 'Can it handle very large numbers?', a: 'It uses big-integer arithmetic, so values larger than normal JavaScript numbers should still convert exactly.' },
      { q: 'Are fractions and negatives supported?', a: 'The tool is intended for whole numbers. Fractions are not supported.' },
    ],
  },
  'ascii-table': {
    steps: [
      'Choose a range: Printable (32-126), Standard (0-127) or Extended Latin-1 (128-255).',
      'Type in the search box to find a character, a decimal code or a control-character name.',
      'Read the decimal, hex, octal and binary values in the matching row.',
    ],
    faq: [
      { q: 'What is the difference between ASCII and Latin-1?', a: 'ASCII covers codes 0-127. Latin-1 extends it to 255 with accented letters and symbols such as é and ©.' },
      { q: 'Why do some rows have names instead of characters?', a: 'Codes 0-31 and 127 are control characters, such as newline and tab, that do not print a visible symbol.' },
      { q: 'Where are emoji and other Unicode characters?', a: 'They are beyond this table. Use the Unicode Inspector tool for code points above 255.' },
    ],
  },
  'gitignore-generator': {
    steps: [
      'Type the templates you need, separated by commas, for example node, macos, vscode. The available names are listed above the box.',
      'Run it to merge the templates into one .gitignore.',
      'Copy it or download it, and save it as .gitignore in your repository root.',
    ],
    faq: [
      { q: 'What if I get an unknown template error?', a: 'Only the names listed under the input are available. Check spelling and use the exact lowercase name.' },
      { q: 'My files are already tracked, so why are they not ignored?', a: 'A .gitignore only affects untracked files. Run git rm --cached on the files you want Git to stop tracking, then commit.' },
      { q: 'Should I commit .env.example?', a: 'Yes. The Node template ignores .env files but keeps .env.example, so teammates can see which variables are needed.' },
    ],
  },
  'conventional-commit-builder': {
    steps: [
      'Choose the type, such as feat, fix or docs.',
      'Enter an optional scope and a short description.',
      'Add a body if you need to explain why, and tick Breaking change when the commit breaks compatibility.',
      'Copy the message and use it with git commit.',
    ],
    faq: [
      { q: 'Which type should I pick?', a: 'Use feat for a new feature, fix for a bug fix and docs for documentation. The rest (style, refactor, perf, test, build, ci, chore, revert) cover other kinds of change.' },
      { q: 'How is a breaking change marked?', a: 'The tool adds a ! after the type and scope and records the breaking change in the message, which release tooling can read to bump the major version.' },
      { q: 'How long should the description be?', a: 'Keep the first line short, around 72 characters, in the imperative mood: add pagination rather than added pagination.' },
    ],
  },
  'semver-calculator': {
    steps: [
      'Enter one or more versions, one per line.',
      'Choose an action: parse and validate, bump major, minor, patch or a prerelease, sort, or compare the first two.',
      'If you use a prerelease bump, set the prerelease id such as beta or rc.',
      'Run it and read the result.',
    ],
    faq: [
      { q: 'When do I bump each part?', a: 'Major for breaking changes, minor for backwards-compatible features and patch for backwards-compatible fixes.' },
      { q: 'How are prereleases ordered?', a: '1.0.0-beta.1 is lower than 1.0.0, and prerelease identifiers are compared piece by piece, so beta.2 comes before beta.10.' },
      { q: 'Why is my version rejected?', a: 'It must follow MAJOR.MINOR.PATCH, such as 2.4.1. A leading v is usually fine, but missing parts like 1.2 are not valid SemVer.' },
    ],
  },
  'sql-minifier': {
    steps: [
      'Paste your SQL.',
      'Run the minifier to strip comments and collapse whitespace.',
      'Copy the compact query.',
    ],
    faq: [
      { q: 'Are my string values safe?', a: 'Yes. Text inside quotes is kept exactly as written, including double spaces, so only whitespace outside strings is collapsed.' },
      { q: 'Are comments removed?', a: 'Both -- line comments and /* block */ comments are removed. Remember that some databases read special hints inside comments, so check before minifying those.' },
      { q: 'Why would I minify SQL?', a: 'It is handy for embedding a query in a one-line config value, a log message or a URL parameter. Keep the formatted version as your source.' },
    ],
  },
  'html-formatter': {
    steps: [
      'Paste your HTML or minified markup.',
      'Set the indent size in spaces.',
      'Run it and copy the indented result.',
    ],
    faq: [
      { q: 'Will it change how my page renders?', a: 'Formatting adds line breaks and indentation between tags. Whitespace inside <pre> or <textarea> can matter, so check pages that depend on it.' },
      { q: 'Does it fix broken HTML?', a: 'No. It re-indents what you give it, so unclosed tags will lead to odd indentation. Validate the markup separately.' },
      { q: 'How do I shrink HTML instead?', a: 'Use the HTML Formatter & Minifier tool, which has a Minify button.' },
    ],
  },
  'css-minifier': {
    steps: [
      'Paste your CSS.',
      'Run the minifier to remove comments and whitespace.',
      'Copy the compact stylesheet or download it.',
    ],
    faq: [
      { q: 'How much will I save?', a: 'It depends on how many comments and how much indentation you had. Compression on your server (gzip or Brotli) reduces the size further.' },
      { q: 'Does it rename classes or merge rules?', a: 'No. It only strips comments and unneeded whitespace, so your selectors and values stay as written.' },
      { q: 'How do I read minified CSS again?', a: 'Paste it into the CSS Formatter to expand it into one declaration per line.' },
    ],
  },

  // ---------------- security ----------------
  'secret-key-generator': {
    steps: [
      'Choose the key size: 128, 256 or 512 bits.',
      'Choose the format: hexadecimal, Base64URL or an API key with a kf_live_ prefix.',
      'Click Generate Key for a fresh value, then copy it.',
    ],
    faq: [
      { q: 'What size should I choose?', a: '256 bits is a good default for signing secrets such as JWT keys and session secrets. 512 bits suits HS512 or when a larger key is required.' },
      { q: 'How is the key generated?', a: 'From your browser\'s cryptographically secure random number generator, not from Math.random.' },
      { q: 'Where should I store the key?', a: 'In an environment variable or a secrets manager, never in source control. Generate it on your own device for anything sensitive, and do not reuse one key across projects.' },
    ],
  },
  'text-redactor': {
    steps: [
      'Paste the text you want to clean.',
      'Tick the types of data to mask: emails, phone numbers, IP addresses, card numbers and SSNs.',
      'Add any custom words or names, separated by commas, that should also be replaced.',
      'Review the redacted output and copy it.',
    ],
    faq: [
      { q: 'How are matches replaced?', a: 'Each match becomes a label such as [REDACTED_EMAIL] or [REDACTED_CARD], so you can still see what kind of data was there.' },
      { q: 'Will it catch everything?', a: 'No. It finds common patterns, so names, addresses and unusual number formats can slip through. Read the output before sharing it.' },
      { q: 'Is my text sent anywhere?', a: 'No. The masking is done by your browser as you type, so the original text never leaves the page.' },
    ],
  },
  'passphrase-generator': {
    steps: [
      'Set the number of words (five is the default) and how many passphrases to generate.',
      'Choose a separator, and tick Capitalize or add a number if a site requires them.',
      'Check the entropy figure, then click Regenerate until you like one and copy it.',
    ],
    faq: [
      { q: 'How many words do I need?', a: 'Five random words is a solid choice for most accounts. Use six or more for something you must protect for years, such as a password manager master password.' },
      { q: 'Is a passphrase better than a short random password?', a: 'For something you have to remember and type, yes: length adds strength and words are easy to recall. For stored passwords, a long random string from a password manager is fine.' },
      { q: 'Can I edit the words to suit me?', a: 'Avoid it. Choosing words yourself usually makes them more predictable than random picks.' },
    ],
  },
  'pin-generator': {
    steps: [
      'Choose the PIN length (six digits by default) and how many to generate.',
      'Leave Avoid 1234 / 0000 patterns ticked to skip obvious sequences.',
      'Click Regenerate for new values and copy the one you want.',
    ],
    faq: [
      { q: 'What does the pattern filter exclude?', a: 'PINs where every digit is the same, or digits that count straight up or straight down, such as 0000 or 1234.' },
      { q: 'How secure is a PIN?', a: 'A numeric PIN has few combinations, so it relies on the system limiting wrong guesses. Pick more digits where the system allows it.' },
      { q: 'Can a PIN start with zero?', a: 'Yes. Every digit is chosen independently, so leading zeros are possible.' },
    ],
  },
  'random-string-generator': {
    steps: [
      'Set the string length and how many strings you need.',
      'Choose a character set from the Characters list, such as alphanumeric, letters, numbers or one that includes symbols.',
      'Click Regenerate if needed and copy the strings.',
    ],
    faq: [
      { q: 'How long should a token be?', a: 'For API tokens and reset links, 32 or more alphanumeric characters is a common choice. The entropy figure on the page shows the strength of what you generated.' },
      { q: 'Which character set avoids problems?', a: 'Alphanumeric strings are the safest in URLs, filenames and config files. Symbols can need escaping in shells and URLs.' },
      { q: 'Is it cryptographically secure?', a: 'Yes, it draws from the browser\'s secure random source, so it is suitable for tokens and secrets.' },
    ],
  },
  'random-hex-generator': {
    steps: [
      'Set the length in hex characters (32 by default) and how many values to generate.',
      'Click Regenerate for new values.',
      'Copy one value or use Copy all.',
    ],
    faq: [
      { q: 'How many bits is a hex string?', a: 'Each hex character carries 4 bits, so 32 characters is 128 bits and 64 characters is 256 bits.' },
      { q: 'Where is hex useful?', a: 'It suits encryption keys, salts, session IDs and webhook secrets, as it uses only 0-9 and a-f and is easy to paste anywhere.' },
      { q: 'Will I get the same value twice?', a: 'Practically never at normal lengths, since each value is drawn from secure randomness.' },
    ],
  },
  'random-base64-generator': {
    steps: [
      'Set the length and how many values you need.',
      'Tick the URL-safe option if the value will go in a URL, cookie or filename.',
      'Click Regenerate and copy the result.',
    ],
    faq: [
      { q: 'What does URL-safe change?', a: 'It swaps + and / for - and _, and drops the = padding, so the value can sit in a link or filename without escaping.' },
      { q: 'Is Base64 more compact than hex?', a: 'Yes. It packs 6 bits per character against hex\'s 4, so the same amount of randomness takes fewer characters.' },
      { q: 'Is Base64 encryption?', a: 'No. It is just a way of writing bytes as text. The secrecy comes from the random bytes, so keep them private.' },
    ],
  },
  'totp-generator': {
    steps: [
      'Paste your Base32 secret, or click Generate random secret to create one.',
      'Adjust digits, period and algorithm if your service differs from the defaults (6 digits, 30 seconds, SHA-1).',
      'Read the current code, which refreshes with each period.',
      'Fill in issuer and account to get an otpauth URI and QR code you can scan into an authenticator app.',
    ],
    faq: [
      { q: 'Why does my code not work?', a: 'The usual cause is a clock that is off by more than a few seconds. Make sure your device time is set automatically. Also check the secret is typed in correctly and the digits, period and algorithm match the service.' },
      { q: 'Is it safe to enter my real 2FA secret?', a: 'The code is made in your browser and the secret is not sent anywhere, but anyone who sees the secret can generate your codes. Prefer a dedicated authenticator app for real accounts and use this for testing.' },
      { q: 'What are the default settings?', a: 'Most services use SHA-1, 6 digits and a 30-second period. Change them only if the service tells you to.' },
    ],
  },
  'key-pair-generator': {
    steps: [
      'Choose an algorithm: RSA (2048, 3072 or 4096), ECDSA (P-256, P-384 or P-521) or Ed25519.',
      'Click the generate button and wait a moment, since larger RSA keys take longer.',
      'Copy or download the public and private keys in PEM format.',
    ],
    faq: [
      { q: 'Which algorithm should I use?', a: 'Ed25519 is small and fast and is a good default where it is supported. RSA-2048 or higher is the widest compatible choice. ECDSA P-256 is common for TLS and JWT.' },
      { q: 'Can I use these keys on real servers?', a: 'They are generated with your browser\'s Web Crypto API, so they are genuine keys. For high-value keys, many teams still prefer generating on the machine that will hold them.' },
      { q: 'How do I keep the private key safe?', a: 'Treat it like a password. Never share it or commit it to a repository. It is not stored by this page, so save it yourself when you generate it.' },
    ],
  },
  'text-encrypt-decrypt': {
    steps: [
      'Choose Encrypt or Decrypt.',
      'Enter your text (or, to decrypt, the Base64 text you got earlier) and a password.',
      'Click the run button and copy the result.',
      'Share the password through a different channel from the encrypted text.',
    ],
    faq: [
      { q: 'What happens if I forget the password?', a: 'The text cannot be recovered. There is no reset and no backdoor, so store the password in a password manager.' },
      { q: 'Why does decryption fail?', a: 'The password is wrong, or the encrypted text was changed or cut off. AES-GCM detects tampering, so any change makes decryption fail.' },
      { q: 'Does my text leave the browser?', a: 'No. Encryption uses your browser\'s built-in Web Crypto, so neither the text nor the password is uploaded.' },
    ],
  },
  'file-encrypt-decrypt': {
    steps: [
      'Choose Encrypt or Decrypt.',
      'Drop in your file. To decrypt, drop the .kfenc file you made earlier.',
      'Enter a password and run it.',
      'Your browser downloads the result: encrypting adds a .kfenc extension to the file name.',
    ],
    faq: [
      { q: 'How large a file can I use?', a: 'The page accepts files up to 500 MB, but the whole file is processed in memory, so very large files can be slow on low-memory devices.' },
      { q: 'Can I recover the file without the password?', a: 'No. Keep the password somewhere safe, as it cannot be reset.' },
      { q: 'Does the file get uploaded?', a: 'No. The file is read and encrypted on your device, and the result is saved straight to your downloads, so nothing goes over the network.' },
    ],
  },
};
