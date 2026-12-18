import React from 'react';
import { AlertTriangle, ExternalLink, Plus, X } from 'lucide-react';
import { OfficeSuite } from '../data/officeSuites';
import { formatStarCount, LiveRepoStats } from '../utils/github';

interface CompareViewProps {
  allSuites: OfficeSuite[];
  compareIds: string[];
  onSetCompareIds: (ids: string[]) => void;
  onInspect: (suite: OfficeSuite) => void;
  liveStats: Record<string, LiveRepoStats>;
}

const PRESETS: { label: string; ids: string[] }[] = [
  {
    label: 'LibreOffice vs ONLYOFFICE vs ApexDesk',
    ids: ['libreoffice', 'onlyoffice', 'apexdesk'],
  },
  {
    label: 'New Wave Native: ApexDesk vs ElyOffice vs GenOffice',
    ids: ['apexdesk', 'elyoffice', 'genoffice'],
  },
  {
    label: 'Online Office: Google Docs vs Microsoft 365 Web vs Proton Docs',
    ids: ['google-docs-suite', 'microsoft-365-web', 'proton-docs'],
  },
  {
    label: 'Self-Hosted Web: Collabora vs CryptPad vs ZetaOffice',
    ids: ['collabora-online', 'cryptpad', 'zetaoffice'],
  },
];

export const CompareView: React.FC<CompareViewProps> = ({
  allSuites,
  compareIds,
  onSetCompareIds,
  onInspect,
  liveStats,
}) => {
  const selectedSuites = compareIds
    .map((id) => allSuites.find((s) => s.id === id))
    .filter((s): s is OfficeSuite => Boolean(s));

  const availableToAdd = allSuites.filter((s) => !compareIds.includes(s.id));

  const handleRemove = (id: string) => {
    onSetCompareIds(compareIds.filter((item) => item !== id));
  };

  const handleAdd = (id: string) => {
    if (!id || compareIds.includes(id) || compareIds.length >= 3) return;
    onSetCompareIds([...compareIds, id]);
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-950 dark:text-white text-balance">
            Side-by-Side Comparison
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-2xl">
            Compare up to three GitHub office suites across licensing, included apps, Microsoft OOXML
            fidelity, tech stack, and disk footprint.
          </p>
        </div>
        {compareIds.length < 3 && (
          <div className="flex items-center gap-2 shrink-0">
            <label htmlFor="add-compare-select" className="sr-only">
              Add a suite to compare
            </label>
            <select
              id="add-compare-select"
              value=""
              onChange={(e) => handleAdd(e.target.value)}
              className="px-3 py-2 text-sm bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              <option value="">Add suite to compare…</option>
              {availableToAdd.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.category})
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Quick Preset Comparisons */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400 mr-1">
          Quick presets:
        </span>
        {PRESETS.map((preset) => (
          <button
            key={preset.label}
            type="button"
            onClick={() => onSetCompareIds(preset.ids)}
            className="px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-600 dark:hover:border-blue-500 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {preset.label}
          </button>
        ))}
      </div>

      {selectedSuites.length === 0 ? (
        <div className="bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-lg p-12 text-center">
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
            No suites selected for comparison
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-md mx-auto">
            Pick a preset above or select up to three suites from the Directory to inspect their
            licenses, formats, and architectures side by side.
          </p>
          <button
            type="button"
            onClick={() => onSetCompareIds(PRESETS[0].ids)}
            className="mt-5 inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            Load LibreOffice vs ONLYOFFICE vs ApexDesk
          </button>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[680px]">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50">
                <th className="w-44 p-4 text-xs font-semibold text-slate-500 dark:text-slate-400 align-top">
                  Specification
                </th>
                {selectedSuites.map((suite) => (
                  <th key={suite.id} className="p-4 align-top">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <button
                          type="button"
                          onClick={() => onInspect(suite)}
                          className="font-display text-base font-bold text-slate-950 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 transition-colors text-left cursor-pointer"
                        >
                          {suite.name}
                        </button>
                        <div className="font-mono text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                          {suite.repo}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemove(suite.id)}
                        aria-label={`Remove ${suite.name} from comparison`}
                        className="p-1 text-slate-400 hover:text-slate-900 dark:hover:text-white rounded cursor-pointer shrink-0"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
              <tr>
                <td className="p-4 text-xs font-medium text-slate-500 dark:text-slate-400">
                  Category
                </td>
                {selectedSuites.map((s) => (
                  <td key={s.id} className="p-4 text-slate-900 dark:text-slate-100">
                    {s.category}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 text-xs font-medium text-slate-500 dark:text-slate-400">
                  License
                </td>
                {selectedSuites.map((s) => (
                  <td key={s.id} className="p-4">
                    <div className="font-mono text-xs font-medium text-slate-900 dark:text-slate-100">
                      {s.license}
                    </div>
                    {s.licenseClass === 'Source-Available' ? (
                      <div className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-amber-700 dark:text-amber-400">
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>Source-Available (not OSI)</span>
                      </div>
                    ) : s.licenseClass === 'Free Online Service' ? (
                      <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        Free Online Service
                      </div>
                    ) : s.licenseClass === 'Freeware / Freemium' ? (
                      <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        Freeware / Freemium (not open source)
                      </div>
                    ) : (
                      <div className="mt-1 text-xs text-emerald-700 dark:text-emerald-400">
                        OSI Open Source
                      </div>
                    )}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 text-xs font-medium text-slate-500 dark:text-slate-400">
                  Included Apps
                </td>
                {selectedSuites.map((s) => (
                  <td key={s.id} className="p-4 text-slate-800 dark:text-slate-200">
                    {s.modules.join(' · ')}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 text-xs font-medium text-slate-500 dark:text-slate-400">
                  MS OOXML Fidelity
                </td>
                {selectedSuites.map((s) => (
                  <td key={s.id} className="p-4 align-top">
                    <div className="font-medium text-slate-900 dark:text-slate-100">
                      {s.ooxmlFidelity}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                      {s.ooxmlNotes}
                    </p>
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 text-xs font-medium text-slate-500 dark:text-slate-400">
                  Architecture &amp; Stack
                </td>
                {selectedSuites.map((s) => (
                  <td key={s.id} className="p-4 text-slate-800 dark:text-slate-200">
                    <div className="font-mono text-xs text-slate-900 dark:text-slate-100">
                      {s.primaryLanguage}
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                      {s.techStack}
                    </div>
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 text-xs font-medium text-slate-500 dark:text-slate-400">
                  Footprint
                </td>
                {selectedSuites.map((s) => (
                  <td
                    key={s.id}
                    className="p-4 font-mono text-xs text-slate-900 dark:text-slate-100 tabular-nums"
                  >
                    {s.footprint}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 text-xs font-medium text-slate-500 dark:text-slate-400">
                  Platforms
                </td>
                {selectedSuites.map((s) => (
                  <td key={s.id} className="p-4 text-slate-800 dark:text-slate-200">
                    {s.platforms.join(', ')}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 text-xs font-medium text-slate-500 dark:text-slate-400">
                  Offline / Privacy
                </td>
                {selectedSuites.map((s) => (
                  <td key={s.id} className="p-4 text-slate-800 dark:text-slate-200 text-xs">
                    {s.offlineCapable ? 'Offline-capable locally' : 'Requires browser / server'}
                    <span className="block text-slate-500 dark:text-slate-400 mt-0.5">
                      {s.telemetryFree ? 'Zero forced telemetry' : 'Optional telemetry'}
                    </span>
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 text-xs font-medium text-slate-500 dark:text-slate-400">
                  GitHub Activity
                </td>
                {selectedSuites.map((s) => {
                  const stat = liveStats[s.repo];
                  return (
                    <td key={s.id} className="p-4 font-mono text-xs tabular-nums">
                      {stat ? (
                        <span className="text-slate-900 dark:text-slate-100">
                          {formatStarCount(stat.stars)} stars · {formatStarCount(stat.forks)} forks
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onInspect(s)}
                          className="text-blue-600 dark:text-blue-400 hover:underline font-sans cursor-pointer"
                        >
                          Inspect to fetch live stars
                        </button>
                      )}
                    </td>
                  );
                })}
              </tr>
              <tr>
                <td className="p-4 text-xs font-medium text-slate-500 dark:text-slate-400">
                  Links
                </td>
                {selectedSuites.map((s) => (
                  <td key={s.id} className="p-4">
                    <div className="flex flex-wrap items-center gap-3 text-xs font-medium">
                      <a
                        href={s.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400 hover:underline"
                      >
                        GitHub
                        <ExternalLink className="w-3 h-3" aria-hidden="true" />
                      </a>
                      <a
                        href={s.releasesUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300 hover:underline"
                      >
                        Releases
                        <ExternalLink className="w-3 h-3" aria-hidden="true" />
                      </a>
                    </div>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
