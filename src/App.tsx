import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import type { BenchmarkSummary, FolderInventoryItem } from './types';
import { SortingSection } from './components/SortingSection';
import { SearchingSection } from './components/SearchingSection';
import { FolderExplorer } from './components/FolderExplorer';
import { ReportSection } from './components/ReportSection';

export default function App() {
  const [summary, setSummary] = useState<BenchmarkSummary | null>(null);
  const [folders, setFolders] = useState<FolderInventoryItem[]>([]);
  const [selectedFolderId, setSelectedFolderId] = useState<string>('01_Bubble_Sort');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/summary')
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load project summary.');
        return res.json();
      })
      .then((data: { summary: BenchmarkSummary; folders: FolderInventoryItem[] }) => {
        setSummary(data.summary);
        setFolders(data.folders);
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'Unable to load benchmark data.');
      });
  }, []);

  function handleInspectFolder(folderId: string) {
    setSelectedFolderId(folderId);
    const el = document.getElementById('folders');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Bar: strict 3-zone contract */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-xs print:hidden">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-6 py-3.5">
          <a
            href="#overview"
            className="text-base font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            Location DSA Benchmark
          </a>

          <nav className="hidden items-center gap-6 text-sm font-medium text-slate-600 md:flex">
            <a href="#overview" className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0">
              Overview
            </a>
            <a href="#sorting" className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0">
              Sorting
            </a>
            <a href="#searching" className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0">
              Searching
            </a>
            <a href="#folders" className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0">
              Folders
            </a>
            <a href="#report" className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0">
              Report
            </a>
          </nav>

          <div className="shrink-0">
            <a
              href="/api/download-zip"
              className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download Project ZIP</span>
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-14 px-6 py-10">
        {error ? (
          <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-800">
            {error}
          </div>
        ) : !summary ? (
          <div className="space-y-6">
            <div className="h-10 w-2/3 animate-pulse rounded bg-slate-200" />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-28 animate-pulse rounded-xl border border-slate-200 bg-white" />
              ))}
            </div>
          </div>
        ) : (
          <>
            {/* Overview Hero + 4-Column Metric Strip */}
            <section id="overview" className="scroll-mt-20 space-y-6">
              <div className="max-w-3xl space-y-2">
                <p className="text-xs font-medium text-slate-500">
                  <span>{summary.dataset.fileName}</span>
                  <span aria-hidden="true"> · </span>
                  <span>{summary.dataset.rows.toLocaleString()} records</span>
                  <span aria-hidden="true"> · </span>
                  <span>Column: {summary.dataset.targetColumn}</span>
                  <span aria-hidden="true"> · </span>
                  <span>{summary.dataset.runtime}</span>
                </p>
                <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl text-balance">
                  Sorting &amp; Searching Performance on {summary.dataset.rows.toLocaleString()} Location Intelligence Records
                </h1>
                <p className="text-base leading-relaxed text-slate-600">
                  Six sorting algorithms, Binary Search, and Binary Search Tree (BST) search implemented in Java and benchmarked on the{' '}
                  <span className="font-mono text-slate-900">{summary.dataset.targetColumn}</span> column. Every folder below contains its runnable Java code, sorted CSV output, and recorded execution timing.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-xl border border-slate-200 bg-white p-5">
                  <div className="text-xs font-medium text-slate-500">Dataset Records</div>
                  <div className="mt-2 font-mono text-2xl font-bold text-slate-900 tabular-nums">
                    {summary.dataset.rows.toLocaleString()}
                  </div>
                  <div className="mt-1 text-xs text-slate-600 tabular-nums">
                    {summary.dataset.columns} columns · {summary.dataset.minValue.toLocaleString()}–
                    {summary.dataset.maxValue.toLocaleString()} people/km²
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5">
                  <div className="text-xs font-medium text-slate-500">Fastest Sort (Quick Sort)</div>
                  <div className="mt-2 font-mono text-2xl font-bold text-blue-700 tabular-nums">
                    {summary.sorting[0].sortMs.toFixed(3)} ms
                  </div>
                  <div className="mt-1 text-xs text-slate-600 tabular-nums">
                    Total incl. CSV I/O: {(summary.sorting[0].totalMs / 1000).toFixed(3)} s
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5">
                  <div className="text-xs font-medium text-slate-500">Slowest Sort (Bubble Sort)</div>
                  <div className="mt-2 font-mono text-2xl font-bold text-amber-700 tabular-nums">
                    {(summary.sorting[summary.sorting.length - 1].sortMs / 1000).toFixed(3)} s
                  </div>
                  <div className="mt-1 text-xs text-slate-600 tabular-nums">
                    {Math.round(
                      summary.sorting[summary.sorting.length - 1].sortMs / summary.sorting[0].sortMs
                    ).toLocaleString()}× slower than Quick Sort
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5">
                  <div className="text-xs font-medium text-slate-500">Search Time (5 Queries)</div>
                  <div className="mt-2 font-mono text-2xl font-bold text-slate-900 tabular-nums">
                    {summary.searching.bstSearch.searchUs.toFixed(2)} µs
                  </div>
                  <div className="mt-1 text-xs text-slate-600 tabular-nums">
                    BST Search · {summary.searching.binarySearch.searchUs.toFixed(2)} µs Binary Search
                  </div>
                </div>
              </div>
            </section>

            <SortingSection
              sorting={summary.sorting}
              rowCount={summary.dataset.rows}
              targetColumn={summary.dataset.targetColumn}
              onInspectFolder={handleInspectFolder}
            />

            <SearchingSection
              binarySearch={summary.searching.binarySearch}
              bstSearch={summary.searching.bstSearch}
              rowCount={summary.dataset.rows}
              targetColumn={summary.dataset.targetColumn}
              onInspectFolder={handleInspectFolder}
            />

            <FolderExplorer
              folders={folders}
              selectedFolderId={selectedFolderId}
              targetColumn={summary.dataset.targetColumn}
              rowCount={summary.dataset.rows}
              onSelectFolder={setSelectedFolderId}
            />

            <ReportSection summary={summary} />
          </>
        )}
      </main>

      <footer className="mt-12 border-t border-slate-200 bg-white py-6 print:hidden">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-3 px-6 text-xs text-slate-500 sm:flex-row sm:items-center">
          <span>
            Data Structures Project · Sorting &amp; Searching on{' '}
            {summary ? summary.dataset.rows.toLocaleString() : '65,450'} Records (
            {summary ? summary.dataset.targetColumn : 'Population Density (people/km²)'})
          </span>
          <a href="/api/download-zip" className="font-medium text-blue-700 hover:underline">
            Download Complete Deliverable Archive (dsa_project.zip)
          </a>
        </div>
      </footer>
    </div>
  );
}
