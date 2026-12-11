import { useEffect, useState } from 'react';
import { Check, Copy, Download, Folder, FileCode2, FileText, Table2 } from 'lucide-react';
import type { FolderDetail, FolderInventoryItem } from '../types';

interface FolderExplorerProps {
  folders: FolderInventoryItem[];
  selectedFolderId: string;
  targetColumn: string;
  rowCount: number;
  onSelectFolder: (folderId: string) => void;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function FolderExplorer({
  folders,
  selectedFolderId,
  targetColumn,
  rowCount,
  onSelectFolder,
}: FolderExplorerProps) {
  const [detail, setDetail] = useState<FolderDetail | null>(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'java' | 'log' | 'csv'>('java');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetch(`/api/folder/${encodeURIComponent(selectedFolderId)}`)
      .then((res) => res.json())
      .then((data: FolderDetail) => {
        if (cancelled) return;
        setDetail(data);
        if (data.javaCode) {
          setActiveTab('java');
        } else if (data.logContent) {
          setActiveTab('log');
        } else if (data.csvPreview) {
          setActiveTab('csv');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedFolderId]);

  async function copyJavaCode() {
    if (!detail?.javaCode) return;
    await navigator.clipboard.writeText(detail.javaCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <section id="folders" className="scroll-mt-20 space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">
          03. Project Folders &amp; Deliverables
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Each algorithm folder contains its Java source file, sorted CSV output on <span className="font-mono text-slate-800">{targetColumn}</span>, and recorded timing log.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Folder sidebar list */}
        <aside className="rounded-xl border border-slate-200 bg-white p-3 lg:col-span-4">
          <div className="px-2 py-1.5 text-xs font-semibold text-slate-500">
            dsa_project/ ({folders.length} folders)
          </div>
          <nav className="mt-1 space-y-1">
            {folders.map((folder) => {
              const active = folder.folderId === selectedFolderId;
              return (
                <button
                  key={folder.folderId}
                  type="button"
                  onClick={() => onSelectFolder(folder.folderId)}
                  className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm transition-colors ${
                    active
                      ? 'bg-blue-50 font-semibold text-blue-800'
                      : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <span className="flex items-center gap-2.5 truncate">
                    <Folder className={`h-4 w-4 shrink-0 ${active ? 'text-blue-700' : 'text-slate-400'}`} />
                    <span className="truncate font-mono text-xs sm:text-sm">{folder.folderId}</span>
                  </span>
                  <span className="ml-2 shrink-0 font-mono text-xs text-slate-500 tabular-nums">
                    {folder.files.length} files
                  </span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Folder content panel */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-8">
          {loading || !detail ? (
            <div className="space-y-3 py-8">
              <div className="h-5 w-48 animate-pulse rounded bg-slate-200" />
              <div className="h-4 w-full animate-pulse rounded bg-slate-100" />
              <div className="h-64 w-full animate-pulse rounded bg-slate-100" />
            </div>
          ) : (
            <div className="space-y-5">
              {/* Folder header & downloadable files */}
              <div className="flex flex-col gap-3 border-b border-slate-200 pb-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 className="font-mono text-lg font-bold text-slate-900">
                    dsa_project/{detail.folderId}/
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {detail.files.map((f) => `${f.name} (${formatBytes(f.sizeBytes)})`).join(' · ')}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {detail.files.map((file) => (
                    <a
                      key={file.name}
                      href={`/api/download/${encodeURIComponent(detail.folderId)}/${encodeURIComponent(file.name)}`}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900 whitespace-nowrap shrink-0"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>{file.name}</span>
                    </a>
                  ))}
                </div>
              </div>

              {/* View switcher tabs */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-100 p-1">
                  {detail.javaCode && (
                    <button
                      type="button"
                      onClick={() => setActiveTab('java')}
                      className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        activeTab === 'java'
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <FileCode2 className="h-3.5 w-3.5" />
                      <span>Java Source ({detail.javaFileName})</span>
                    </button>
                  )}
                  {detail.logContent && (
                    <button
                      type="button"
                      onClick={() => setActiveTab('log')}
                      className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        activeTab === 'log'
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <FileText className="h-3.5 w-3.5" />
                      <span>Timing Log ({detail.logFileName})</span>
                    </button>
                  )}
                  {detail.csvPreview && (
                    <button
                      type="button"
                      onClick={() => setActiveTab('csv')}
                      className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        activeTab === 'csv'
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <Table2 className="h-3.5 w-3.5" />
                      <span>CSV Preview ({detail.csvFileName})</span>
                    </button>
                  )}
                </div>

                {activeTab === 'java' && detail.javaCode && (
                  <button
                    type="button"
                    onClick={copyJavaCode}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
                  >
                    {copied ? <Check className="h-3.5 w-3.5 text-emerald-700" /> : <Copy className="h-3.5 w-3.5" />}
                    <span>{copied ? 'Copied' : 'Copy Code'}</span>
                  </button>
                )}
              </div>

              {/* Tab Content */}
              {activeTab === 'java' && detail.javaCode && (
                <pre className="max-h-[460px] overflow-auto rounded-lg border border-slate-200 bg-slate-950 p-4 font-mono text-xs leading-relaxed text-slate-100">
                  {detail.javaCode}
                </pre>
              )}

              {activeTab === 'log' && detail.logContent && (
                <pre className="overflow-x-auto rounded-lg border border-slate-200 bg-slate-950 p-4 font-mono text-xs leading-relaxed text-emerald-300">
                  {detail.logContent}
                </pre>
              )}

              {activeTab === 'csv' && detail.csvPreview && (() => {
                const targetColIdx = detail.csvPreview.header.findIndex(
                  (col) => col.trim().toLowerCase() === targetColumn.toLowerCase()
                );
                const omittedCount = Math.max(
                  0,
                  rowCount - detail.csvPreview.headRows.length - detail.csvPreview.tailRows.length
                );
                return (
                <div className="space-y-3">
                  <p className="text-xs text-slate-600">
                    Showing first 10 data rows and final 5 data rows of{' '}
                    <span className="font-mono text-slate-900">{detail.csvFileName}</span> (
                    {formatBytes(detail.csvPreview.totalSizeBytes)}). Column{' '}
                    <span className="font-mono font-semibold text-blue-700">{targetColumn}</span> is highlighted.
                  </p>
                  <div className="overflow-x-auto rounded-lg border border-slate-200">
                    <table className="w-full border-collapse text-left font-mono text-xs tabular-nums">
                      <thead>
                        <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                          {detail.csvPreview.header.map((col, idx) => (
                            <th
                              key={col}
                              className={`px-3 py-2 font-semibold whitespace-nowrap ${
                                idx === targetColIdx ? 'bg-blue-50 text-blue-800' : ''
                              }`}
                            >
                              {col}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {detail.csvPreview.headRows.map((row, rIdx) => (
                          <tr key={`head-${rIdx}`} className="hover:bg-slate-50">
                            {row.map((cell, cIdx) => (
                              <td
                                key={cIdx}
                                className={`px-3 py-1.5 whitespace-nowrap ${
                                  cIdx === targetColIdx
                                    ? 'bg-blue-50/60 font-semibold text-blue-800'
                                    : 'text-slate-700'
                                }`}
                              >
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                        {detail.csvPreview.tailRows.length > 0 && (
                          <tr className="bg-slate-50 text-slate-500">
                            <td colSpan={detail.csvPreview.header.length} className="px-3 py-1.5 text-center">
                              ··· {omittedCount.toLocaleString()} intermediate rows omitted in preview (download CSV for full dataset) ···
                            </td>
                          </tr>
                        )}
                        {detail.csvPreview.tailRows.map((row, rIdx) => (
                          <tr key={`tail-${rIdx}`} className="hover:bg-slate-50">
                            {row.map((cell, cIdx) => (
                              <td
                                key={cIdx}
                                className={`px-3 py-1.5 whitespace-nowrap ${
                                  cIdx === targetColIdx
                                    ? 'bg-blue-50/60 font-semibold text-blue-800'
                                    : 'text-slate-700'
                                }`}
                              >
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
                );
              })()}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
