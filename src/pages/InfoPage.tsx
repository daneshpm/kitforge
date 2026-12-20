import { useDocumentTitle } from '../hooks/useDocumentTitle';

const UPDATED = 'December 2026';

const PAGES: Record<string, { title: string; body: React.ReactNode }> = {
  about: {
    title: 'About KitForge',
    body: (
      <>
        <p>
          KitForge is a free collection of 320 browser tools for images, PDFs, developers, data, text, design and more.
          Every tool runs on your own device, so your files and text are never uploaded to a server.
        </p>
        <p>There is no signup and no paywall. The site may show non-intrusive advertising to cover hosting costs.</p>
      </>
    ),
  },
  privacy: {
    title: 'Privacy Policy',
    body: (
      <>
        <p>Last updated: {UPDATED}.</p>
        <h2>Your files and data</h2>
        <p>
          Tools process files and text locally in your browser. We do not receive, store or have access to the content you
          work with. Preferences, favorites and recent tools are stored only in your browser's local storage.
        </p>
        <h2>Analytics and advertising</h2>
        <p>
          We may use privacy-friendly analytics to count page visits, and third-party advertising partners (such as Google
          AdSense) may use cookies to serve ads. You can opt out of personalised ads at adssettings.google.com.
        </p>
        <h2>Contact</h2>
        <p>Questions about this policy: see the Contact page.</p>
      </>
    ),
  },
  terms: {
    title: 'Terms of Use',
    body: (
      <>
        <p>Last updated: {UPDATED}.</p>
        <p>
          KitForge is provided free and "as is", without warranty of any kind. Results (calculations, conversions,
          generated documents) should be verified before you rely on them for legal, financial or medical decisions.
        </p>
        <p>You are responsible for the files you process and for having the right to use them.</p>
      </>
    ),
  },
  contact: {
    title: 'Contact',
    body: (
      <p>
        Found a bug, or want a tool added? KitForge is built by Nirmaan Solutions. Reach us through the contact page on our
        main site:{' '}
        <a className="font-medium text-indigo-600 underline dark:text-indigo-400" href="https://nirmaansolutions.in" rel="noopener">
          nirmaansolutions.in
        </a>
        .
      </p>
    ),
  },
};

export default function InfoPage({ page }: { page: keyof typeof PAGES }) {
  const p = PAGES[page];
  useDocumentTitle(p.title);
  return (
    <article className="mx-auto max-w-2xl space-y-4 py-8 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300 [&_h2]:mt-6 [&_h2]:text-base [&_h2]:font-semibold [&_h2]:text-zinc-900 dark:[&_h2]:text-zinc-100">
      <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">{p.title}</h1>
      {p.body}
    </article>
  );
}
