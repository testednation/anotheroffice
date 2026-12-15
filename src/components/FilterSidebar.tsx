import React from 'react';
import { Moon, RotateCcw, Sun, X } from 'lucide-react';
import {
  ALL_CATEGORIES,
  ALL_MODULES,
  ALL_PLATFORMS,
  AppModule,
  OfficeSuite,
  Platform,
  SuiteCategory,
} from '../data/officeSuites';

export interface DirectoryFilters {
  category: SuiteCategory | 'All';
  modules: AppModule[];
  platform: Platform | 'All';
  osiOnly: boolean;
  offlineOnly: boolean;
}

interface FilterSidebarProps {
  allSuites: OfficeSuite[];
  filters: DirectoryFilters;
  onChange: (next: DirectoryFilters) => void;
  onReset: () => void;
  hasActiveFilters: boolean;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const FilterSidebar: React.FC<FilterSidebarProps> = ({
  allSuites,
  filters,
  onChange,
  onReset,
  hasActiveFilters,
  darkMode,
  onToggleDarkMode,
  mobileOpen,
  onCloseMobile,
}) => {
  const categoryCounts = React.useMemo(() => {
    const map: Record<string, number> = { All: allSuites.length };
    for (const c of ALL_CATEGORIES) {
      map[c] = allSuites.filter((s) => s.category === c).length;
    }
    return map;
  }, [allSuites]);

  const toggleModule = (mod: AppModule) => {
    const exists = filters.modules.includes(mod);
    const nextModules = exists
      ? filters.modules.filter((m) => m !== mod)
      : [...filters.modules, mod];
    onChange({ ...filters, modules: nextModules });
  };

  const sidebarBody = (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-200 dark:border-slate-800">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
          Filter Directory
        </h2>
        <div className="flex items-center gap-2">
          {hasActiveFilters && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" aria-hidden="true" />
              Reset
            </button>
          )}
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close filters"
            className="lg:hidden p-1.5 text-slate-500 hover:text-slate-900 dark:hover:text-white rounded cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="space-y-6 overflow-y-auto flex-1 pr-1">
        {/* Category */}
        <section>
          <h3 className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
            Category
          </h3>
          <div className="space-y-0.5">
            {(['All', ...ALL_CATEGORIES] as const).map((cat) => {
              const active = filters.category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => onChange({ ...filters, category: cat })}
                  className={`w-full flex items-center justify-between px-2.5 py-2 text-sm rounded-md transition-colors cursor-pointer text-left ${
                    active
                      ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-950 font-medium'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900'
                  }`}
                >
                  <span className="truncate">{cat === 'All' ? 'All Suites' : cat}</span>
                  <span
                    className={`font-mono text-xs tabular-nums ml-2 shrink-0 ${
                      active ? 'text-slate-300 dark:text-slate-600' : 'text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    {categoryCounts[cat]}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Required Modules */}
        <section className="pt-4 border-t border-slate-200 dark:border-slate-800">
          <div className="flex items-baseline justify-between mb-2.5">
            <h3 className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Included Apps
            </h3>
            {filters.modules.length > 0 && (
              <span className="font-mono text-xs text-slate-500 tabular-nums">
                {filters.modules.length} active
              </span>
            )}
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {ALL_MODULES.map((mod) => {
              const active = filters.modules.includes(mod);
              return (
                <button
                  key={mod}
                  type="button"
                  onClick={() => toggleModule(mod)}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded-md border text-left transition-colors whitespace-nowrap truncate cursor-pointer ${
                    active
                      ? 'bg-blue-600 text-white border-blue-600 dark:bg-blue-600 dark:border-blue-500'
                      : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  {mod}
                </button>
              );
            })}
          </div>
        </section>

        {/* Platform */}
        <section className="pt-4 border-t border-slate-200 dark:border-slate-800">
          <label
            htmlFor="platform-select"
            className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-2"
          >
            Platform
          </label>
          <select
            id="platform-select"
            value={filters.platform}
            onChange={(e) =>
              onChange({ ...filters, platform: e.target.value as Platform | 'All' })
            }
            className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-800 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600"
          >
            <option value="All">Any platform</option>
            {ALL_PLATFORMS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </section>

        {/* License & Offline Requirements */}
        <section className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
          <h3 className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Requirements
          </h3>
          <label className="flex items-start gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={filters.osiOnly}
              onChange={(e) => onChange({ ...filters, osiOnly: e.target.checked })}
              className="mt-0.5 w-4 h-4 rounded border-slate-300 dark:border-slate-700 text-blue-600 focus:ring-blue-600"
            />
            <span className="text-sm text-slate-700 dark:text-slate-300 leading-snug">
              Strict OSI Open Source only
              <span className="block text-xs text-slate-500 dark:text-slate-400">
                Excludes source-available licenses like PolyForm Strict
              </span>
            </span>
          </label>

          <label className="flex items-start gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={filters.offlineOnly}
              onChange={(e) => onChange({ ...filters, offlineOnly: e.target.checked })}
              className="mt-0.5 w-4 h-4 rounded border-slate-300 dark:border-slate-700 text-blue-600 focus:ring-blue-600"
            />
            <span className="text-sm text-slate-700 dark:text-slate-300 leading-snug">
              Offline-capable locally
              <span className="block text-xs text-slate-500 dark:text-slate-400">
                Works without hosting a remote server
              </span>
            </span>
          </label>
        </section>
      </div>

      {/* Footer Theme Switch */}
      <div className="pt-4 mt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <span className="text-xs text-slate-500 dark:text-slate-400">Appearance</span>
        <button
          type="button"
          onClick={onToggleDarkMode}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {darkMode ? (
            <>
              <Sun className="w-3.5 h-3.5" aria-hidden="true" />
              Light Mode
            </>
          ) : (
            <>
              <Moon className="w-3.5 h-3.5" aria-hidden="true" />
              Dark Mode
            </>
          )}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent left rail */}
      <aside className="hidden lg:block w-[264px] shrink-0 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-5 sticky top-14 h-[calc(100vh-3.5rem)]">
        {sidebarBody}
      </aside>

      {/* Mobile bottom sheet */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex items-end">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative w-full max-h-[88dvh] bg-white dark:bg-slate-950 rounded-t-2xl p-5 pb-safe border-t border-slate-200 dark:border-slate-800 shadow-xl z-10 flex flex-col">
            <div className="flex justify-center pb-3 shrink-0" aria-hidden="true">
              <div className="w-10 h-1.5 rounded-full bg-slate-300 dark:bg-slate-700" />
            </div>
            <div className="flex-1 min-h-0 flex flex-col overflow-hidden">{sidebarBody}</div>
            <button
              type="button"
              onClick={onCloseMobile}
              className="mt-3 w-full h-11 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition-colors cursor-pointer shrink-0"
            >
              Show Results
            </button>
          </aside>
        </div>
      )}
    </>
  );
};
