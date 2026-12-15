import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Bookmark,
  BookmarkCheck,
  Check,
  Download,
  ExternalLink,
  GitFork,
  GitPullRequest,
  Globe,
  Loader2,
  Pencil,
  RefreshCw,
  Scale,
  Smartphone,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { OfficeSuite, Platform } from '../data/officeSuites';
import {
  DevicePlatform,
  fetchLiveRepoStats,
  formatRelativeDate,
  formatStarCount,
  getDownloadAction,
  isStoreOrExternalAppUrl,
  LiveRepoStats,
} from '../utils/github';
import {
  formatSimpleCompatibility,
  formatSimpleLicense,
  formatSimpleModules,
  formatSimplePlatforms,
  getSimpleButtonLabel,
  getSimpleSuiteCopy,
} from '../utils/simpleLanguage';

interface SuiteInspectorModalProps {
  suite: OfficeSuite | null;
  onClose: () => void;
  liveStats?: LiveRepoStats;
  onUpdateStats: (repo: string, stats: LiveRepoStats) => void;
  isShortlisted: boolean;
  onToggleShortlist: (id: string) => void;
  isCompared: boolean;
  canAddCompare: boolean;
  onToggleCompare: (id: string) => void;
  onDirectDownload: (suite: OfficeSuite) => void;
  isResolvingDownload?: boolean;
  targetDevice: DevicePlatform;
  simpleMode?: boolean;
  onSwitchToAdvanced?: () => void;
  onEditCustom?: (suite: OfficeSuite) => void;
  onDeleteCustom?: (id: string) => void;
}

export const SuiteInspectorModal: React.FC<SuiteInspectorModalProps> = ({
  suite,
  onClose,
  liveStats,
  onUpdateStats,
  isShortlisted,
  onToggleShortlist,
  isCompared,
  canAddCompare,
  onToggleCompare,
  onDirectDownload,
  isResolvingDownload,
  targetDevice,
  simpleMode = false,
  onSwitchToAdvanced,
  onEditCustom,
  onDeleteCustom,
}) => {
  const [loadingStats, setLoadingStats] = useState(false);
  const [statsError, setStatsError] = useState<string | null>(null);

  useEffect(() => {
    if (!suite) return;
    setStatsError(null);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [suite, onClose]);

  const isGitHubRepo = suite ? suite.isGitHubRepo !== false : false;

  useEffect(() => {
    if (!suite || liveStats || !isGitHubRepo) return;
    const controller = new AbortController();
    setLoadingStats(true);
    setStatsError(null);

    fetchLiveRepoStats(suite.repo, controller.signal).then((res) => {
      setLoadingStats(false);
      if (res.data) {
        onUpdateStats(suite.repo, res.data);
      } else if (res.error && res.error !== 'Request cancelled.') {
        setStatsError(res.error);
      }
    });

    return () => controller.abort();
  }, [suite, liveStats, isGitHubRepo, onUpdateStats]);

  if (!suite) return null;

  const handleManualRefresh = async () => {
    if (!isGitHubRepo) return;
    setLoadingStats(true);
    setStatsError(null);
    const res = await fetchLiveRepoStats(suite.repo);
    setLoadingStats(false);
    if (res.data) {
      onUpdateStats(suite.repo, res.data);
    } else if (res.error) {
      setStatsError(res.error);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-stretch sm:justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="inspector-title"
    >
      <div
        className="fixed inset-0 bg-slate-950/45 backdrop-blur-xs"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full sm:max-w-xl bg-white dark:bg-slate-950 max-h-[92dvh] sm:max-h-full sm:h-full rounded-t-2xl sm:rounded-none border-t sm:border-t-0 sm:border-l border-slate-200 dark:border-slate-800 flex flex-col overflow-hidden">
        {/* Mobile drag handle */}
        <div className="sm:hidden flex justify-center pt-2.5 pb-1 shrink-0" aria-hidden="true">
          <div className="w-10 h-1.5 rounded-full bg-slate-300 dark:bg-slate-700" />
        </div>

        {/* Drawer Header */}
        <div className="px-5 sm:px-6 py-3.5 sm:py-4 border-b border-slate-200 dark:border-slate-800 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-1">
              <span>{simpleMode ? getSimpleSuiteCopy(suite).shortType : suite.category}</span>
              {!simpleMode && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono truncate">{suite.repo}</span>
                </>
              )}
            </div>
            <h2
              id="inspector-title"
              className="font-display text-xl sm:text-2xl font-bold text-slate-950 dark:text-white tracking-tight"
            >
              {suite.name}
            </h2>
            {suite.aliases && suite.aliases.length > 0 && (
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Also known as: {suite.aliases.join(', ')}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close details"
            className="min-h-[44px] min-w-[44px] -mr-2 -mt-1 flex items-center justify-center text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-900 rounded-md transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-5 space-y-6">
          <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
            {simpleMode ? getSimpleSuiteCopy(suite).description : suite.summary}
          </p>

          {/* Source-available notice when applicable */}
          {!simpleMode && suite.licenseClass === 'Source-Available' && suite.licenseNote && (
            <div className="p-4 rounded-md bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/70">
              <div className="flex items-center gap-2 text-xs font-semibold text-amber-800 dark:text-amber-300 mb-1">
                <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Source-Available License Notice ({suite.license})</span>
              </div>
              <p className="text-xs text-amber-900/90 dark:text-amber-200/90 leading-relaxed">
                {suite.licenseNote}
              </p>
            </div>
          )}

          {/* Live GitHub Repository Telemetry Strip (Advanced Mode only) */}
          {!simpleMode && isGitHubRepo && (
          <div className="border-y border-slate-200 dark:border-slate-800 py-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                GitHub Repository Activity
              </span>
              <button
                type="button"
                onClick={handleManualRefresh}
                disabled={loadingStats}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline disabled:opacity-50 cursor-pointer"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${loadingStats ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                {loadingStats ? 'Fetching…' : 'Refresh from GitHub'}
              </button>
            </div>

            {liveStats ? (
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                    <Star className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Stars</span>
                  </div>
                  <div className="font-mono text-lg font-semibold text-slate-900 dark:text-slate-100 tabular-nums mt-0.5">
                    {formatStarCount(liveStats.stars)}
                  </div>
                </div>
                <div>
                  <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                    <GitFork className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Forks</span>
                  </div>
                  <div className="font-mono text-lg font-semibold text-slate-900 dark:text-slate-100 tabular-nums mt-0.5">
                    {formatStarCount(liveStats.forks)}
                  </div>
                </div>
                <div>
                  <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                    <GitPullRequest className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Last Push</span>
                  </div>
                  <div className="font-mono text-lg font-semibold text-slate-900 dark:text-slate-100 tabular-nums mt-0.5">
                    {formatRelativeDate(liveStats.pushedAt)}
                  </div>
                </div>
              </div>
            ) : loadingStats ? (
              <div className="grid grid-cols-3 gap-4">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="space-y-1.5">
                    <div className="h-3 w-12 bg-slate-200 dark:bg-slate-800 rounded" />
                    <div className="h-6 w-16 bg-slate-200 dark:bg-slate-800 rounded" />
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {statsError ?? 'Click Refresh from GitHub to load current stars and activity.'}
              </p>
            )}
          </div>
          )}

          {/* Specifications Table (Plain English in Simple Mode, Technical in Advanced Mode) */}
          {simpleMode ? (
            <section>
              <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100 mb-3">
                Quick Overview
              </h3>
              <dl className="divide-y divide-slate-200 dark:divide-slate-800 border-y border-slate-200 dark:border-slate-800 text-sm">
                <div className="py-2.5 grid grid-cols-3 gap-4">
                  <dt className="text-slate-500 dark:text-slate-400">Cost</dt>
                  <dd className="col-span-2 text-slate-900 dark:text-slate-100 font-medium">
                    {formatSimpleLicense(suite.licenseClass)}
                  </dd>
                </div>
                <div className="py-2.5 grid grid-cols-3 gap-4">
                  <dt className="text-slate-500 dark:text-slate-400">Includes</dt>
                  <dd className="col-span-2 text-slate-900 dark:text-slate-100">
                    {formatSimpleModules(suite.modules)}
                  </dd>
                </div>
                <div className="py-2.5 grid grid-cols-3 gap-4">
                  <dt className="text-slate-500 dark:text-slate-400">Works on</dt>
                  <dd className="col-span-2 text-slate-900 dark:text-slate-100">
                    {formatSimplePlatforms(suite.platforms)}
                  </dd>
                </div>
                <div className="py-2.5 grid grid-cols-3 gap-4">
                  <dt className="text-slate-500 dark:text-slate-400">Microsoft files</dt>
                  <dd className="col-span-2 text-slate-900 dark:text-slate-100">
                    {formatSimpleCompatibility(suite.ooxmlFidelity)}
                  </dd>
                </div>
                <div className="py-2.5 grid grid-cols-3 gap-4">
                  <dt className="text-slate-500 dark:text-slate-400">Internet needed?</dt>
                  <dd className="col-span-2 text-slate-900 dark:text-slate-100">
                    {suite.offlineCapable
                      ? 'No — works offline once installed'
                      : 'Yes — runs online in your browser or phone'}
                  </dd>
                </div>
              </dl>
            </section>
          ) : (
            <section>
              <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100 mb-3">
                Technical Specifications
              </h3>
              <dl className="divide-y divide-slate-200 dark:divide-slate-800 border-y border-slate-200 dark:border-slate-800 text-sm">
                <div className="py-2.5 grid grid-cols-3 gap-4">
                  <dt className="text-slate-500 dark:text-slate-400">License</dt>
                  <dd className="col-span-2 font-mono text-xs sm:text-sm text-slate-900 dark:text-slate-100">
                    {suite.license} · {suite.licenseClass}
                  </dd>
                </div>
                <div className="py-2.5 grid grid-cols-3 gap-4">
                  <dt className="text-slate-500 dark:text-slate-400">Stack</dt>
                  <dd className="col-span-2 text-slate-900 dark:text-slate-100">
                    {suite.techStack}
                  </dd>
                </div>
                <div className="py-2.5 grid grid-cols-3 gap-4">
                  <dt className="text-slate-500 dark:text-slate-400">Footprint</dt>
                  <dd className="col-span-2 font-mono text-xs sm:text-sm text-slate-900 dark:text-slate-100">
                    {suite.footprint}
                  </dd>
                </div>
                <div className="py-2.5 grid grid-cols-3 gap-4">
                  <dt className="text-slate-500 dark:text-slate-400">Included Apps</dt>
                  <dd className="col-span-2 text-slate-900 dark:text-slate-100">
                    {suite.modules.join(' · ')}
                  </dd>
                </div>
                <div className="py-2.5 grid grid-cols-3 gap-4">
                  <dt className="text-slate-500 dark:text-slate-400">Platforms</dt>
                  <dd className="col-span-2 text-slate-900 dark:text-slate-100">
                    {suite.platforms.join(', ')}
                  </dd>
                </div>
                <div className="py-2.5 grid grid-cols-3 gap-4">
                  <dt className="text-slate-500 dark:text-slate-400">MS OOXML Fidelity</dt>
                  <dd className="col-span-2 text-slate-900 dark:text-slate-100">
                    <span className="font-medium">{suite.ooxmlFidelity}</span>
                    <span className="block text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                      {suite.ooxmlNotes}
                    </span>
                  </dd>
                </div>
                <div className="py-2.5 grid grid-cols-3 gap-4">
                  <dt className="text-slate-500 dark:text-slate-400">Offline &amp; Privacy</dt>
                  <dd className="col-span-2 text-slate-900 dark:text-slate-100">
                    {suite.offlineCapable ? 'Offline-capable' : 'Server / Browser required'} ·{' '}
                    {suite.telemetryFree ? 'No forced telemetry' : 'Optional analytics'}
                  </dd>
                </div>
              </dl>
            </section>
          )}

          {/* Direct Links by Device */}
          {(suite.directDownloads || suite.homepageUrl) && (
            <section>
              <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100 mb-2.5">
                Direct Links by Device
              </h3>
              <div className="flex flex-wrap gap-2">
                {(['Android', 'iOS', 'Windows', 'macOS', 'Linux'] as Platform[]).map((plat) => {
                  const directUrl = suite.directDownloads?.[plat];
                  if (!directUrl) return null;
                  const isMobilePlat = plat === 'Android' || plat === 'iOS';
                  const isActiveTarget = plat === targetDevice;
                  const isStore = isStoreOrExternalAppUrl(directUrl);
                  return (
                    <a
                      key={plat}
                      href={directUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      download={!isStore ? true : undefined}
                      className={`inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] text-xs font-medium rounded-md border transition-colors whitespace-nowrap ${
                        isActiveTarget
                          ? 'bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800'
                          : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      {isMobilePlat ? (
                        <Smartphone className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      ) : (
                        <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      )}
                      <span>{plat}</span>
                    </a>
                  );
                })}
                {suite.homepageUrl &&
                  (suite.category === 'Online Office' || suite.platforms.includes('Web')) && (
                    <a
                      href={suite.homepageUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] text-xs font-medium rounded-md border bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
                    >
                      <Globe className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>Web Browser</span>
                    </a>
                  )}
              </div>
            </section>
          )}

          {/* Strengths & Caveats */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <section>
              <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100 mb-2">
                {simpleMode ? 'Why People Like It' : 'Key Strengths'}
              </h3>
              <ul className="space-y-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed list-disc pl-4">
                {suite.highlights.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </section>
            <section>
              <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100 mb-2">
                {simpleMode ? 'Good to Know' : 'Trade-offs & Caveats'}
              </h3>
              <ul className="space-y-2 text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed list-disc pl-4">
                {suite.caveats.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </section>
          </div>

          {simpleMode && onSwitchToAdvanced && (
            <div className="pt-2 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 flex items-center justify-between gap-2">
              <span>Want GitHub stats and technical details?</span>
              <button
                type="button"
                onClick={onSwitchToAdvanced}
                className="font-medium text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap cursor-pointer"
              >
                Switch to Advanced
              </button>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-5 sm:px-6 py-3.5 sm:py-4 pb-safe border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-2.5">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onToggleShortlist(suite.id)}
              className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3 py-2.5 sm:py-2 min-h-[44px] sm:min-h-0 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isShortlisted
                  ? 'bg-slate-900 text-white border-slate-900 dark:bg-slate-100 dark:text-slate-950 dark:border-slate-100'
                  : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {isShortlisted ? (
                <>
                  <BookmarkCheck className="w-3.5 h-3.5" aria-hidden="true" />
                  Saved
                </>
              ) : (
                <>
                  <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
                  Shortlist
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => onToggleCompare(suite.id)}
              disabled={!isCompared && !canAddCompare}
              className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3 py-2.5 sm:py-2 min-h-[44px] sm:min-h-0 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                isCompared
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {isCompared ? (
                <>
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  Comparing
                </>
              ) : (
                <>
                  <Scale className="w-3.5 h-3.5" aria-hidden="true" />
                  Compare
                </>
              )}
            </button>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {suite.isCustom && onEditCustom && (
              <button
                type="button"
                onClick={() => onEditCustom(suite)}
                className="inline-flex items-center gap-1.5 px-3 py-2.5 sm:py-2 min-h-[44px] sm:min-h-0 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                Edit
              </button>
            )}
            {suite.isCustom && onDeleteCustom && (
              <button
                type="button"
                onClick={() => onDeleteCustom(suite.id)}
                className="inline-flex items-center gap-1.5 px-3 py-2.5 sm:py-2 min-h-[44px] sm:min-h-0 text-xs font-medium text-red-700 dark:text-red-400 bg-white dark:bg-slate-900 border border-red-200 dark:border-red-900/60 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                Delete
              </button>
            )}
            {!simpleMode && isGitHubRepo && (
              <a
                href={suite.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-2.5 sm:py-2 min-h-[44px] sm:min-h-0 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md transition-colors whitespace-nowrap shrink-0"
              >
                GitHub
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
            )}
            {(() => {
              const downloadAction = getDownloadAction(suite, targetDevice);
              const ctaText = simpleMode
                ? getSimpleButtonLabel(downloadAction, targetDevice, Boolean(isResolvingDownload))
                : isResolvingDownload
                  ? 'Resolving…'
                  : downloadAction.label;
              const PrimaryIcon = downloadAction.isMobileApp
                ? Smartphone
                : downloadAction.isWebLaunch
                  ? Globe
                  : Download;
              if (downloadAction.isDirectLink && !downloadAction.needsResolution) {
                return (
                  <a
                    href={downloadAction.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    download={!downloadAction.isWebLaunch ? true : undefined}
                    className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-2.5 sm:py-2 min-h-[44px] sm:min-h-0 text-xs sm:text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md transition-colors whitespace-nowrap shrink-0"
                  >
                    <PrimaryIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{ctaText}</span>
                  </a>
                );
              }
              return (
                <button
                  type="button"
                  onClick={() => onDirectDownload(suite)}
                  disabled={isResolvingDownload}
                  className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-2.5 sm:py-2 min-h-[44px] sm:min-h-0 text-xs sm:text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
                >
                  {isResolvingDownload ? (
                    <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
                  ) : (
                    <PrimaryIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  )}
                  <span>{ctaText}</span>
                </button>
              );
            })()}
          </div>
        </div>
      </div>
    </div>
  );
};
