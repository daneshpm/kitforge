import { createElement, lazy } from 'react';
import type { CategoryId, ToolDefinition } from '../../types/tool';

type Row = [id: string, name: string, description: string, category: CategoryId, iconName: string, tags: string];

const mk = (id: string) =>
  lazy(async () => {
    const { default: C } = await import('../../tools/devtext/SpecTool');
    return { default: (p: { tool: ToolDefinition }) => createElement(C, { tool: p.tool, specId: id }) };
  });

const ROWS: Row[] = [
  ['json-validator', 'JSON Validator', 'Validate JSON and see the exact line and column of any syntax error.', 'developer', 'CheckSquare', 'json validate lint syntax check'],
  ['json-diff', 'JSON Diff', 'Compare two JSON documents and list added, removed and changed paths.', 'developer', 'FileDiff', 'json diff compare changes'],
  ['json-schema-generator', 'JSON Schema Generator', 'Infer a JSON Schema (draft-07) from a sample JSON document.', 'developer', 'FileJson', 'json schema generate infer'],
  ['json-to-typescript', 'JSON to TypeScript', 'Generate TypeScript interfaces or types from JSON.', 'developer', 'FileCode2', 'json typescript interface types'],
  ['json-flatten-unflatten', 'JSON Flatten / Unflatten', 'Flatten nested JSON to dotted paths or rebuild it from them.', 'developer', 'Layers', 'json flatten unflatten dot notation'],
  ['json-escape-unescape', 'JSON Escape / Unescape', 'Escape text for use inside a JSON string, or unescape it back.', 'developer', 'Code2', 'json escape unescape string quotes'],
  ['json-minifier', 'JSON Minifier', 'Strip whitespace from JSON to make it as small as possible.', 'developer', 'Minimize2', 'json minify compress'],
  ['json-sort-keys', 'JSON Sort Keys', 'Sort JSON object keys alphabetically at every level.', 'developer', 'AlignLeft', 'json sort keys order'],
  ['jsonpath-tester', 'JSONPath Tester', 'Run JSONPath queries against JSON with filters, slices and wildcards.', 'developer', 'Search', 'jsonpath query json path filter'],
  ['yaml-json-converter', 'YAML <-> JSON Converter', 'Convert YAML to JSON and JSON to YAML.', 'developer', 'ArrowLeftRight', 'yaml json convert'],
  ['json-viewer', 'JSON Viewer (Tree)', 'Explore JSON as a collapsible, searchable tree.', 'developer', 'FolderOpen', 'json viewer tree explorer'],
  ['csv-analyzer', 'CSV Analyzer', 'Profile every CSV column: type, empties, unique values, min/max/mean.', 'data', 'Activity', 'csv analyze profile columns statistics'],
  ['csv-cleaner', 'CSV Cleaner', 'Trim, dedupe and tidy a CSV: empty rows/columns, header names, whitespace.', 'data', 'Wand2', 'csv clean trim dedupe'],
  ['csv-validator', 'CSV Validator', 'Check a CSV for ragged rows, duplicate headers and quoting errors.', 'data', 'CheckSquare', 'csv validate check errors'],
  ['csv-delimiter-converter', 'CSV Delimiter Converter', 'Convert between comma, semicolon, tab and pipe delimiters.', 'data', 'ArrowLeftRight', 'csv delimiter semicolon pipe convert'],
  ['tsv-csv-converter', 'TSV <-> CSV Converter', 'Convert tab-separated data to CSV and back.', 'data', 'ArrowLeftRight', 'tsv csv tab convert'],
  ['column-split-merge', 'Column Splitter / Merger', 'Split one CSV column into many, or merge several into one.', 'data', 'Columns3', 'csv column split merge combine'],
  ['sort-filter-data', 'Sort & Filter Data', 'Sort a CSV by a column and filter its rows.', 'data', 'Sliders', 'csv sort filter rows'],
  ['duplicate-row-finder', 'Duplicate Row Finder', 'Find, list and remove duplicate CSV rows by whole row or key columns.', 'data', 'CopyCheck', 'csv duplicate rows dedupe'],
  ['missing-value-analyzer', 'Missing Value Analyzer', 'Count empty, NA and null values per CSV column.', 'data', 'EyeOff', 'csv missing null empty na'],
  ['statistics-calculator', 'Statistics Calculator', 'Mean, median, mode, standard deviation, quartiles and percentiles.', 'data', 'TrendingUp', 'statistics mean median mode stddev percentile'],
  ['csv-to-sql', 'CSV to SQL INSERT', 'Turn CSV into CREATE TABLE and INSERT statements.', 'data', 'FileOutput', 'csv sql insert create table'],
  ['json-to-sql', 'JSON to SQL INSERT', 'Turn a JSON array into CREATE TABLE and INSERT statements.', 'data', 'FileOutput', 'json sql insert create table'],
  ['mock-data-generator', 'Mock Data Generator', 'Generate fake JSON or CSV rows with typed fields (names, emails, dates...).', 'data', 'Sparkles', 'mock fake data generator test json csv'],
  ['curl-converter', 'cURL Converter', 'Convert a cURL command to fetch, axios or Python requests.', 'developer', 'Terminal', 'curl fetch axios python convert'],
  ['fetch-generator', 'fetch() Generator', 'Build a JavaScript fetch() call from method, URL, headers and body.', 'developer', 'Terminal', 'fetch javascript request generator'],
  ['axios-generator', 'Axios Generator', 'Build an Axios request from method, URL, headers and body.', 'developer', 'Terminal', 'axios javascript request generator'],
  ['curl-generator', 'cURL Generator', 'Build a cURL command from method, URL, headers and body.', 'developer', 'Terminal', 'curl command generator'],
  ['url-parser', 'URL Parser', 'Break a URL into protocol, host, path, query parameters and fragment.', 'developer', 'Link2', 'url parse query params host'],
  ['url-cleaner', 'URL / UTM Cleaner', 'Strip utm_*, fbclid, gclid and other tracking parameters from links.', 'developer', 'Trash2', 'url utm tracking clean fbclid gclid'],
  ['query-string-tool', 'Query String Builder / Parser', 'Parse a query string to JSON or build one from JSON.', 'developer', 'Link2', 'query string parse build params'],
  ['utm-link-builder', 'UTM Link Builder', 'Create campaign URLs with utm_source, medium, campaign, term and content.', 'developer', 'Link2', 'utm campaign link builder marketing'],
  ['nano-id-generator', 'Nano ID Generator', 'Generate secure, URL-friendly random IDs with a custom length and alphabet.', 'developer', 'Hash', 'nanoid id random generator'],
  ['uuid-v7-generator', 'UUID v7 Generator', 'Generate time-ordered UUID v7 identifiers.', 'developer', 'Hash', 'uuid v7 time ordered generator'],
  ['jwt-generator', 'JWT Generator / Signer', 'Create and sign HS256/HS384/HS512 JWTs with Web Crypto.', 'developer', 'KeyRound', 'jwt sign generate token hmac'],
  ['chmod-calculator', 'chmod Calculator', 'Convert between octal and symbolic Unix file permissions.', 'developer', 'Lock', 'chmod permissions unix linux octal'],
  ['subnet-calculator', 'Subnet / CIDR Calculator', 'Network, broadcast, mask and host range for any IPv4 CIDR.', 'developer', 'Calculator', 'subnet cidr ip network calculator'],
  ['ip-range-to-cidr', 'IP Range to CIDR', 'Convert an IPv4 start-end range into the minimal CIDR blocks.', 'developer', 'Calculator', 'ip range cidr convert'],
  ['number-base-converter', 'Number Base Converter', 'Convert numbers between binary, octal, decimal, hex and base 36.', 'developer', 'Binary', 'number base binary hex octal decimal convert'],
  ['ascii-table', 'ASCII Table', 'Searchable ASCII and Latin-1 table with decimal, hex, octal and binary.', 'developer', 'Binary', 'ascii table character codes'],
  ['gitignore-generator', '.gitignore Generator', 'Combine ready-made .gitignore templates for your languages and editors.', 'developer', 'FilePlus2', 'gitignore git generator templates'],
  ['conventional-commit-builder', 'Conventional Commit Builder', 'Compose Conventional Commits messages with scope, body and breaking changes.', 'developer', 'Code2', 'git commit conventional message'],
  ['semver-calculator', 'SemVer Calculator', 'Validate, bump, sort and compare semantic versions.', 'developer', 'Scale', 'semver version bump compare sort'],
  ['sql-minifier', 'SQL Minifier', 'Remove comments and whitespace from SQL while keeping strings intact.', 'developer', 'Minimize2', 'sql minify compress'],
  ['html-formatter', 'HTML Formatter', 'Pretty-print HTML with consistent indentation.', 'developer', 'FileCode2', 'html format beautify indent'],
  ['css-minifier', 'CSS Minifier', 'Minify CSS by removing comments and whitespace.', 'developer', 'Minimize2', 'css minify compress'],
  ['lorem-ipsum', 'Lorem Ipsum Generator', 'Generate placeholder paragraphs as plain text or HTML.', 'text', 'TextQuote', 'lorem ipsum placeholder dummy text'],
  ['slug-generator', 'Slug Generator', 'Turn titles into clean URL slugs, handling accents and symbols.', 'text', 'Link2', 'slug url seo permalink'],
  ['case-converter', 'Case Converter', 'UPPER, lower, Title, camelCase, snake_case, kebab-case and more.', 'text', 'Type', 'case convert camel snake kebab title upper lower'],
  ['find-replace', 'Find & Replace', 'Find and replace text with plain or regular-expression matching.', 'text', 'Search', 'find replace regex text'],
  ['text-diff', 'Text Diff', 'Compare two texts by line, word or character.', 'text', 'FileDiff', 'text diff compare difference'],
  ['remove-duplicate-lines', 'Remove Duplicate Lines', 'Delete repeated lines, optionally ignoring case and whitespace.', 'text', 'CopyCheck', 'duplicate lines remove unique dedupe'],
  ['sort-lines', 'Sort Lines', 'Sort lines alphabetically, naturally, numerically or by length.', 'text', 'AlignLeft', 'sort lines alphabetical numeric'],
  ['reverse-lines', 'Reverse Text / Lines', 'Reverse the order of lines, words or characters.', 'text', 'ArrowLeftRight', 'reverse lines text words'],
  ['shuffle-lines', 'Shuffle Lines', 'Randomly shuffle the lines of a list.', 'text', 'ArrowLeftRight', 'shuffle random lines'],
  ['add-line-numbers', 'Add Line Numbers', 'Number every line of text, or strip existing numbers.', 'text', 'AlignLeft', 'line numbers add remove'],
  ['extract-emails', 'Extract Emails', 'Pull every email address out of any text.', 'text', 'Mail', 'extract email addresses'],
  ['extract-numbers', 'Extract Numbers', 'Pull every number out of any text.', 'text', 'Hash', 'extract numbers digits'],
  ['extract-phone-numbers', 'Extract Phone Numbers', 'Pull phone numbers out of any text.', 'text', 'Hash', 'extract phone numbers'],
  ['extract-hashtags', 'Extract Hashtags', 'Pull #hashtags out of any text.', 'text', 'Hash', 'extract hashtags social'],
  ['extract-mentions', 'Extract @Mentions', 'Pull @mentions out of any text.', 'text', 'Hash', 'extract mentions usernames social'],
  ['strip-html-tags', 'Strip HTML Tags', 'Remove HTML tags and scripts to leave plain text.', 'text', 'Scissors', 'html strip tags plain text remove'],
  ['markdown-to-html', 'Markdown to HTML', 'Convert Markdown to HTML source.', 'text', 'FileCode2', 'markdown html convert'],
  ['html-to-markdown', 'HTML to Markdown', 'Convert HTML to clean Markdown.', 'text', 'FileText', 'html markdown convert'],
  ['markdown-toc', 'Markdown TOC Generator', 'Build a linked table of contents from Markdown headings.', 'text', 'AlignLeft', 'markdown toc table of contents'],
  ['fancy-text-generator', 'Fancy Text Generator', 'Turn text into bold, italic, script, circled and other Unicode styles.', 'text', 'Sparkles', 'fancy text unicode font style bold script'],
  ['whitespace-visualizer', 'Whitespace Visualizer', 'Reveal spaces, tabs, line endings and invisible characters.', 'text', 'EyeOff', 'whitespace invisible tabs spaces zero-width'],
  ['unicode-inspector', 'Unicode Character Inspector', 'Inspect code points, UTF-8 bytes and categories of every character.', 'text', 'Search', 'unicode code point utf-8 inspect character'],
  ['reading-time-calculator', 'Reading Time Calculator', 'Estimate reading and speaking time for any text.', 'text', 'Clock', 'reading time estimate speaking'],
  ['character-counter', 'Character Counter', 'Count characters, bytes, letters, digits and more.', 'text', 'Hash', 'character count letters bytes'],
  ['sentence-counter', 'Sentence Counter', 'Count sentences and see their lengths.', 'text', 'Hash', 'sentence count'],
  ['paragraph-counter', 'Paragraph Counter', 'Count paragraphs with per-paragraph word counts.', 'text', 'Hash', 'paragraph count'],
  ['duplicate-word-finder', 'Duplicate Word Finder', 'Find repeated words and accidental double words like "the the".', 'text', 'CopyCheck', 'duplicate words repeated finder typo'],
  ['trim-extra-spaces', 'Trim & Remove Extra Spaces', 'Trim whitespace, collapse spaces and blank lines.', 'text', 'Scissors', 'trim spaces whitespace remove extra'],
];

const tools: ToolDefinition[] = ROWS.map(([id, name, description, category, iconName, tags]) => ({
  id,
  name,
  description,
  category,
  iconName,
  route: `/tool/${id}`,
  tags: tags.split(' '),
  status: 'implemented',
  component: mk(id),
}));

const viewer = tools.find((t) => t.id === 'json-viewer');
if (viewer) viewer.component = lazy(() => import('../../tools/devtext/JsonViewerTool')) as ToolDefinition['component'];

export default tools;
