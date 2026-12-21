# KitForge

**320 free tools for PDFs, images, code and data that run entirely in your browser. Your files are never uploaded.**

**Live site: [kitforge.nirmaansolutions.in](https://kitforge.nirmaansolutions.in)**

[![License: MIT](https://img.shields.io/badge/License-MIT-indigo.svg)](LICENSE)

![KitForge home page](docs/screenshots/home.png)

## Why KitForge

Most free online PDF and image tools upload your file to a server. That is a poor fit for contracts, invoices or ID scans. KitForge does the work on your own device instead:

- **Private:** processing happens in the browser, so there is nothing to intercept or store. You can verify it: open your browser's DevTools, go to the *Network* tab, run a tool, and watch your file never leave.
- **Free:** no account, no watermark, no limits imposed by a paywall.
- **Offline-friendly:** once a page has loaded, most tools keep working without a connection.
- **Fast to use:** a global search (`Ctrl+K`) and a drop zone that suggests the right tool for the file you drop.

## What is inside

| Category | Tools | Examples |
|---|---:|---|
| Developer | 49 | JSON formatter, JWT decoder, regex tester, Base64, hashes, UUIDs, diff |
| PDF | 41 | merge, split, compress, sign, redact, watermark, page numbers, to/from images |
| Images | 32 | compress, resize, crop, convert, filters, favicon generator, social sizes |
| Text | 32 | word counter, case converter, sort/dedupe lines, Markdown |
| Utilities | 32 | QR codes, barcodes, unit and date calculators, scientific/financial calculators |
| Design | 31 | color picker, gradients, palettes, WCAG contrast, CSS generators |
| Media | 29 | audio trim/join, video speed, extract audio, voice/screen recorder |
| Business | 22 | invoice, quote, receipt and credit-note PDFs, margin calculators |
| Data | 16 | CSV viewer and cleaner, JSON/CSV converter, charts |
| Social | 13 | platform image sizes, character counters, thread splitter |
| Security | 12 | password generator, file encryption, TOTP, redaction |
| Files | 9 | ZIP, batch rename, file compare, duplicate finder, hex viewer |
| Career | 2 | resume builder, salary calculator |

There is also a [guides section](https://kitforge.nirmaansolutions.in/guides) with step-by-step how-tos for the most common jobs.

| PDF tools | JSON formatter |
|---|---|
| ![PDF category](docs/screenshots/pdf-category.png) | ![JSON formatter](docs/screenshots/json-formatter.png) |

| Mobile | Guides |
|---|---|
| <img src="docs/screenshots/mobile-image-compressor.png" width="280" alt="Image compressor on mobile"> | ![A guide page](docs/screenshots/guide.png) |

## Tech stack

- **React 19** and **TypeScript**, built with **Vite**
- **Tailwind CSS 4** for styling, **React Router** for routing
- Heavy libraries (`pdf-lib`, `pdfjs-dist`, `JSZip`, `PapaParse`, …) are **code-split** and loaded only when a tool needs them
- **Vitest** and Testing Library for tests, **oxlint** for linting
- Hosted as a static site on **Vercel**

## Getting started

Requires Node.js 20.19+ or 22.12+.

```bash
git clone https://github.com/daneshpm/kitforge.git
cd kitforge
npm install
npm run dev        # http://localhost:5173
```

### Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm test` | Run the test suite (Vitest) |
| `npm run lint` | Lint with oxlint |
| `npm run build` | Type-check, build, then run the SEO step (see below) |
| `npm run preview` | Serve the production build locally |

## Project structure

```
src/
  registry/        tool definitions (id, route, category, tags, lazy component)
  tools/           one folder per category with the tool components
  pages/           home, category, directory, tool, guides, info pages
  components/      layout and shared UI (tool shell, dropzone, search)
  content/         how-to/FAQ text, search titles (seo.ts), guides
scripts/seo.mjs    post-build SEO prerender
public/            favicon, manifest, service worker, og-image
docs/screenshots/  images used in this README
```

## Adding a tool

1. Create the component in `src/tools/<category>/`.
2. Register it in `src/registry/tools.ts`, or add it to a file in `src/registry/extra/` (those files are merged automatically).
3. Optional but recommended: add steps and FAQs for it in `src/content/howto/`, and a search-style title in `src/content/seo.ts`.
4. Run `npm test` and `npm run build`.

## SEO build step

The app is a single-page app, so `npm run build` finishes with `scripts/seo.mjs`. It loads the registry and writes a static `index.html` for every route with its own title, description, canonical URL, Open Graph tags and JSON-LD (software, FAQ, breadcrumb and article data), plus `sitemap.xml` and `robots.txt`.

Environment variables:

| Variable | Default | Purpose |
|---|---|---|
| `SITE_URL` | `https://kitforge.nirmaansolutions.in` | Base URL for canonical links and the sitemap |
| `CF_BEACON_TOKEN` | the project's own token | Cloudflare Web Analytics token. **If you fork this repo, set your own, or set it to an empty string to disable analytics** |

```bash
SITE_URL=https://example.com CF_BEACON_TOKEN= npm run build
```

## Deployment

The site is a static build (`dist/`). `vercel.json` contains the single-page-app rewrite and caching headers. Pushing to `main` deploys to production through the Vercel Git integration.

## Known limitations

- PDF compression re-draws image-heavy pages as JPEGs, so text on those pages stops being selectable. Text-only PDFs get a lossless clean-up instead.
- Very large files are limited by your browser's memory.
- Some tools (screen recording, system audio) depend on browser support, and work best in current Chrome or Edge.

## Contributing

Bug reports and ideas are welcome: open an issue. If you send a pull request, please run `npm test`, `npm run lint` and `npm run build` first.

## License

[MIT](LICENSE) © 2026 Nirmaan Solutions
