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

type Table = { headers: string[]; body: string[][]; delimiter: string };

function parseCsv(text: string): Table {
  const clean = text.replace(/^\uFEFF/, '');
  const res = Papa.parse<string[]>(clean, { skipEmptyLines: 'greedy', delimitersToGuess: [',', '\t', ';', '|'] });
  const rows = res.data;
  const headers = (rows[0] ?? []).map((h) => String(h ?? ''));
  const width = Math.max(headers.length, ...rows.slice(1).map((r) => r.length));
  while (headers.length < width) headers.push(`column_${headers.length + 1}`);
  const body = rows.slice(1).map((r) => {
    const out = r.map((c) => String(c ?? ''));
    while (out.length < width) out.push('');
    return out;
  });
  return { headers, body, delimiter: res.meta.delimiter || ',' };
}

function uniqueHeaders(headers: string[]): string[] {
  const seen = new Map<string, number>();
  return headers.map((h, i) => {
    const base = h.trim() || `column_${i + 1}`;
    const n = seen.get(base) ?? 0;
    seen.set(base, n + 1);
    return n === 0 ? base : `${base}_${n + 1}`;
  });
}

export default function CsvStudioTool() {
  const { recordProcessedFile } = useApp();
  const [table, setTable] = useState<Table>(() => parseCsv(SAMPLE_CSV));
  const [filter, setFilter] = useState('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const parsed = table;
  const toCsv = (t: Table = table) =>
    Papa.unparse([t.headers, ...t.body], { delimiter: t.delimiter === '\t' ? '\t' : t.delimiter || ',' });

  const missingStats = useMemo(
    () =>
      parsed.headers.map((h, colIdx) => ({
        col: h || `column_${colIdx + 1}`,
        missing: parsed.body.filter((r) => !r[colIdx] || r[colIdx].trim() === '').length,
      })),
    [parsed]
  );

  const filteredRows = useMemo(() => {
    const q = filter.trim().toLowerCase();
    const all = parsed.body.map((row, index) => ({ row, index }));
    if (!q) return all;
    return all.filter(({ row }) => row.some((cell) => cell.toLowerCase().includes(q)));
  }, [parsed.body, filter]);

  const loadFile = async (file: File) => {
    try {
      const text = await readFileAsText(file);
      const t = parseCsv(text);
      if (t.headers.length === 0) {
        setError(`"${file.name}" contains no CSV data.`);
        return;
      }
      setError(null);
      setStatusMsg(`Loaded ${file.name}: ${t.body.length} rows.`);
      setFilter('');
      setTable(t);
      recordProcessedFile(file, 'csv-studio');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to read file.');
    }
  };

  useStagedFiles(async (files) => {
    if (files[0]) await loadFile(files[0]);
  });

  const trimWhitespace = () => {
    setTable({
      ...table,
      headers: table.headers.map((h) => h.trim()),
      body: table.body.map((r) => r.map((c) => c.trim())),
    });
    setStatusMsg('Trimmed leading/trailing whitespace across all cells.');
  };

  const removeDuplicates = () => {
    const seen = new Set<string>();
    const unique: string[][] = [];
    for (const row of table.body) {
      const key = JSON.stringify(row);
      if (!seen.has(key)) {
        seen.add(key);
        unique.push(row);
      }
    }
    const removed = table.body.length - unique.length;
    setTable({ ...table, body: unique });
    setStatusMsg(`Removed ${removed} duplicate row${removed === 1 ? '' : 's'}.`);
  };

  const removeEmptyRows = () => {
    const kept = table.body.filter((r) => r.some((c) => c.trim() !== ''));
    const removed = table.body.length - kept.length;
    setTable({ ...table, body: kept });
    setStatusMsg(`Removed ${removed} empty row${removed === 1 ? '' : 's'}.`);
  };

  const deleteRow = (rowIdx: number) => {
    setTable({ ...table, body: table.body.filter((_, i) => i !== rowIdx) });
  };

  const updateCell = (rowIdx: number, colIdx: number, val: string) => {
    setTable((t) => ({
      ...t,
      body: t.body.map((r, i) => (i === rowIdx ? r.map((c, j) => (j === colIdx ? val : c)) : r)),
    }));
  };

  const exportCsv = () => {
    if (parsed.headers.length === 0) return;
    downloadText(toCsv(), 'cleaned-data.csv', 'text/csv;charset=utf-8');
  };

  const exportJson = () => {
    if (parsed.headers.length === 0) return;
    const heads = uniqueHeaders(parsed.headers);
    const objects = parsed.body.map((row) => {
      const obj: Record<string, string> = {};
      heads.forEach((h, i) => (obj[h] = row[i] ?? ''));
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
          if (files[0]) await loadFile(files[0]);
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
          <button
            type="button"
            onClick={removeEmptyRows}
            className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-2.5 py-1.5 text-xs font-medium hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-800"
          >
            Remove Empty Rows
          </button>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={exportCsv}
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

      {error && <p className="text-xs text-red-600">{error}</p>}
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
        {missingStats.map(({ col, missing }, i) =>
          missing > 0 ? (
            <span
              key={i}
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
              <th className="w-8 px-1 py-2" />
              {parsed.headers.map((h, idx) => (
                <th key={idx} className="px-3 py-2 font-semibold text-zinc-700 dark:text-zinc-200">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
            {filteredRows.slice(0, 200).map(({ row, index: rIdx }) => (
              <tr key={rIdx} className="hover:bg-zinc-50/70 dark:hover:bg-zinc-800/40">
                <td className="px-3 py-1.5 font-mono text-zinc-400">{rIdx + 1}</td>
                <td className="px-1">
                  <button
                    type="button"
                    onClick={() => deleteRow(rIdx)}
                    aria-label={`Delete row ${rIdx + 1}`}
                    className="rounded px-1 text-zinc-400 hover:text-red-600"
                  >
                    ×
                  </button>
                </td>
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
        {parsed.headers.length === 0 && <p className="p-4 text-xs text-zinc-500">No data loaded.</p>}
        {parsed.headers.length > 0 && filteredRows.length === 0 && (
          <p className="p-4 text-xs text-zinc-500">{filter ? 'No rows match the filter.' : 'No data rows.'}</p>
        )}
        {filteredRows.length > 200 && (
          <p className="border-t border-zinc-100 p-2 text-[11px] text-zinc-500 dark:border-zinc-800">
            Showing the first 200 of {filteredRows.length} rows. Exports include all rows.
          </p>
        )}
      </div>
    </div>
  );
}
