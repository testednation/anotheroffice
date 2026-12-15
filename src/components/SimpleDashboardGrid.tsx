import React from 'react';
import {
  Bookmark,
  BookmarkCheck,
  Download,
  ExternalLink,
  Globe,
  Info,
  Loader2,
  Pin,
  Smartphone,
} from 'lucide-react';
import { OfficeSuite } from '../data/officeSuites';
import { DevicePlatform, getDownloadAction } from '../utils/github';
import {
  formatSimpleLicense,
  formatSimpleModules,
  formatSimplePlatforms,
  getSimpleButtonLabel,
  getSimpleSuiteCopy,
} from '../utils/simpleLanguage';

interface SimpleDashboardGridProps {
  suites: OfficeSuite[];
  targetDevice: DevicePlatform;
  shortlistIds: string[];
  resolvingDownloadId: string | null;
  onToggleShortlist: (id: string) => void;
  onInspect: (suite: OfficeSuite) => void;
  onDirectDownload: (suite: OfficeSuite) => void;
}

export const SimpleDashboardGrid: React.FC<SimpleDashboardGridProps> = ({
  suites,
  targetDevice,
  shortlistIds,
  resolvingDownloadId,
  onToggleShortlist,
  onInspect,
  onDirectDownload,
}) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4">
      {suites.map((suite) => {
        const isShortlisted = shortlistIds.includes(suite.id);
        const download = getDownloadAction(suite, targetDevice);
        const simpleCopy = getSimpleSuiteCopy(suite);
        const isResolving = resolvingDownloadId === suite.id;
        const isDesktopFallbackOnMobile =
          (targetDevice === 'Android' || targetDevice === 'iOS') &&
          !download.isMobileApp &&
          download.targetDevice !== 'Web';

        const buttonLabel = getSimpleButtonLabel(download, targetDevice, isResolving);

        const ActionIcon = download.isMobileApp
          ? Smartphone
          : download.targetDevice === 'Web'
            ? Globe
            : isDesktopFallbackOnMobile
              ? ExternalLink
              : Download;

        const ctaClasses = isDesktopFallbackOnMobile
          ? 'bg-slate-800 hover:bg-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700 text-white'
          : 'bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 text-white';

        const internetLabel =
          suite.category === 'Online Office'
            ? 'No install needed'
            : suite.offlineCapable
              ? 'Works offline'
              : 'Needs internet';

        return (
          <article
            key={suite.id}
            className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 rounded-2xl sm:rounded-lg p-4 sm:p-5 flex flex-col justify-between transition-colors"
          >
            <div>
              {/* Quiet 1-line plain-English kicker */}
              <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 mb-1.5">
                <div className="flex items-center gap-1.5 min-w-0">
                  {suite.pinnedTop && (
                    <>
                      <span className="inline-flex items-center gap-0.5 font-medium text-blue-600 dark:text-blue-400 shrink-0">
                        <Pin className="w-3 h-3" aria-hidden="true" />
                        Pinned
                      </span>
                      <span aria-hidden="true">·</span>
                    </>
                  )}
                  <span className="truncate">{simpleCopy.shortType}</span>
                  <span aria-hidden="true">·</span>
                  <span className="truncate">{internetLabel}</span>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleShortlist(suite.id)}
                  aria-label={
                    isShortlisted
                      ? `Remove ${suite.name} from saved list`
                      : `Save ${suite.name}`
                  }
                  title={isShortlisted ? 'Saved' : 'Save for later'}
                  className={`min-h-[44px] min-w-[44px] -mr-2.5 -my-2.5 flex items-center justify-center rounded-lg transition-colors cursor-pointer shrink-0 ${
                    isShortlisted
                      ? 'text-blue-600 dark:text-blue-400'
                      : 'text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {isShortlisted ? (
                    <BookmarkCheck className="w-4 h-4" />
                  ) : (
                    <Bookmark className="w-4 h-4" />
                  )}
                </button>
              </div>

              {/* Suite Name */}
              <div className="flex items-baseline gap-2 flex-wrap">
                <h3 className="font-display text-lg font-bold text-slate-950 dark:text-white tracking-tight">
                  {suite.name}
                </h3>
                {suite.featuredRank && suite.featuredRank <= 3 && (
                  <span className="text-xs font-medium text-blue-600 dark:text-blue-400">
                    Popular Pick
                  </span>
                )}
              </div>

              {/* Plain-English Summary */}
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5 line-clamp-3 leading-relaxed">
                {simpleCopy.description}
              </p>

              {/* Plain-English Included Apps & Devices */}
              <div className="mt-3.5 pt-3 border-t border-slate-100 dark:border-slate-800/80 space-y-1 text-xs">
                <div className="text-slate-800 dark:text-slate-200 font-medium">
                  {formatSimpleModules(suite.modules)}
                </div>
                <div className="flex items-center flex-wrap gap-x-2 gap-y-0.5 text-slate-500 dark:text-slate-400">
                  <span>{formatSimplePlatforms(suite.platforms)}</span>
                  <span aria-hidden="true">·</span>
                  <span>{formatSimpleLicense(suite.licenseClass)}</span>
                </div>
                {isDesktopFallbackOnMobile && (
                  <div className="text-slate-500 dark:text-slate-400 pt-0.5">
                    Made for computers — no phone app yet
                  </div>
                )}
              </div>
            </div>

            {/* One-Tap Device-Aware Direct Download Action Row */}
            <div className="mt-4 sm:mt-5 flex items-center gap-2">
              {download.isDirectLink && !download.needsResolution ? (
                <a
                  href={download.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  download={!download.isWebLaunch ? true : undefined}
                  className={`flex-1 inline-flex items-center justify-center gap-2 px-3.5 min-h-[44px] text-sm font-medium rounded-xl sm:rounded-md transition-all active:scale-[0.98] whitespace-nowrap ${ctaClasses}`}
                >
                  <ActionIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{buttonLabel}</span>
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => onDirectDownload(suite)}
                  disabled={isResolving}
                  className={`flex-1 inline-flex items-center justify-center gap-2 px-3.5 min-h-[44px] text-sm font-medium rounded-xl sm:rounded-md transition-all active:scale-[0.98] whitespace-nowrap cursor-pointer disabled:opacity-65 ${ctaClasses}`}
                >
                  {isResolving ? (
                    <Loader2 className="w-4 h-4 shrink-0 animate-spin" aria-hidden="true" />
                  ) : (
                    <ActionIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  )}
                  <span className="truncate">{buttonLabel}</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => onInspect(suite)}
                aria-label={`Details about ${suite.name}`}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 min-h-[44px] min-w-[44px] text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl sm:rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Info className="w-4 h-4 sm:w-3.5 sm:h-3.5" aria-hidden="true" />
                <span>Details</span>
              </button>
            </div>
          </article>
        );
      })}
    </div>
  );
};
