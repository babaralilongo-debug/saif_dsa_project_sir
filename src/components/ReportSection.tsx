import { Download, Printer } from 'lucide-react';
import type { BenchmarkSummary } from '../types';

interface ReportSectionProps {
  summary: BenchmarkSummary;
}

export function ReportSection({ summary }: ReportSectionProps) {
  const { dataset, sorting, searching } = summary;
  const fastest = sorting[0];
  const slowest = sorting[sorting.length - 1];
  const selectionSort = sorting.find((s) => s.id === '02_Selection_Sort');
  const insertionSort = sorting.find((s) => s.id === '03_Insertion_Sort');
  const speedup = Math.round(slowest.sortMs / fastest.sortMs);

  return (
    <section id="report" className="scroll-mt-20 space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            04. Required Project Report
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Complete submission report covering dataset profile, sorting comparison, searching timings, and technical observations.
          </p>
        </div>

        <div className="flex items-center gap-2 print:hidden">
          <a
            href="/api/download/root/Project_Report.md"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Download Markdown Report</span>
          </a>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>Print / Save PDF</span>
          </button>
        </div>
      </div>

      <article className="space-y-8 rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
        {/* Report Part 1: Dataset */}
        <div className="space-y-3">
          <h3 className="text-lg font-bold text-slate-900">1. Dataset Specification</h3>
          <div className="grid grid-cols-1 gap-x-8 gap-y-3 border-t border-slate-200 pt-4 text-sm sm:grid-cols-2">
            <div className="flex justify-between border-b border-slate-100 pb-2">
              <span className="text-slate-500">Dataset Name</span>
              <span className="font-medium text-slate-900">{dataset.name}</span>
            </div>
            <div className="flex justify-between border-b border-slate-100 pb-2">
              <span className="text-slate-500">Source</span>
              <span className="font-medium text-slate-900">{dataset.source} (CSV format)</span>
            </div>
            <div className="flex justify-between border-b border-slate-100 pb-2">
              <span className="text-slate-500">Number of Rows (Records)</span>
              <span className="font-mono font-semibold text-slate-900 tabular-nums">
                {dataset.rows.toLocaleString()} rows
              </span>
            </div>
            <div className="flex justify-between border-b border-slate-100 pb-2">
              <span className="text-slate-500">Number of Columns</span>
              <span className="font-mono font-semibold text-slate-900 tabular-nums">
                {dataset.columns} columns
              </span>
            </div>
            <div className="flex justify-between border-b border-slate-100 pb-2">
              <span className="text-slate-500">Target Numeric Column</span>
              <span className="font-mono font-semibold text-blue-700">{dataset.targetColumn}</span>
            </div>
            <div className="flex justify-between border-b border-slate-100 pb-2">
              <span className="text-slate-500">Value Range &amp; Mean</span>
              <span className="font-mono font-medium text-slate-900 tabular-nums">
                {dataset.minValue.toLocaleString()} – {dataset.maxValue.toLocaleString()} (Avg {dataset.meanValue.toLocaleString()})
              </span>
            </div>
          </div>
          <p className="text-xs leading-relaxed text-slate-600">
            Columns: <span className="font-mono">{dataset.columnNames.join(', ')}</span>
          </p>
        </div>

        {/* Report Part 2: Sorting Comparison Table */}
        <div className="space-y-3">
          <h3 className="text-lg font-bold text-slate-900">
            2. Sorting Algorithm Timing Comparison ({dataset.rows.toLocaleString()} Records)
          </h3>
          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="w-full border-collapse text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                  <th className="px-4 py-2.5 font-semibold">Algorithm</th>
                  <th className="px-4 py-2.5 font-semibold">Complexity</th>
                  <th className="px-4 py-2.5 text-right font-semibold">Read (ms)</th>
                  <th className="px-4 py-2.5 text-right font-semibold">Pure Sort (ms)</th>
                  <th className="px-4 py-2.5 text-right font-semibold">Write (ms)</th>
                  <th className="px-4 py-2.5 text-right font-semibold">Total Time (s)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 tabular-nums">
                {sorting.map((row) => (
                  <tr key={row.id}>
                    <td className="px-4 py-2.5 font-semibold text-slate-900">{row.name}</td>
                    <td className="px-4 py-2.5 font-mono text-xs text-slate-600">{row.avgComplexity}</td>
                    <td className="px-4 py-2.5 text-right font-mono text-slate-600">{row.readMs.toFixed(3)}</td>
                    <td className="px-4 py-2.5 text-right font-mono font-semibold text-slate-900">
                      {row.sortMs.toLocaleString('en-US', { minimumFractionDigits: 3, maximumFractionDigits: 3 })}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono text-slate-600">{row.writeMs.toFixed(3)}</td>
                    <td className="px-4 py-2.5 text-right font-mono font-semibold text-slate-900">
                      {(row.totalMs / 1000).toFixed(3)} s
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Report Part 3: Searching Comparison */}
        <div className="space-y-3">
          <h3 className="text-lg font-bold text-slate-900">
            3. Searching Timing Results (Binary Search vs. BST Search)
          </h3>
          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="w-full border-collapse text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                  <th className="px-4 py-2.5 font-semibold">Search Method</th>
                  <th className="px-4 py-2.5 font-semibold">Data Preparation</th>
                  <th className="px-4 py-2.5 text-right font-semibold">File Read (ms)</th>
                  <th className="px-4 py-2.5 text-right font-semibold">Build Time (ms)</th>
                  <th className="px-4 py-2.5 text-right font-semibold">Search Time (5 queries)</th>
                  <th className="px-4 py-2.5 text-right font-semibold">Total Time (ms)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 tabular-nums">
                <tr>
                  <td className="px-4 py-2.5 font-semibold text-slate-900">Binary Search</td>
                  <td className="px-4 py-2.5 text-slate-600">Pre-sorted CSV (Merge Sort)</td>
                  <td className="px-4 py-2.5 text-right font-mono text-slate-600">
                    {searching.binarySearch.readMs.toFixed(3)}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono text-slate-500">0.000</td>
                  <td className="px-4 py-2.5 text-right font-mono font-semibold text-blue-700">
                    {searching.binarySearch.searchUs.toFixed(2)} µs
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono font-semibold text-slate-900">
                    {searching.binarySearch.totalMs.toFixed(3)} ms
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-semibold text-slate-900">BST Search</td>
                  <td className="px-4 py-2.5 text-slate-600">
                    Built from unsorted CSV ({searching.bstSearch.uniqueNodes.toLocaleString()} nodes, height {searching.bstSearch.treeHeight})
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono text-slate-600">
                    {searching.bstSearch.readMs.toFixed(3)}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono text-slate-900">
                    {searching.bstSearch.buildMs.toFixed(3)}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono font-semibold text-blue-700">
                    {searching.bstSearch.searchUs.toFixed(2)} µs
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono font-semibold text-slate-900">
                    {searching.bstSearch.totalMs.toFixed(3)} ms
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Report Part 4: Observations */}
        <div className="space-y-4">
          <h3 className="text-lg font-bold text-slate-900">
            4. Key Observations: Fastest vs. Slowest &amp; Why
          </h3>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
              <h4 className="text-sm font-bold text-slate-900">
                Fastest Sort: {fastest.name} ({fastest.sortMs.toFixed(3)} ms)
              </h4>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                Quick Sort with median-of-three Hoare partitioning finished in{' '}
                <span className="font-mono font-semibold text-slate-900">{fastest.sortMs.toFixed(3)} ms</span>—roughly{' '}
                <span className="font-mono font-semibold text-slate-900">{speedup.toLocaleString()}× faster</span> than Bubble Sort.
                It scans contiguous memory sequentially with minimal auxiliary allocation, maximizing CPU cache hits across the {dataset.uniqueValues.toLocaleString()} distinct values.
              </p>
            </div>

            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
              <h4 className="text-sm font-bold text-slate-900">
                Slowest Sort: {slowest.name} ({(slowest.sortMs / 1000).toFixed(3)} s)
              </h4>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                Bubble Sort required{' '}
                <span className="font-mono font-semibold text-slate-900">{(slowest.sortMs / 1000).toFixed(3)} seconds</span>{' '}
                because its quadratic <span className="font-mono">O(n²)</span> loop performs billions of adjacent comparisons and swaps across both the integer key array and CSV row array.
              </p>
            </div>

            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
              <h4 className="text-sm font-bold text-slate-900">
                Why Selection Sort Beat Insertion &amp; Bubble Sort
              </h4>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                Although Selection Sort (<span className="font-mono">{selectionSort ? (selectionSort.sortMs / 1000).toFixed(2) : '2.53'} s</span>), Insertion Sort (<span className="font-mono">{insertionSort ? (insertionSort.sortMs / 1000).toFixed(2) : '2.66'} s</span>), and Bubble Sort (<span className="font-mono">{(slowest.sortMs / 1000).toFixed(2)} s</span>) are all <span className="font-mono">O(n²)</span> in comparisons, Selection Sort performs at most <span className="font-mono">n - 1</span> swaps (<span className="font-mono">{(dataset.rows - 1).toLocaleString()}</span>), avoiding billions of memory writes.
              </p>
            </div>

            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
              <h4 className="text-sm font-bold text-slate-900">
                Binary Search vs. BST Search Trade-Off
              </h4>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                In-memory lookups take only microseconds (<span className="font-mono">{searching.binarySearch.searchUs.toFixed(2)} µs</span> for Binary Search across range bounds vs. <span className="font-mono">{searching.bstSearch.searchUs.toFixed(2)} µs</span> for BST Search). Disk CSV reading (<span className="font-mono">~{Math.round(searching.binarySearch.readMs)}–{Math.round(searching.bstSearch.readMs)} ms</span>) dominates total runtime. BST builds directly from unsorted data in <span className="font-mono">{searching.bstSearch.buildMs.toFixed(2)} ms</span>, whereas Binary Search depends on a pre-sorted file.
              </p>
            </div>
          </div>
        </div>
      </article>
    </section>
  );
}
