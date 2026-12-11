import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { SortingBenchmark } from '../types';

interface SortingSectionProps {
  sorting: SortingBenchmark[];
  rowCount: number;
  targetColumn: string;
  onInspectFolder: (folderId: string) => void;
}

export function SortingSection({ sorting, rowCount, targetColumn, onInspectFolder }: SortingSectionProps) {
  const [metric, setMetric] = useState<'sortMs' | 'totalMs'>('sortMs');
  const [scale, setScale] = useState<'log' | 'linear'>('log');

  const orderedByFolder = [...sorting].sort((a, b) => a.id.localeCompare(b.id));
  const maxVal = Math.max(...sorting.map((item) => item[metric]));

  function getBarWidthPct(value: number): number {
    if (scale === 'linear') {
      return Math.max(1.5, (value / maxVal) * 100);
    }
    const minLog = Math.log10(8);
    const maxLog = Math.log10(maxVal * 1.15);
    const currentLog = Math.log10(Math.max(value, 8));
    return Math.max(4, ((currentLog - minLog) / (maxLog - minLog)) * 100);
  }

  return (
    <section id="sorting" className="scroll-mt-20 space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            01. Sorting Algorithms Benchmark
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            All six algorithms sorted {rowCount.toLocaleString()} records ascending on{' '}
            <span className="font-mono text-slate-800">{targetColumn}</span>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setMetric('sortMs')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                metric === 'sortMs'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Pure Sort Time
            </button>
            <button
              type="button"
              onClick={() => setMetric('totalMs')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                metric === 'totalMs'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Total Time (Read + Sort + Write)
            </button>
          </div>

          <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setScale('log')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                scale === 'log'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Log Scale
            </button>
            <button
              type="button"
              onClick={() => setScale('linear')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                scale === 'linear'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Linear Scale
            </button>
          </div>
        </div>
      </div>

      {/* Bar chart comparison */}
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="mb-4 flex items-center justify-between text-xs text-slate-500">
          <span>
            Ranked fastest to slowest ({metric === 'sortMs' ? 'in-memory sort phase' : 'full CSV read + sort + write'})
          </span>
          <span className="font-mono">
            {scale === 'log' ? 'Log10 horizontal axis' : 'Linear horizontal axis'}
          </span>
        </div>

        <div className="space-y-4">
          {sorting.map((algo) => {
            const val = algo[metric];
            const isFast = algo.avgComplexity === 'O(n log n)';
            const widthPct = getBarWidthPct(val);

            return (
              <div key={algo.id} className="grid grid-cols-1 items-center gap-2 sm:grid-cols-12 sm:gap-4">
                <div className="sm:col-span-3">
                  <div className="flex items-baseline justify-between sm:block">
                    <span className="text-sm font-semibold text-slate-900">{algo.name}</span>
                    <span className="ml-2 font-mono text-xs text-slate-500 sm:ml-0 sm:block">
                      {algo.avgComplexity} · {algo.variant}
                    </span>
                  </div>
                </div>

                <div className="sm:col-span-7">
                  <div className="h-7 w-full overflow-hidden rounded-md bg-slate-100">
                    <div
                      className={`h-full rounded-md transition-all duration-300 ${
                        isFast ? 'bg-blue-700' : 'bg-amber-600'
                      }`}
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                </div>

                <div className="text-right font-mono text-sm font-semibold text-slate-900 tabular-nums sm:col-span-2">
                  {val >= 1000
                    ? `${(val / 1000).toFixed(3)} s`
                    : `${val.toFixed(3)} ms`}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Detailed timing table */}
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full min-w-[820px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
              <th className="px-4 py-3">Folder</th>
              <th className="px-4 py-3">Algorithm</th>
              <th className="px-4 py-3">Avg / Worst</th>
              <th className="px-4 py-3">Space</th>
              <th className="px-4 py-3 text-right">Read (ms)</th>
              <th className="px-4 py-3 text-right">Pure Sort (ms)</th>
              <th className="px-4 py-3 text-right">Write (ms)</th>
              <th className="px-4 py-3 text-right">Total (s)</th>
              <th className="px-4 py-3 text-right">Deliverables</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {orderedByFolder.map((algo) => {
              const isFastest = algo.rank === 1;
              const isSlowest = algo.rank === 6;

              return (
                <tr key={algo.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="px-4 py-3 font-mono text-xs text-slate-600">{algo.id}</td>
                  <td className="px-4 py-3 font-semibold text-slate-900">
                    {algo.name}
                    {isFastest && (
                      <span className="ml-2 text-xs font-medium text-emerald-700">· Fastest</span>
                    )}
                    {isSlowest && (
                      <span className="ml-2 text-xs font-medium text-red-700">· Slowest</span>
                    )}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-600">
                    {algo.avgComplexity} / {algo.worstComplexity}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-600">{algo.spaceComplexity}</td>
                  <td className="px-4 py-3 text-right font-mono text-xs text-slate-600 tabular-nums">
                    {algo.readMs.toFixed(3)}
                  </td>
                  <td className="px-4 py-3 text-right font-mono font-semibold text-slate-900 tabular-nums">
                    {algo.sortMs.toLocaleString('en-US', {
                      minimumFractionDigits: 3,
                      maximumFractionDigits: 3,
                    })}
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-xs text-slate-600 tabular-nums">
                    {algo.writeMs.toFixed(3)}
                  </td>
                  <td className="px-4 py-3 text-right font-mono font-medium text-slate-900 tabular-nums">
                    {(algo.totalMs / 1000).toFixed(3)} s
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => onInspectFolder(algo.id)}
                      className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 whitespace-nowrap shrink-0"
                    >
                      <span>Open Folder</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
