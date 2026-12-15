import React from 'react';
import { Download } from 'lucide-react';

export type ActiveTab = 'directory' | 'compare' | 'shortlist' | 'licenses';

interface TopBarProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  compareCount: number;
  shortlistCount: number;
  onOpenExport: () => void;
  onOpenFeedback: () => void;
  simpleMode?: boolean;
}

export const TopBar: React.FC<TopBarProps> = ({
  activeTab,
  onSelectTab,
  compareCount,
  shortlistCount,
  onOpenExport,
  onOpenFeedback,
  simpleMode = false,
}) => {
  const navItems: { id: ActiveTab; label: string }[] = [
    { id: 'directory', label: simpleMode ? 'Free Apps' : 'Directory' },
    { id: 'compare', label: compareCount > 0 ? `Compare (${compareCount})` : 'Compare' },
    {
      id: 'shortlist',
      label: simpleMode
        ? shortlistCount > 0
          ? `Saved (${shortlistCount})`
          : 'Saved'
        : shortlistCount > 0
          ? `Shortlist (${shortlistCount})`
          : 'Shortlist',
    },
    { id: 'licenses', label: simpleMode ? 'Safety & Info' : 'License Guide' },
  ];

  return (
    <header className="sticky top-0 z-30 h-12 md:h-14 bg-white/95 dark:bg-slate-950/95 backdrop-blur-sm border-b border-slate-200 dark:border-slate-800">
      <div className="max-w-[1440px] mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4 md:gap-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => onSelectTab('directory')}
          className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-slate-50 whitespace-nowrap shrink-0 cursor-pointer min-h-[44px] inline-flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
        >
          OfficeIndex
        </button>

        {/* Zone 2: 5 concise single-line text navigation links (desktop/tablet; mobile uses bottom tab bar) */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7"
        >
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`relative py-4 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-sm tabular-nums ${
                  isActive
                    ? 'text-slate-950 dark:text-white'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-0.5 bg-blue-600 dark:bg-blue-500"
                  />
                )}
              </button>
            );
          })}
          <button
            type="button"
            onClick={onOpenFeedback}
            className="relative py-4 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-sm"
          >
            Feedback
          </button>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenExport}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[36px] md:min-h-0 text-xs sm:text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-950"
          >
            <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">
              {simpleMode ? 'Save List' : 'Export Markdown'}
            </span>
            <span className="sm:hidden">{simpleMode ? 'Save' : 'Export'}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
