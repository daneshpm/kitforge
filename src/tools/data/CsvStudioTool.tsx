import { useMemo, useState } from 'react';
import Papa from 'papaparse';
import { Download, Eraser, Search, Sparkles } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useStagedFiles } from '../../hooks/useStagedFiles';
import { downloadText, readFileAsText } from '../../utils/fileUtils';
import { FileDropzone } from '../../components/ui/FileDropzone';

const SAMPLE_CSV = `name,department,role,salary,city
Ada Lovelace,Engineering,Principal Engineer,185000,London
Grace Hopper,Engineering,Systems Architect,192000,New York
Ada Lovelace,Engineering,Principal Engineer,185000,London
Alan Turing,Research,Lead Scientist,,Cambridge
Margaret Hamilton,Engineering,Director,210000,Boston`;

export default function CsvStudioTool() {
  const { recordProcessedFile } = useApp();
  const [rawCsv, setRawCsv] = useState(SAMPLE_CSV);
  const [filter, setFilter] = useState('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const parsed = useMemo(() => {
    const res = Papa.parse<string[]>(rawCsv.trim(), { skipEmptyLines: true });
    const rows = res.data;
    const headers = rows[0] ?? [];
    const body = rows.slice(1);
    return { headers, body };
  }, [rawCsv]);

  const missingStats = useMemo(() => {
    const counts: Record<string, number> = {};
    parsed.headers.forEach((h, colIdx) => {
      counts[h] = parsed.body.filter((r) => !r[colIdx] || r[colIdx].trim() === '').length;
    });
    return counts;
  }, [parsed]);

  const filteredRows = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return parsed.body;
    return parsed.body.filter((row) => row.some((cell) => cell?.toLowerCase().includes(q)));
  }, [parsed.body, filter]);

  useStagedFiles(async (files) => {
    if (files[0]) {
      setRawCsv(await readFileAsText(files[0]));
      recordProcessedFile(files[0], 'csv-studio');
    }
  });

  const trimWhitespace = () => {
    const cleaned = [
      parsed.headers.map((h) => h.trim()),
      ...parsed.body.map((r) => r.map((c) => (c ?? '').trim())),
    ];
    setRawCsv(Papa.unparse(cleaned));
    setStatusMsg('Trimmed leading/trailing whitespace across all cells.');
  };

  const removeDuplicates = () => {
    const seen = new Set<string>();
    const unique: string[][] = [];
    for (const row of parsed.body) {
      const key = JSON.stringify(row);
      if (!seen.has(key)) {
        seen.add(key);
        unique.push(row);
      }
    }
    const removed = parsed.body.length - unique.length;
    setRawCsv(Papa.unparse([parsed.headers, ...unique]));
    setStatusMsg(`Removed ${removed} duplicate row${removed === 1 ? '' : 's'}.`);
  };

  const updateCell = (rowIdx: number, colIdx: number, val: string) => {
    const nextBody = parsed.body.map((r, i) => (i === rowIdx ? r.map((c, j) => (j === colIdx ? val : c)) : r));
    setRawCsv(Papa.unparse([parsed.headers, ...nextBody]));
  };

  const exportJson = () => {
    const objects = parsed.body.map((row) => {
      const obj: Record<string, string> = {};
      parsed.headers.forEach((h, i) => (obj[h] = row[i] ?? ''));
      return obj;
    });
    downloadText(JSON.stringify(objects, null, 2), 'data.json', 'application/json');
  };

  return (
    <div className="space-y-5">
      <FileDropzone
        compact
        accept=".csv,.tsv,text/csv"
        acceptedExtensions={['.csv', '.tsv']}
        onFiles={async (files) => {
          if (files[0]) {
            setRawCsv(await readFileAsText(files[0]));
            recordProcessedFile(files[0], 'csv-studio');
          }
        }}
        label="Drop a CSV/TSV file or edit the sample dataset below"
      />

      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-900/70">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder="Filter rows..."
              className="rounded-lg border border-zinc-200 bg-zinc-50 py-1.5 pl-8 pr-3 text-xs outline-none dark:border-zinc-700 dark:bg-zinc-800"
            />
          </div>
          <button
            type="button"
            onClick={trimWhitespace}
            className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-2.5 py-1.5 text-xs font-medium hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-800"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Trim Whitespace
          </button>
          <button
            type="button"
            onClick={removeDuplicates}
            className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-2.5 py-1.5 text-xs font-medium hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-800"
          >
            <Eraser className="h-3.5 w-3.5" />
            Remove Duplicates
          </button>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => downloadText(rawCsv, 'cleaned-data.csv', 'text/csv')}
            className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={exportJson}
            className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium dark:border-zinc-700"
          >
            Export JSON
          </button>
        </div>
      </div>

      {statusMsg && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-300">
          {statusMsg}
        </div>
      )}

      {/* Stats & Missing Value Analyzer */}
      <div className="flex flex-wrap gap-2 text-xs">
        <span className="rounded-md bg-zinc-100 px-2.5 py-1 font-medium dark:bg-zinc-800">
          {parsed.body.length} rows × {parsed.headers.length} columns
        </span>
        {Object.entries(missingStats).map(([col, missing]) =>
          missing > 0 ? (
            <span
              key={col}
              className="rounded-md bg-amber-100 px-2.5 py-1 font-medium text-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
            >
              {col}: {missing} missing
            </span>
          ) : null
        )}
      </div>

      {/* Editable Table */}
      <div className="overflow-x-auto rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900/90">
              <th className="w-10 px-3 py-2 font-mono text-zinc-400">#</th>
              {parsed.headers.map((h, idx) => (
                <th key={idx} className="px-3 py-2 font-semibold text-zinc-700 dark:text-zinc-200">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
            {filteredRows.slice(0, 200).map((row, rIdx) => (
              <tr key={rIdx} className="hover:bg-zinc-50/70 dark:hover:bg-zinc-800/40">
                <td className="px-3 py-1.5 font-mono text-zinc-400">{rIdx + 1}</td>
                {parsed.headers.map((_, cIdx) => (
                  <td key={cIdx} className="p-1">
                    <input
                      type="text"
                      value={row[cIdx] ?? ''}
                      onChange={(e) => updateCell(rIdx, cIdx, e.target.value)}
                      className="w-full rounded bg-transparent px-2 py-1 outline-none focus:bg-indigo-50/60 dark:focus:bg-indigo-950/40"
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
