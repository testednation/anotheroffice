import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, X } from 'lucide-react';
import { OfficeSuite } from '../data/officeSuites';
import { generateMarkdownExport, LiveRepoStats } from '../utils/github';

interface ExportModalProps {
  open: boolean;
  onClose: () => void;
  filteredSuites: OfficeSuite[];
  shortlistedSuites: OfficeSuite[];
  allSuites: OfficeSuite[];
  liveStats: Record<string, LiveRepoStats>;
}

type ExportScope = 'filtered' | 'shortlist' | 'all';
type ExportFormat = 'markdown' | 'json';

export const ExportModal: React.FC<ExportModalProps> = ({
  open,
  onClose,
  filteredSuites,
  shortlistedSuites,
  allSuites,
  liveStats,
}) => {
  const [scope, setScope] = useState<ExportScope>('filtered');
  const [format, setFormat] = useState<ExportFormat>('markdown');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    setCopied(false);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const targetSuites = useMemo(() => {
    if (scope === 'shortlist') return shortlistedSuites;
    if (scope === 'all') return allSuites;
    return filteredSuites;
  }, [scope, shortlistedSuites, allSuites, filteredSuites]);

  const outputText = useMemo(() => {
    if (format === 'json') {
      return JSON.stringify(
        targetSuites.map((s) => ({
          name: s.name,
          repo: s.repo,
          githubUrl: s.githubUrl,
          releasesUrl: s.releasesUrl,
          category: s.category,
          license: s.license,
          licenseClass: s.licenseClass,
          primaryLanguage: s.primaryLanguage,
          platforms: s.platforms,
          modules: s.modules,
          ooxmlFidelity: s.ooxmlFidelity,
          footprint: s.footprint,
          liveStars: liveStats[s.repo]?.stars ?? null,
        })),
        null,
        2
      );
    }

    const title =
      scope === 'shortlist'
        ? 'Shortlisted Free & Open-Source Office Suites'
        : 'Free & Open-Source Office Suites on GitHub';
    return generateMarkdownExport(targetSuites, liveStats, title);
  }, [format, scope, targetSuites, liveStats]);

  if (!open) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(outputText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback selection handled via textarea
    }
  };

  const handleDownload = () => {
    const ext = format === 'json' ? 'json' : 'md';
    const mime = format === 'json' ? 'application/json' : 'text/markdown';
    const blob = new Blob([outputText], { type: `${mime};charset=utf-8` });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `github-office-suites-${scope}.${ext}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="export-modal-title"
    >
      <div
        className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full sm:max-w-2xl bg-white dark:bg-slate-950 border-t sm:border border-slate-200 dark:border-slate-800 rounded-t-2xl sm:rounded-lg overflow-hidden flex flex-col max-h-[90dvh] sm:max-h-[85vh] pb-safe">
        <div className="sm:hidden flex justify-center pt-2.5 pb-1 shrink-0" aria-hidden="true">
          <div className="w-10 h-1.5 rounded-full bg-slate-300 dark:bg-slate-700" />
        </div>
        <div className="px-5 py-3.5 sm:py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
          <div>
            <h2
              id="export-modal-title"
              className="font-display text-lg font-bold text-slate-950 dark:text-white"
            >
              Export Office Suite List
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Ready to paste into a GitHub README or save locally.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close export modal"
            className="p-1.5 text-slate-500 hover:text-slate-900 dark:hover:text-white rounded cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Controls */}
        <div className="px-5 py-3.5 bg-slate-50 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-800 rounded-md">
            {(
              [
                { id: 'filtered', label: `Current View (${filteredSuites.length})` },
                { id: 'shortlist', label: `Shortlist (${shortlistedSuites.length})` },
                { id: 'all', label: `All (${allSuites.length})` },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setScope(opt.id)}
                className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                  scope === opt.id
                    ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-800 rounded-md">
            {(
              [
                { id: 'markdown', label: 'Markdown' },
                { id: 'json', label: 'JSON' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setFormat(opt.id)}
                className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  format === opt.id
                    ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Preview */}
        <div className="p-5 flex-1 overflow-hidden flex flex-col">
          <textarea
            readOnly
            aria-label="Exported content preview"
            value={outputText}
            className="w-full h-72 flex-1 font-mono text-xs bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-800 rounded-md p-3.5 resize-none focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>

        <div className="px-5 py-3.5 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                Copied
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                Copy to Clipboard
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            Download .{format === 'json' ? 'json' : 'md'}
          </button>
        </div>
      </div>
    </div>
  );
};
