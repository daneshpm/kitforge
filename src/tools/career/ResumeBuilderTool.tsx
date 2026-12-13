import { useState } from 'react';
import { Printer } from 'lucide-react';

export default function ResumeBuilderTool() {
  const [name, setName] = useState('Alex Rivera');
  const [role, setRole] = useState('Senior Frontend Engineer');
  const [contact, setContact] = useState('alex@example.com • (555) 123-4567 • San Francisco, CA');
  const [summary, setSummary] = useState(
    'Product-minded engineer with 7+ years building fast, accessible web applications in TypeScript and React.'
  );
  const [experience, setExperience] = useState(
    'Staff Frontend Engineer — Acme Corp (2022–Present)\n• Led migration to modular React architecture, reducing bundle size by 38%.\n• Built client-side PDF and image processing pipelines using Web Workers.\n\nSoftware Engineer — Northwind Labs (2019–2022)\n• Designed accessible component library used across 12 product teams.'
  );
  const [education, setEducation] = useState('B.S. Computer Science — University of California (2019)');
  const [skills, setSkills] = useState('TypeScript, React, Next.js, Tailwind CSS, WebAssembly, Node.js, Testing');

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 print:block">
      <div className="no-print space-y-3.5 rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/70">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold">Resume Details</h2>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-indigo-700"
          >
            <Printer className="h-3.5 w-3.5" />
            Print / Save PDF
          </button>
        </div>

        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Full Name"
          className="w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-800"
        />
        <input
          type="text"
          value={role}
          onChange={(e) => setRole(e.target.value)}
          placeholder="Target Role"
          className="w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-800"
        />
        <input
          type="text"
          value={contact}
          onChange={(e) => setContact(e.target.value)}
          placeholder="Email • Phone • Location"
          className="w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-800"
        />
        <textarea
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
          rows={3}
          placeholder="Professional Summary"
          className="w-full rounded-lg border border-zinc-200 bg-zinc-50 p-2.5 text-xs dark:border-zinc-700 dark:bg-zinc-800"
        />
        <textarea
          value={experience}
          onChange={(e) => setExperience(e.target.value)}
          rows={7}
          placeholder="Experience"
          className="w-full rounded-lg border border-zinc-200 bg-zinc-50 p-2.5 text-xs dark:border-zinc-700 dark:bg-zinc-800"
        />
        <input
          type="text"
          value={education}
          onChange={(e) => setEducation(e.target.value)}
          placeholder="Education"
          className="w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-800"
        />
        <input
          type="text"
          value={skills}
          onChange={(e) => setSkills(e.target.value)}
          placeholder="Skills"
          className="w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-800"
        />
      </div>

      {/* ATS Clean Preview */}
      <div className="rounded-2xl border border-zinc-200 bg-white p-8 text-zinc-900 shadow-xs print:rounded-none print:border-0 print:p-0 print:shadow-none">
        <h1 className="text-2xl font-bold tracking-tight">{name}</h1>
        <div className="text-sm font-semibold text-indigo-700">{role}</div>
        <div className="mt-1 text-xs text-zinc-500">{contact}</div>

        <div className="mt-5 border-t border-zinc-200 pt-3">
          <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-500">Summary</h2>
          <p className="mt-1 text-xs leading-relaxed text-zinc-700">{summary}</p>
        </div>

        <div className="mt-4 border-t border-zinc-200 pt-3">
          <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-500">Experience</h2>
          <pre className="mt-1 whitespace-pre-wrap font-sans text-xs leading-relaxed text-zinc-800">
            {experience}
          </pre>
        </div>

        <div className="mt-4 border-t border-zinc-200 pt-3">
          <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-500">Education</h2>
          <p className="mt-1 text-xs text-zinc-800">{education}</p>
        </div>

        <div className="mt-4 border-t border-zinc-200 pt-3">
          <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-500">Skills</h2>
          <p className="mt-1 text-xs text-zinc-800">{skills}</p>
        </div>
      </div>
    </div>
  );
}
