import { useState } from 'react';
import { Search, ArrowUpRight, Loader2 } from 'lucide-react';
import type { BinarySearchBenchmark, BstSearchBenchmark, LiveSearchResponse } from '../types';

interface SearchingSectionProps {
  binarySearch: BinarySearchBenchmark;
  bstSearch: BstSearchBenchmark;
  rowCount: number;
  targetColumn: string;
  onInspectFolder: (folderId: string) => void;
}

const SAMPLE_DENSITIES = [50, 2500, 5017, 7500, 9999, 12500];

export function SearchingSection({
  binarySearch,
  bstSearch,
  rowCount,
  targetColumn,
  onInspectFolder,
}: SearchingSectionProps) {
  const [densityInput, setDensityInput] = useState('5017');
  const [liveResult, setLiveResult] = useState<LiveSearchResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function runLiveSearch(targetValue?: number) {
    const val = targetValue !== undefined ? targetValue : Number(densityInput.trim());
    if (!Number.isInteger(val) || val < 0) {
      setError('Please enter a valid non-negative integer for Population Density.');
      return;
    }
    if (targetValue !== undefined) {
      setDensityInput(String(targetValue));
    }
    setError(null);
    setLoading(true);
    try {
      const resp = await fetch('/api/live-search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ salary: val }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        setError(data.error || 'Search failed.');
      } else {
        setLiveResult(data);
      }
    } catch {
      setError('Could not connect to the search runner.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <section id="searching" className="scroll-mt-20 space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">
          02. Binary Search &amp; Binary Search Tree (BST)
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Comparing pre-sorted array Binary Search against an in-memory BST built from the unsorted {rowCount.toLocaleString()}-row dataset.
        </p>
      </div>

      {/* Side-by-side timing & structure comparison */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Binary Search */}
        <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6">
          <div>
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Binary Search</h3>
                <p className="mt-0.5 font-mono text-xs text-slate-500">
                  Source: {binarySearch.sourceFile}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onInspectFolder(binarySearch.id)}
                className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
              >
                <span>Open Folder</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <dl className="mt-5 grid grid-cols-3 gap-4 border-y border-slate-100 py-4">
              <div>
                <dt className="text-xs text-slate-500">Read Sorted File</dt>
                <dd className="mt-1 font-mono text-base font-semibold text-slate-900 tabular-nums">
                  {binarySearch.readMs.toFixed(3)} ms
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Search (5 Queries)</dt>
                <dd className="mt-1 font-mono text-base font-semibold text-blue-700 tabular-nums">
                  {binarySearch.searchUs.toFixed(2)} µs
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Total Incl. Read</dt>
                <dd className="mt-1 font-mono text-base font-semibold text-slate-900 tabular-nums">
                  {binarySearch.totalMs.toFixed(3)} ms
                </dd>
              </div>
            </dl>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-2 pr-3 font-medium">Target Density</th>
                    <th className="py-2 pr-3 font-medium">Result</th>
                    <th className="py-2 pr-3 text-right font-medium">Matches</th>
                    <th className="py-2 pr-3 font-medium">Sorted Range</th>
                    <th className="py-2 text-right font-medium">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
                  {binarySearch.queries.map((q) => (
                    <tr key={q.target}>
                      <td className="py-2 pr-3 font-medium text-slate-900">{q.target.toLocaleString()}</td>
                      <td className={`py-2 pr-3 font-medium ${q.found ? 'text-emerald-700' : 'text-red-700'}`}>
                        {q.found ? 'FOUND' : 'NOT FOUND'}
                      </td>
                      <td className="py-2 pr-3 text-right text-slate-700">{q.matches}</td>
                      <td className="py-2 pr-3 text-slate-600">{q.range ? `[${q.range}]` : '—'}</td>
                      <td className="py-2 text-right text-slate-900">{q.timeUs.toFixed(3)} µs</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* BST Search */}
        <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6">
          <div>
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Binary Search Tree (BST)</h3>
                <p className="mt-0.5 font-mono text-xs text-slate-500">
                  Nodes: {bstSearch.uniqueNodes.toLocaleString()} unique · Height: {bstSearch.treeHeight}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onInspectFolder(bstSearch.id)}
                className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
              >
                <span>Open Folder</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <dl className="mt-5 grid grid-cols-4 gap-3 border-y border-slate-100 py-4">
              <div>
                <dt className="text-xs text-slate-500">Read CSV</dt>
                <dd className="mt-1 font-mono text-sm font-semibold text-slate-900 tabular-nums">
                  {bstSearch.readMs.toFixed(1)} ms
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Build Tree</dt>
                <dd className="mt-1 font-mono text-sm font-semibold text-slate-900 tabular-nums">
                  {bstSearch.buildMs.toFixed(3)} ms
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Search (5)</dt>
                <dd className="mt-1 font-mono text-sm font-semibold text-blue-700 tabular-nums">
                  {bstSearch.searchUs.toFixed(2)} µs
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Total Time</dt>
                <dd className="mt-1 font-mono text-sm font-semibold text-slate-900 tabular-nums">
                  {bstSearch.totalMs.toFixed(1)} ms
                </dd>
              </div>
            </dl>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-2 pr-3 font-medium">Target Density</th>
                    <th className="py-2 pr-3 font-medium">Result</th>
                    <th className="py-2 pr-3 text-right font-medium">Matches</th>
                    <th className="py-2 text-right font-medium">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
                  {bstSearch.queries.map((q) => (
                    <tr key={q.target}>
                      <td className="py-2 pr-3 font-medium text-slate-900">{q.target.toLocaleString()}</td>
                      <td className={`py-2 pr-3 font-medium ${q.found ? 'text-emerald-700' : 'text-red-700'}`}>
                        {q.found ? 'FOUND' : 'NOT FOUND'}
                      </td>
                      <td className="py-2 pr-3 text-right text-slate-700">{q.matches}</td>
                      <td className="py-2 text-right text-slate-900">{q.timeUs.toFixed(3)} µs</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Live Search Runner */}
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Run Live Search on {rowCount.toLocaleString()} Records
            </h3>
            <p className="mt-0.5 text-sm text-slate-600">
              Executes <span className="font-mono">BinarySearch</span> and{' '}
              <span className="font-mono">BSTSearch</span> on the dataset for any target{' '}
              <span className="font-mono">{targetColumn}</span>.
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              runLiveSearch();
            }}
            className="flex flex-wrap items-center gap-2"
          >
            <label htmlFor="density-search-input" className="sr-only">
              Target Population Density (people/km²)
            </label>
            <input
              id="density-search-input"
              type="number"
              min={0}
              max={50000000}
              value={densityInput}
              onChange={(e) => setDensityInput(e.target.value)}
              placeholder="e.g. 5017"
              className="w-40 rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 tabular-nums"
            />
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800 disabled:opacity-60 whitespace-nowrap shrink-0"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
              <span>{loading ? 'Running Search...' : 'Run Live Search'}</span>
            </button>
          </form>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-600">
          <span>Quick values:</span>
          {SAMPLE_DENSITIES.map((val) => (
            <button
              key={val}
              type="button"
              onClick={() => runLiveSearch(val)}
              disabled={loading}
              className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-slate-700 hover:bg-slate-100 hover:text-slate-900 tabular-nums"
            >
              {val.toLocaleString()}
            </button>
          ))}
        </div>

        {error && (
          <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {liveResult && (
          <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div>
              <div className="mb-1.5 text-xs font-semibold text-slate-700">
                BinarySearch Output (Target: {liveResult.target.toLocaleString()} people/km²)
              </div>
              <pre className="overflow-x-auto rounded-lg border border-slate-200 bg-slate-950 p-4 font-mono text-xs leading-relaxed text-slate-100">
                {liveResult.binarySearchOutput}
              </pre>
            </div>
            <div>
              <div className="mb-1.5 text-xs font-semibold text-slate-700">
                BSTSearch Output (Target: {liveResult.target.toLocaleString()} people/km²)
              </div>
              <pre className="overflow-x-auto rounded-lg border border-slate-200 bg-slate-950 p-4 font-mono text-xs leading-relaxed text-slate-100">
                {liveResult.bstSearchOutput}
              </pre>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
