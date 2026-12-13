# KitForge

A privacy-first suite of 320 browser utilities — images, PDFs, developer tools, data, text, design, utilities,
business, security, files, media, social and career. **Everything runs locally in the browser; nothing is uploaded.**

## Develop

```bash
npm install
npm run dev      # http://localhost:5173
npm run lint     # oxlint
npm test         # vitest
npm run build    # typecheck + production build into dist/
npm run preview  # serve the production build
```

## Stack

React 19, TypeScript, Vite, Tailwind CSS 4, React Router. Heavy libraries (pdf-lib, pdf.js, JSZip, PapaParse, …)
are code-split and loaded only when a tool needs them.

## Adding a tool

1. Create the component in `src/tools/<category>/`.
2. Register it in `src/registry/tools.ts` (id, route, category, tags, lazy component).

## Deploy

The app is a static single-page site. `vercel.json` already contains the SPA rewrite and caching headers.

```bash
npx vercel --prod
```

Any static host works (Netlify, Cloudflare Pages, GitHub Pages) as long as unknown paths fall back to `index.html`.
