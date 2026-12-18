import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bookmark,
  BookmarkCheck,
  Check,
  Download,
  ExternalLink,
  GitFork,
  Globe,
  LayoutGrid,
  List,
  Loader2,
  Moon,
  Pin,
  Plus,
  RefreshCw,
  Scale,
  Search,
  ShieldAlert,
  SlidersHorizontal,
  Smartphone,
  Star,
  Sun,
  X,
} from 'lucide-react';
import { AddSiteModal } from './components/AddSiteModal';
import { CompareView } from './components/CompareView';
import { ExportModal } from './components/ExportModal';
import { FEEDBACK_EMAIL, FeedbackModal } from './components/FeedbackModal';
import { DirectoryFilters, FilterSidebar } from './components/FilterSidebar';
import { LicenseGuideView } from './components/LicenseGuideView';
import { MobileBottomNav } from './components/MobileBottomNav';
import { SimpleDashboardGrid } from './components/SimpleDashboardGrid';
import { SuiteInspectorModal } from './components/SuiteInspectorModal';
import { ActiveTab, TopBar } from './components/TopBar';
import { OFFICE_SUITES, OfficeSuite, OoxmlFidelity } from './data/officeSuites';
import {
  detectUserPlatform,
  DevicePlatform,
  fetchLiveRepoStats,
  formatRelativeDate,
  formatStarCount,
  getAllCachedStats,
  getDownloadAction,
  LiveRepoStats,
  ResolvedDirectDownload,
  resolveDirectDownload,
  triggerDirectDownload,
} from './utils/github';
import {
  formatSimpleDeviceName,
  formatSimpleModules,
  getSimpleSuiteCopy,
  isBeginnerFriendlySuite,
} from './utils/simpleLanguage';

type SortOption = 'featured' | 'name' | 'fidelity' | 'stars';
type ViewMode = 'table' | 'cards';
type DashboardMode = 'simple' | 'advanced';
type SimpleFilterPreset = 'recommended' | 'online' | 'computer' | 'mobile' | 'all';

const SHORTLIST_STORAGE_KEY = 'officeindex_shortlist_v1';
const CUSTOM_SUITES_STORAGE_KEY = 'officeindex_custom_suites_v1';
const THEME_STORAGE_KEY = 'officeindex_theme_v1';

const SIMPLE_PRESETS: { id: SimpleFilterPreset; label: string }[] = [
  { id: 'recommended', label: 'Top Free Picks' },
  { id: 'online', label: 'Use Online (No Install)' },
  { id: 'computer', label: 'For Computers' },
  { id: 'mobile', label: 'For Phones & Tablets' },
  { id: 'all', label: 'All Free Apps' },
];

const ALL_DEVICE_OPTIONS: DevicePlatform[] = ['Windows', 'macOS', 'Linux', 'Android', 'iOS'];

const DEFAULT_FILTERS: DirectoryFilters = {
  category: 'All',
  modules: [],
  platform: 'All',
  osiOnly: false,
  offlineOnly: false,
};

const FIDELITY_RANK: Record<OoxmlFidelity, number> = {
  High: 3,
  Good: 2,
  Basic: 1,
  'N/A (Markdown/Blocks)': 0,
};

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('directory');
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState<DirectoryFilters>(DEFAULT_FILTERS);
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [viewMode, setViewMode] = useState<ViewMode>(() =>
    typeof window !== 'undefined' && window.innerWidth < 768 ? 'cards' : 'table'
  );
  const [dashboardMode, setDashboardMode] = useState<DashboardMode>('simple');
  const [simplePreset, setSimplePreset] = useState<SimpleFilterPreset>('recommended');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const detectedDevice = useMemo<DevicePlatform>(() => detectUserPlatform(), []);
  const [deviceOverride, setDeviceOverride] = useState<DevicePlatform | 'auto'>('auto');

  const isSimpleMode = dashboardMode === 'simple';

  const effectiveDevice: DevicePlatform = useMemo(() => {
    if (
      !isSimpleMode &&
      (filters.platform === 'Windows' ||
        filters.platform === 'macOS' ||
        filters.platform === 'Linux' ||
        filters.platform === 'Android' ||
        filters.platform === 'iOS')
    ) {
      return filters.platform;
    }
    return deviceOverride === 'auto' ? detectedDevice : deviceOverride;
  }, [isSimpleMode, filters.platform, deviceOverride, detectedDevice]);

  const [inspectedSuite, setInspectedSuite] = useState<OfficeSuite | null>(null);
  const [exportOpen, setExportOpen] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [addSiteOpen, setAddSiteOpen] = useState(false);
  const [editingCustomSuite, setEditingCustomSuite] = useState<OfficeSuite | null>(null);

  const [customSuites, setCustomSuites] = useState<OfficeSuite[]>(() => {
    try {
      const saved = localStorage.getItem(CUSTOM_SUITES_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as OfficeSuite[]) : [];
    } catch {
      return [];
    }
  });

  const [shortlistIds, setShortlistIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(SHORTLIST_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as string[]) : [];
    } catch {
      return [];
    }
  });

  const [compareIds, setCompareIds] = useState<string[]>([
    'libreoffice',
    'onlyoffice',
    'apexdesk',
  ]);

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'dark') return true;
      if (saved === 'light') return false;
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    } catch {
      return false;
    }
  });

  const [liveStats, setLiveStats] = useState<Record<string, LiveRepoStats>>(() =>
    getAllCachedStats()
  );
  const [syncingAll, setSyncingAll] = useState(false);
  const [syncNotice, setSyncNotice] = useState<string | null>(null);
  const [resolvingDownloadId, setResolvingDownloadId] = useState<string | null>(null);
  const [downloadToast, setDownloadToast] = useState<{
    suiteName: string;
    result: ResolvedDirectDownload;
  } | null>(null);

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, darkMode ? 'dark' : 'light');
    } catch {
      // Ignore storage errors
    }
  }, [darkMode]);

  // Persist shortlist
  useEffect(() => {
    try {
      localStorage.setItem(SHORTLIST_STORAGE_KEY, JSON.stringify(shortlistIds));
    } catch {
      // Ignore storage errors
    }
  }, [shortlistIds]);

  // Persist custom sites
  useEffect(() => {
    try {
      localStorage.setItem(CUSTOM_SUITES_STORAGE_KEY, JSON.stringify(customSuites));
    } catch {
      // Ignore storage errors
    }
  }, [customSuites]);

  const allSuites = useMemo(() => {
    const pinned = customSuites.filter((s) => s.pinnedTop);
    const unpinned = customSuites.filter((s) => !s.pinnedTop);
    return [...pinned, ...OFFICE_SUITES, ...unpinned];
  }, [customSuites]);

  const handleSaveCustomSite = useCallback((suite: OfficeSuite) => {
    setCustomSuites((prev) => {
      const idx = prev.findIndex((item) => item.id === suite.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = suite;
        return next;
      }
      return [suite, ...prev];
    });
    setInspectedSuite((current) => (current?.id === suite.id ? suite : current));
    setEditingCustomSuite(null);
  }, []);

  const handleDeleteCustomSite = useCallback((id: string) => {
    setCustomSuites((prev) => prev.filter((item) => item.id !== id));
    setShortlistIds((prev) => prev.filter((item) => item !== id));
    setCompareIds((prev) => prev.filter((item) => item !== id));
    setInspectedSuite((current) => (current?.id === id ? null : current));
  }, []);

  const handleOpenAddModal = () => {
    setEditingCustomSuite(null);
    setAddSiteOpen(true);
  };

  const handleEditCustomSite = (suite: OfficeSuite) => {
    setInspectedSuite(null);
    setEditingCustomSuite(suite);
    setAddSiteOpen(true);
  };

  const handleUpdateStats = useCallback((repo: string, stats: LiveRepoStats) => {
    setLiveStats((prev) => ({ ...prev, [repo]: stats }));
  }, []);

  const handleDirectDownload = useCallback(
    async (suite: OfficeSuite) => {
      if (resolvingDownloadId) return;
      setResolvingDownloadId(suite.id);
      try {
        const result = await resolveDirectDownload(suite, filters.platform, effectiveDevice);
        triggerDirectDownload(result.url, result.fileName, result.isDirectFile);
        setDownloadToast({ suiteName: suite.name, result });
      } finally {
        setResolvingDownloadId(null);
      }
    },
    [filters.platform, effectiveDevice, resolvingDownloadId]
  );

  const toggleShortlist = useCallback((id: string) => {
    setShortlistIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }, []);

  const toggleCompare = useCallback((id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= 3) return prev;
      return [...prev, id];
    });
  }, []);

  const hasActiveFilters = isSimpleMode
    ? simplePreset !== 'recommended' || searchQuery.trim().length > 0
    : filters.category !== 'All' ||
      filters.modules.length > 0 ||
      filters.platform !== 'All' ||
      filters.osiOnly ||
      filters.offlineOnly ||
      searchQuery.trim().length > 0;

  const resetAllFilters = () => {
    setFilters(DEFAULT_FILTERS);
    setSimplePreset('recommended');
    setSearchQuery('');
  };

  const filteredSuites = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = allSuites.filter((suite) => {
      if (isSimpleMode) {
        if (!q) {
          if (simplePreset === 'recommended' && !isBeginnerFriendlySuite(suite)) {
            return false;
          }
          if (
            simplePreset === 'online' &&
            suite.category !== 'Online Office' &&
            suite.id !== 'cryptpad'
          ) {
            return false;
          }
          if (
            simplePreset === 'computer' &&
            !(
              suite.offlineCapable &&
              (suite.platforms.includes('Windows') ||
                suite.platforms.includes('macOS') ||
                suite.platforms.includes('Linux'))
            )
          ) {
            return false;
          }
          if (
            simplePreset === 'mobile' &&
            !suite.platforms.includes('Android') &&
            !suite.platforms.includes('iOS')
          ) {
            return false;
          }
        }
      } else {
        if (filters.category !== 'All' && suite.category !== filters.category) return false;
        if (filters.osiOnly && suite.licenseClass !== 'OSI Open Source') return false;
        if (filters.offlineOnly && !suite.offlineCapable) return false;
        if (filters.platform !== 'All' && !suite.platforms.includes(filters.platform)) {
          return false;
        }
        if (
          filters.modules.length > 0 &&
          !filters.modules.every((mod) => suite.modules.includes(mod))
        ) {
          return false;
        }
      }

      if (q) {
        const simpleCopy = getSimpleSuiteCopy(suite);
        const haystack = [
          suite.name,
          ...(suite.aliases ?? []),
          suite.repo,
          suite.githubUrl,
          suite.category,
          suite.tagline,
          simpleCopy.description,
          simpleCopy.shortType,
          formatSimpleModules(suite.modules),
          suite.primaryLanguage,
          suite.techStack,
          suite.license,
          ...suite.modules,
          ...suite.platforms,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });

    const sorted = [...list];
    sorted.sort((a, b) => {
      if (sortBy === 'name') {
        return a.name.localeCompare(b.name);
      }
      if (sortBy === 'fidelity') {
        const diff = FIDELITY_RANK[b.ooxmlFidelity] - FIDELITY_RANK[a.ooxmlFidelity];
        if (diff !== 0) return diff;
        return a.name.localeCompare(b.name);
      }
      if (sortBy === 'stars') {
        const starsA = a.isGitHubRepo === false ? -1 : (liveStats[a.repo]?.stars ?? -1);
        const starsB = b.isGitHubRepo === false ? -1 : (liveStats[b.repo]?.stars ?? -1);
        if (starsA !== starsB) return starsB - starsA;
        return (a.featuredRank ?? 99) - (b.featuredRank ?? 99);
      }
      // Default: pinned custom sites at very top, then featured rank, then curated order
      const pinDiff = (b.pinnedTop ? 1 : 0) - (a.pinnedTop ? 1 : 0);
      if (pinDiff !== 0) return pinDiff;
      return (a.featuredRank ?? 99) - (b.featuredRank ?? 99);
    });

    return sorted;
  }, [allSuites, filters, searchQuery, sortBy, liveStats]);

  const shortlistedSuites = useMemo(
    () => allSuites.filter((s) => shortlistIds.includes(s.id)),
    [allSuites, shortlistIds]
  );

  const handleSyncVisibleStars = async () => {
    if (syncingAll) return;
    const targets = filteredSuites
      .filter((s) => s.isGitHubRepo !== false && !liveStats[s.repo])
      .slice(0, 10);
    if (targets.length === 0) {
      setSyncNotice('Live GitHub stats are already cached for the visible GitHub repositories.');
      return;
    }

    setSyncingAll(true);
    setSyncNotice(`Syncing ${targets.length} repositories from GitHub…`);
    let syncedCount = 0;

    for (const suite of targets) {
      const res = await fetchLiveRepoStats(suite.repo);
      if (res.data) {
        handleUpdateStats(suite.repo, res.data);
        syncedCount += 1;
      } else if (res.rateLimited) {
        setSyncNotice(
          `Synced ${syncedCount} repos before hitting GitHub's public API rate limit (60 req/hr).`
        );
        setSyncingAll(false);
        return;
      }
    }

    setSyncingAll(false);
    setSyncNotice(`Synced live star counts for ${syncedCount} GitHub repositories.`);
  };

  const osiCount = allSuites.filter((s) => s.licenseClass === 'OSI Open Source').length;
  const offlineCount = allSuites.filter((s) => s.offlineCapable).length;
  const rustCount = allSuites.filter((s) =>
    s.primaryLanguage.toLowerCase().includes('rust')
  ).length;

  const renderSuiteTable = (suites: OfficeSuite[]) => (
    <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg overflow-x-auto">
      <table className="w-full text-left border-collapse min-w-[940px]">
        <thead>
          <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/50 text-xs font-medium text-slate-500 dark:text-slate-400">
            <th className="py-3 pl-4 pr-3">Suite &amp; GitHub Repo</th>
            <th className="py-3 px-3">Category &amp; Mode</th>
            <th className="py-3 px-3">Apps &amp; Platforms</th>
            <th className="py-3 px-3">License</th>
            <th className="py-3 px-3">Architecture &amp; Size</th>
            <th className="py-3 px-3">OOXML Compatibility</th>
            <th className="py-3 pl-3 pr-4 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
          {suites.map((suite) => {
            const isShortlisted = shortlistIds.includes(suite.id);
            const isCompared = compareIds.includes(suite.id);
            const stats = liveStats[suite.repo];
            const download = getDownloadAction(suite, effectiveDevice);

            return (
              <tr
                key={suite.id}
                onClick={() => setInspectedSuite(suite)}
                className="group hover:bg-slate-50 dark:hover:bg-slate-900/60 transition-colors cursor-pointer"
              >
                <td className="py-3.5 pl-4 pr-3 align-top max-w-[300px]">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-slate-950 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                      {suite.name}
                    </span>
                    {suite.pinnedTop && (
                      <span
                        title="Pinned to top"
                        className="inline-flex items-center gap-0.5 text-xs font-medium text-blue-600 dark:text-blue-400"
                      >
                        <Pin className="w-3 h-3" aria-hidden="true" />
                        Pinned
                      </span>
                    )}
                    {suite.featuredRank && suite.featuredRank <= 3 && (
                      <span className="font-mono text-xs text-blue-600 dark:text-blue-400 tabular-nums">
                        #{suite.featuredRank}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center flex-wrap gap-x-2 gap-y-0.5 mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-mono truncate">{suite.repo}</span>
                    {suite.isCustom && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-slate-600 dark:text-slate-300 shrink-0">Custom</span>
                      </>
                    )}
                    {stats && suite.isGitHubRepo !== false && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 font-mono tabular-nums text-slate-700 dark:text-slate-300 shrink-0">
                          <Star className="w-3 h-3" aria-hidden="true" />
                          {formatStarCount(stats.stars)}
                        </span>
                        <span className="inline-flex items-center gap-1 font-mono tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
                          <GitFork className="w-3 h-3" aria-hidden="true" />
                          {formatStarCount(stats.forks)}
                        </span>
                        <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
                          {formatRelativeDate(stats.pushedAt)}
                        </span>
                      </>
                    )}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                    {suite.tagline}
                  </p>
                </td>

                <td className="py-3.5 px-3 align-top whitespace-nowrap text-xs text-slate-700 dark:text-slate-300">
                  <div>{suite.category}</div>
                  <div className="text-slate-500 dark:text-slate-400 mt-0.5">
                    {suite.offlineCapable ? 'Offline local' : 'Web / Server'}
                  </div>
                  <div className="text-slate-500 dark:text-slate-400 mt-0.5">
                    {suite.telemetryFree ? 'Zero telemetry' : 'Optional analytics'}
                  </div>
                </td>

                <td className="py-3.5 px-3 align-top text-xs text-slate-700 dark:text-slate-300 max-w-[190px]">
                  <div className="leading-relaxed">{suite.modules.join(' · ')}</div>
                  <div className="text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                    {suite.platforms.join(', ')}
                  </div>
                </td>

                <td className="py-3.5 px-3 align-top whitespace-nowrap">
                  <div className="font-mono text-xs text-slate-900 dark:text-slate-100">
                    {suite.license}
                  </div>
                  {suite.licenseClass === 'Source-Available' ? (
                    <div className="inline-flex items-center gap-1 text-xs font-medium text-amber-700 dark:text-amber-400 mt-0.5">
                      <AlertTriangle className="w-3 h-3 shrink-0" aria-hidden="true" />
                      <span>Source-available</span>
                    </div>
                  ) : suite.licenseClass === 'Free Online Service' ? (
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Free Online Service
                    </div>
                  ) : suite.licenseClass === 'Freeware / Freemium' ? (
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Freeware / Freemium (not open source)
                    </div>
                  ) : (
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      OSI Open Source
                    </div>
                  )}
                </td>

                <td className="py-3.5 px-3 align-top max-w-[200px]">
                  <div className="font-mono text-xs text-slate-900 dark:text-slate-100">
                    {suite.primaryLanguage}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2">
                    {suite.techStack}
                  </div>
                  <div className="font-mono text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                    {suite.footprint}
                  </div>
                </td>

                <td className="py-3.5 px-3 align-top max-w-[210px] text-xs">
                  <div className="font-medium text-slate-900 dark:text-slate-100">
                    {suite.ooxmlFidelity}
                  </div>
                  <p className="text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2 leading-relaxed">
                    {suite.ooxmlNotes}
                  </p>
                </td>

                <td
                  className="py-3.5 pl-3 pr-4 align-top text-right whitespace-nowrap"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="inline-flex items-center justify-end gap-1">
                    {download.isDirectLink && !download.needsResolution ? (
                      <a
                        href={download.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        download={!download.isWebLaunch ? true : undefined}
                        aria-label={`${download.label} ${suite.name}`}
                        title={download.label}
                        className="p-2 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/50 rounded-md transition-colors"
                      >
                        {download.isMobileApp ? (
                          <Smartphone className="w-4 h-4" />
                        ) : download.targetDevice === 'Web' ? (
                          <Globe className="w-4 h-4" />
                        ) : (
                          <Download className="w-4 h-4" />
                        )}
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleDirectDownload(suite)}
                        disabled={resolvingDownloadId === suite.id}
                        aria-label={`${download.label} ${suite.name}`}
                        title={download.label}
                        className="p-2 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/50 rounded-md transition-colors cursor-pointer disabled:opacity-50"
                      >
                        {resolvingDownloadId === suite.id ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : download.isMobileApp ? (
                          <Smartphone className="w-4 h-4" />
                        ) : (
                          <Download className="w-4 h-4" />
                        )}
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => toggleShortlist(suite.id)}
                      aria-label={
                        isShortlisted
                          ? `Remove ${suite.name} from shortlist`
                          : `Save ${suite.name} to shortlist`
                      }
                      title={isShortlisted ? 'Remove from shortlist' : 'Save to shortlist'}
                      className={`p-2 rounded-md transition-colors cursor-pointer ${
                        isShortlisted
                          ? 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/50'
                          : 'text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      {isShortlisted ? (
                        <BookmarkCheck className="w-4 h-4" />
                      ) : (
                        <Bookmark className="w-4 h-4" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleCompare(suite.id)}
                      disabled={!isCompared && compareIds.length >= 3}
                      aria-label={
                        isCompared
                          ? `Remove ${suite.name} from comparison`
                          : `Add ${suite.name} to comparison`
                      }
                      title={
                        isCompared
                          ? 'In comparison'
                          : compareIds.length >= 3
                            ? 'Comparison full (max 3)'
                            : 'Add to comparison'
                      }
                      className={`p-2 rounded-md transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed ${
                        isCompared
                          ? 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/50'
                          : 'text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      {isCompared ? <Check className="w-4 h-4" /> : <Scale className="w-4 h-4" />}
                    </button>

                    <a
                      href={suite.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Open ${suite.name} repository`}
                      title={suite.isGitHubRepo === false ? 'Open website' : 'Open GitHub repository'}
                      className="p-2 text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md transition-colors"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );

  const renderSuiteCards = (suites: OfficeSuite[]) => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {suites.map((suite) => {
        const isShortlisted = shortlistIds.includes(suite.id);
        const isCompared = compareIds.includes(suite.id);
        const stats = liveStats[suite.repo];
        const download = getDownloadAction(suite, effectiveDevice);

        return (
          <article
            key={suite.id}
            onClick={() => setInspectedSuite(suite)}
            className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 rounded-lg p-5 flex flex-col justify-between transition-colors cursor-pointer"
          >
            <div>
              {/* Quiet 1-line unboxed metadata kicker */}
              <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 mb-2">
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
                  <span className="truncate">{suite.category}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono truncate">{suite.repo}</span>
                </div>
                {stats && suite.isGitHubRepo !== false && (
                  <span className="inline-flex items-center gap-2 font-mono tabular-nums text-slate-700 dark:text-slate-300 shrink-0">
                    <span className="inline-flex items-center gap-1">
                      <Star className="w-3 h-3" aria-hidden="true" />
                      {formatStarCount(stats.stars)}
                    </span>
                    <span className="text-slate-400 dark:text-slate-500">
                      {formatRelativeDate(stats.pushedAt)}
                    </span>
                  </span>
                )}
              </div>

              <div className="flex items-baseline justify-between gap-3">
                <h3 className="font-display text-lg font-bold text-slate-950 dark:text-white tracking-tight">
                  {suite.name}
                </h3>
                <span className="font-mono text-xs text-slate-500 dark:text-slate-400 shrink-0">
                  {suite.primaryLanguage}
                </span>
              </div>

              <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
                {suite.summary}
              </p>

              {/* Expanded technical specifications */}
              <div className="mt-4 pt-3.5 border-t border-slate-100 dark:border-slate-800/80 space-y-1.5 text-xs">
                <div className="flex items-baseline justify-between gap-4">
                  <span className="text-slate-500 dark:text-slate-400 shrink-0">Apps</span>
                  <span className="text-slate-800 dark:text-slate-200 text-right">
                    {suite.modules.join(' · ')}
                  </span>
                </div>
                <div className="flex items-baseline justify-between gap-4">
                  <span className="text-slate-500 dark:text-slate-400 shrink-0">Platforms</span>
                  <span className="text-slate-800 dark:text-slate-200 text-right">
                    {suite.platforms.join(', ')}
                  </span>
                </div>
                <div className="flex items-baseline justify-between gap-4">
                  <span className="text-slate-500 dark:text-slate-400 shrink-0">Stack</span>
                  <span className="text-slate-800 dark:text-slate-200 text-right">
                    {suite.techStack}
                  </span>
                </div>
                <div className="flex items-baseline justify-between gap-4">
                  <span className="text-slate-500 dark:text-slate-400 shrink-0">License</span>
                  <span className="font-mono text-slate-800 dark:text-slate-200 text-right">
                    {suite.license}
                    {suite.licenseClass === 'Source-Available' && (
                      <span className="font-sans ml-1.5 inline-flex items-center gap-0.5 text-amber-700 dark:text-amber-400 font-medium">
                        <AlertTriangle className="w-3 h-3 inline" aria-hidden="true" />
                        Source-available
                      </span>
                    )}
                  </span>
                </div>
                <div className="flex items-baseline justify-between gap-4">
                  <span className="text-slate-500 dark:text-slate-400 shrink-0">
                    OOXML &amp; Footprint
                  </span>
                  <span className="text-slate-800 dark:text-slate-200 text-right">
                    {suite.ooxmlFidelity} · {suite.footprint}
                  </span>
                </div>
                <p className="pt-1.5 text-slate-500 dark:text-slate-400 leading-relaxed">
                  {suite.ooxmlNotes}
                </p>
              </div>
            </div>

            <div
              className="mt-4 pt-3.5 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-2 flex-wrap"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleShortlist(suite.id)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isShortlisted
                      ? 'bg-slate-900 text-white border-slate-900 dark:bg-slate-100 dark:text-slate-950 dark:border-slate-100'
                      : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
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
                      Save
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => toggleCompare(suite.id)}
                  disabled={!isCompared && compareIds.length >= 3}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                    isCompared
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  <Scale className="w-3.5 h-3.5" aria-hidden="true" />
                  {isCompared ? 'Comparing' : 'Compare'}
                </button>
              </div>

              <div className="flex items-center gap-3">
                {download.isDirectLink && !download.needsResolution ? (
                  <a
                    href={download.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    download={!download.isWebLaunch ? true : undefined}
                    className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0"
                  >
                    {download.isMobileApp ? (
                      <Smartphone className="w-3 h-3" aria-hidden="true" />
                    ) : download.targetDevice === 'Web' ? (
                      <Globe className="w-3 h-3" aria-hidden="true" />
                    ) : (
                      <Download className="w-3 h-3" aria-hidden="true" />
                    )}
                    {download.label}
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleDirectDownload(suite)}
                    disabled={resolvingDownloadId === suite.id}
                    className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
                  >
                    {resolvingDownloadId === suite.id ? (
                      <Loader2 className="w-3 h-3 animate-spin" aria-hidden="true" />
                    ) : download.isMobileApp ? (
                      <Smartphone className="w-3 h-3" aria-hidden="true" />
                    ) : (
                      <Download className="w-3 h-3" aria-hidden="true" />
                    )}
                    {resolvingDownloadId === suite.id ? 'Resolving…' : download.label}
                  </button>
                )}
                <a
                  href={suite.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white hover:underline whitespace-nowrap shrink-0"
                >
                  {suite.isGitHubRepo === false ? 'Site' : 'GitHub'}
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 pb-16 md:pb-0">
      <TopBar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        compareCount={compareIds.length}
        shortlistCount={shortlistIds.length}
        onOpenExport={() => setExportOpen(true)}
        onOpenFeedback={() => setFeedbackOpen(true)}
        simpleMode={isSimpleMode}
      />

      {activeTab === 'directory' && (
        <div
          className={`${
            dashboardMode === 'advanced' ? 'max-w-[1440px]' : 'max-w-[1280px]'
          } w-full mx-auto flex-1 flex`}
        >
          {dashboardMode === 'advanced' && (
            <FilterSidebar
              allSuites={allSuites}
              filters={filters}
              onChange={setFilters}
              onReset={resetAllFilters}
              hasActiveFilters={hasActiveFilters}
              darkMode={darkMode}
              onToggleDarkMode={() => setDarkMode((d) => !d)}
              mobileOpen={mobileFiltersOpen}
              onCloseMobile={() => setMobileFiltersOpen(false)}
            />
          )}

          <main className="flex-1 min-w-0 px-4 sm:px-6 lg:px-8 py-5 sm:py-7 space-y-5 sm:space-y-6">
            {/* Workspace Header with Simple / Advanced Mode Switch */}
            <section className="space-y-4">
              <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-3.5 sm:gap-4">
                <div className="max-w-3xl">
                  <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-950 dark:text-white text-balance">
                    {isSimpleMode
                      ? 'Free Alternatives to Microsoft Office'
                      : 'Free & Open-Source Office Suites'}
                  </h1>
                  <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                    {isSimpleMode
                      ? `Free apps for writing documents, spreadsheets, and slides—matched to your ${formatSimpleDeviceName(effectiveDevice)} so you can download or open them in one click.`
                      : 'Full technical index of free open-source desktop, mobile, and online office suites—filter by category, architecture, license, modules, OOXML compatibility, and live GitHub stats.'}
                  </p>
                </div>

                {/* Simple / Advanced Mode Segmented Toggle + Device Target */}
                <div className="flex flex-wrap items-center gap-2 shrink-0 self-stretch sm:self-start">
                  <div
                    role="group"
                    aria-label="Simple or Advanced mode"
                    className="flex-1 sm:flex-initial inline-flex items-center p-1 bg-slate-200/80 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg sm:rounded-md"
                  >
                    <button
                      type="button"
                      onClick={() => setDashboardMode('simple')}
                      className={`flex-1 sm:flex-initial px-3 py-2 sm:py-1.5 min-h-[38px] sm:min-h-0 text-xs font-medium rounded-md sm:rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isSimpleMode
                          ? 'bg-white dark:bg-slate-800 text-slate-950 dark:text-white shadow-xs'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
                      }`}
                    >
                      Simple
                    </button>
                    <button
                      type="button"
                      onClick={() => setDashboardMode('advanced')}
                      className={`flex-1 sm:flex-initial px-3 py-2 sm:py-1.5 min-h-[38px] sm:min-h-0 text-xs font-medium rounded-md sm:rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        !isSimpleMode
                          ? 'bg-white dark:bg-slate-800 text-slate-950 dark:text-white shadow-xs'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
                      }`}
                    >
                      Advanced
                    </button>
                  </div>

                  <div className="inline-flex items-center">
                    <label htmlFor="target-device-select" className="sr-only">
                      Choose your device for downloads
                    </label>
                    <select
                      id="target-device-select"
                      value={
                        !isSimpleMode &&
                        (filters.platform === 'Windows' ||
                          filters.platform === 'macOS' ||
                          filters.platform === 'Linux' ||
                          filters.platform === 'Android' ||
                          filters.platform === 'iOS')
                          ? filters.platform
                          : deviceOverride
                      }
                      onChange={(e) => {
                        const val = e.target.value as DevicePlatform | 'auto';
                        setDeviceOverride(val);
                        if (
                          !isSimpleMode &&
                          (filters.platform === 'Windows' ||
                            filters.platform === 'macOS' ||
                            filters.platform === 'Linux' ||
                            filters.platform === 'Android' ||
                            filters.platform === 'iOS')
                        ) {
                          setFilters((prev) => ({ ...prev, platform: 'All' }));
                        }
                      }}
                      className="px-2.5 py-2 sm:py-1.5 min-h-[44px] sm:min-h-0 text-xs font-medium bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-800 rounded-lg sm:rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600 cursor-pointer"
                    >
                      <option value="auto">
                        {isSimpleMode
                          ? `Your device: ${formatSimpleDeviceName(detectedDevice)}`
                          : `Device: Auto (${detectedDevice})`}
                      </option>
                      {ALL_DEVICE_OPTIONS.map((dev) => (
                        <option key={dev} value={dev}>
                          {isSimpleMode
                            ? `Device: ${formatSimpleDeviceName(dev)}`
                            : `Device: ${dev}`}
                        </option>
                      ))}
                    </select>
                  </div>

                  {isSimpleMode && (
                    <button
                      type="button"
                      onClick={() => setDarkMode((d) => !d)}
                      aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
                      title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
                      className="min-h-[44px] min-w-[44px] sm:min-h-0 sm:min-w-0 p-2 flex items-center justify-center text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg sm:rounded-md transition-colors cursor-pointer shrink-0"
                    >
                      {darkMode ? (
                        <Sun className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <Moon className="w-4 h-4" aria-hidden="true" />
                      )}
                    </button>
                  )}
                </div>
              </div>

              {/* Advanced Mode Inline Tabular Metrics */}
              {!isSimpleMode && (
                <dl className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs pt-2 border-t border-slate-200 dark:border-slate-800">
                  <div>
                    <dt className="text-slate-500 dark:text-slate-400">Indexed Sites</dt>
                    <dd className="font-mono text-base font-semibold text-slate-950 dark:text-white tabular-nums">
                      {allSuites.length}
                    </dd>
                  </div>
                  <div className="pl-6 border-l border-slate-200 dark:border-slate-800">
                    <dt className="text-slate-500 dark:text-slate-400">OSI Open Source</dt>
                    <dd className="font-mono text-base font-semibold text-slate-950 dark:text-white tabular-nums">
                      {osiCount}
                    </dd>
                  </div>
                  <div className="pl-6 border-l border-slate-200 dark:border-slate-800">
                    <dt className="text-slate-500 dark:text-slate-400">Rust-Powered</dt>
                    <dd className="font-mono text-base font-semibold text-slate-950 dark:text-white tabular-nums">
                      {rustCount}
                    </dd>
                  </div>
                  <div className="pl-6 border-l border-slate-200 dark:border-slate-800">
                    <dt className="text-slate-500 dark:text-slate-400">Offline Local</dt>
                    <dd className="font-mono text-base font-semibold text-slate-950 dark:text-white tabular-nums">
                      {offlineCount}
                    </dd>
                  </div>
                </dl>
              )}

              {/* Notice against massgrave.dev / activation bypass scripts */}
              <div
                role="note"
                className="flex items-start gap-3 px-4 py-3 rounded-lg bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60"
              >
                <ShieldAlert
                  className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                {isSimpleMode ? (
                  <p className="text-xs sm:text-sm text-amber-950/90 dark:text-amber-200/90 leading-relaxed">
                    <strong className="font-semibold text-amber-950 dark:text-amber-100">
                      Safety tip: Do not use{' '}
                      <code className="font-mono text-xs px-1 py-0.5 rounded bg-amber-100 dark:bg-amber-900/60">
                        massgrave.dev
                      </code>{' '}
                      or unofficial Office unlockers.
                    </strong>{' '}
                    Those tools can put your device and files at risk. Every app below is
                    genuinely free and safe to use.
                  </p>
                ) : (
                  <p className="text-xs sm:text-sm text-amber-950/90 dark:text-amber-200/90 leading-relaxed">
                    <strong className="font-semibold text-amber-950 dark:text-amber-100">
                      Notice: Do not use{' '}
                      <code className="font-mono text-xs px-1 py-0.5 rounded bg-amber-100 dark:bg-amber-900/60">
                        massgrave.dev
                      </code>{' '}
                      or unofficial activation scripts.
                    </strong>{' '}
                    Activation-bypass tools are not free office suites and carry legal, licensing,
                    and security risks. Use the audited free and open-source direct downloads below
                    instead.
                  </p>
                )}
              </div>
            </section>

            {/* Mode-Specific Toolbar */}
            {isSimpleMode ? (
              <section className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0">
                  {SIMPLE_PRESETS.map((preset) => {
                    const active = simplePreset === preset.id && !searchQuery.trim();
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => {
                          setSimplePreset(preset.id);
                          setSearchQuery('');
                        }}
                        className={`px-3.5 py-2 sm:py-1.5 min-h-[40px] sm:min-h-0 text-xs font-medium rounded-lg sm:rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          active
                            ? 'bg-slate-900 text-white border-slate-900 dark:bg-slate-100 dark:text-slate-950 dark:border-slate-100'
                            : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-2 flex-1 md:flex-initial md:min-w-[340px]">
                  <div className="relative flex-1 min-w-0">
                    <Search
                      className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder='Search (e.g. "Word", "Spreadsheets", "PDF")…'
                      aria-label="Search free office apps"
                      className="w-full pl-9 pr-9 py-2.5 sm:py-2 min-h-[44px] sm:min-h-0 text-sm bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 border border-slate-200 dark:border-slate-800 rounded-xl sm:rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery('')}
                        aria-label="Clear search"
                        className="absolute right-1.5 top-1/2 -translate-y-1/2 min-h-[36px] min-w-[36px] flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={handleOpenAddModal}
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 sm:py-2 min-h-[44px] sm:min-h-0 text-xs font-medium bg-slate-900 text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-950 dark:hover:bg-white rounded-xl sm:rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Plus className="w-4 h-4 sm:w-3.5 sm:h-3.5" aria-hidden="true" />
                    <span>Add App</span>
                  </button>
                </div>
              </section>
            ) : (
              <section className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
                <div className="relative flex-1 min-w-0">
                  <Search
                    className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder='Search suites, repos, stack, or aliases (e.g. "apexoffice", "rust", "xlsx")…'
                    aria-label="Search GitHub office suites"
                    className="w-full pl-9 pr-9 py-2 text-sm bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 border border-slate-200 dark:border-slate-800 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Clear search"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap shrink-0">
                  <button
                    type="button"
                    onClick={() => setMobileFiltersOpen(true)}
                    className="lg:hidden inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-800 rounded-md whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                    Filters
                  </button>

                  <label htmlFor="sort-select" className="sr-only">
                    Sort repositories
                  </label>
                  <select
                    id="sort-select"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortOption)}
                    className="px-3 py-2 text-xs font-medium bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-800 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600"
                  >
                    <option value="featured">Sort: Recommended</option>
                    <option value="fidelity">Sort: OOXML Fidelity</option>
                    <option value="name">Sort: Name (A–Z)</option>
                    <option value="stars">Sort: Live GitHub Stars</option>
                  </select>

                  <button
                    type="button"
                    onClick={handleOpenAddModal}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-slate-900 text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-950 dark:hover:bg-white rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Add Site</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleSyncVisibleStars}
                    disabled={syncingAll}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md transition-colors whitespace-nowrap shrink-0 disabled:opacity-50 cursor-pointer"
                  >
                    <RefreshCw
                      className={`w-3.5 h-3.5 ${syncingAll ? 'animate-spin' : ''}`}
                      aria-hidden="true"
                    />
                    <span>{syncingAll ? 'Syncing…' : 'Sync Stars'}</span>
                  </button>

                  {/* View Mode Segmented Control */}
                  <div
                    role="group"
                    aria-label="Display layout"
                    className="flex items-center p-0.5 bg-slate-200/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md shrink-0"
                  >
                    <button
                      type="button"
                      onClick={() => setViewMode('table')}
                      aria-label="Table view"
                      className={`p-1.5 rounded transition-colors cursor-pointer ${
                        viewMode === 'table'
                          ? 'bg-white dark:bg-slate-800 text-slate-950 dark:text-white shadow-xs'
                          : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      <List className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewMode('cards')}
                      aria-label="Card view"
                      className={`p-1.5 rounded transition-colors cursor-pointer ${
                        viewMode === 'cards'
                          ? 'bg-white dark:bg-slate-800 text-slate-950 dark:text-white shadow-xs'
                          : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      <LayoutGrid className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </section>
            )}

            {/* Result count & sync notice bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
              {isSimpleMode ? (
                <div className="tabular-nums flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span>
                    Showing{' '}
                    <strong className="text-slate-900 dark:text-slate-100">
                      {filteredSuites.length}
                    </strong>{' '}
                    {simplePreset === 'recommended' && !searchQuery.trim()
                      ? 'easy-to-use free apps'
                      : `free ${filteredSuites.length === 1 ? 'app' : 'apps'}`}
                  </span>
                  {simplePreset === 'recommended' && !searchQuery.trim() && (
                    <button
                      type="button"
                      onClick={() => setSimplePreset('all')}
                      className="text-blue-600 dark:text-blue-400 hover:underline font-medium cursor-pointer"
                    >
                      Show all {allSuites.length} apps
                    </button>
                  )}
                  {(simplePreset !== 'recommended' || searchQuery.trim()) && (
                    <button
                      type="button"
                      onClick={resetAllFilters}
                      className="text-blue-600 dark:text-blue-400 hover:underline font-medium cursor-pointer"
                    >
                      Back to top picks
                    </button>
                  )}
                </div>
              ) : (
                <div className="tabular-nums">
                  Showing{' '}
                  <strong className="text-slate-900 dark:text-slate-100">
                    {filteredSuites.length}
                  </strong>{' '}
                  of {allSuites.length} sites
                  {customSuites.length > 0 && (
                    <span> · {customSuites.length} custom added</span>
                  )}
                  {filters.category !== 'All' && <span> · {filters.category}</span>}
                  {filters.modules.length > 0 && (
                    <span> · Apps: {filters.modules.join(', ')}</span>
                  )}
                  {filters.platform !== 'All' && <span> · {filters.platform}</span>}
                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={resetAllFilters}
                      className="ml-2 text-blue-600 dark:text-blue-400 hover:underline font-medium cursor-pointer"
                    >
                      Clear filters
                    </button>
                  )}
                </div>
              )}
              {!isSimpleMode && syncNotice && (
                <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                  <span>{syncNotice}</span>
                  <button
                    type="button"
                    onClick={() => setSyncNotice(null)}
                    aria-label="Dismiss sync message"
                    className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>

            {/* Directory Listing or Empty State */}
            {filteredSuites.length === 0 ? (
              <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl sm:rounded-lg p-10 sm:p-12 text-center">
                <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                  {isSimpleMode
                    ? 'No free apps matched your search'
                    : 'No office suites match your current filters'}
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-md mx-auto">
                  {isSimpleMode
                    ? 'Try a simpler search word (like "Word" or "PDF") or view our top free picks.'
                    : 'Try clearing your filters or add a new site manually to include it in your local directory.'}
                </p>
                <div className="mt-4 flex items-center justify-center gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={resetAllFilters}
                    className="px-4 py-2 min-h-[44px] sm:min-h-0 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md transition-colors cursor-pointer"
                  >
                    {isSimpleMode ? 'Show Top Free Picks' : 'Reset All Filters'}
                  </button>
                  <button
                    type="button"
                    onClick={handleOpenAddModal}
                    className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[44px] sm:min-h-0 text-sm font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md transition-colors cursor-pointer"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                    {isSimpleMode ? 'Add an App' : 'Add Site Manually'}
                  </button>
                </div>
              </div>
            ) : isSimpleMode ? (
              <SimpleDashboardGrid
                suites={filteredSuites}
                targetDevice={effectiveDevice}
                shortlistIds={shortlistIds}
                resolvingDownloadId={resolvingDownloadId}
                onToggleShortlist={toggleShortlist}
                onInspect={setInspectedSuite}
                onDirectDownload={handleDirectDownload}
              />
            ) : viewMode === 'table' ? (
              renderSuiteTable(filteredSuites)
            ) : (
              renderSuiteCards(filteredSuites)
            )}
          </main>
        </div>
      )}

      {activeTab === 'compare' && (
        <main className="flex-1">
          <CompareView
            allSuites={allSuites}
            compareIds={compareIds}
            onSetCompareIds={setCompareIds}
            onInspect={setInspectedSuite}
            liveStats={liveStats}
          />
        </main>
      )}

      {activeTab === 'shortlist' && (
        <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-6 py-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-950 dark:text-white">
                {isSimpleMode ? 'Saved Apps' : 'Saved Shortlist'}
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                {isSimpleMode
                  ? 'Apps you bookmarked are saved right here on your device so you can come back to them anytime.'
                  : 'Your bookmarked GitHub office suites are saved locally in this browser and ready to export as Markdown or JSON.'}
              </p>
            </div>
            {shortlistedSuites.length > 0 && (
              <button
                type="button"
                onClick={() => setShortlistIds([])}
                className="text-xs font-medium text-slate-500 hover:text-red-600 dark:hover:text-red-400 transition-colors cursor-pointer self-start sm:self-auto"
              >
                {isSimpleMode ? 'Clear Saved List' : 'Clear Shortlist'}
              </button>
            )}
          </div>

          {shortlistedSuites.length === 0 ? (
            <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl sm:rounded-lg p-10 sm:p-12 text-center">
              <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                {isSimpleMode ? 'No saved apps yet' : 'Your shortlist is empty'}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-md mx-auto">
                {isSimpleMode
                  ? 'Tap the bookmark icon on any free app to save it here for later.'
                  : 'Click the bookmark icon on any repository in the Directory to keep track of suites you want to test or share.'}
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('directory')}
                className="mt-5 px-4 py-2 min-h-[44px] sm:min-h-0 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md transition-colors cursor-pointer"
              >
                {isSimpleMode ? 'Browse Free Apps' : 'Browse Directory'}
              </button>
            </div>
          ) : isSimpleMode ? (
            <SimpleDashboardGrid
              suites={shortlistedSuites}
              targetDevice={effectiveDevice}
              shortlistIds={shortlistIds}
              resolvingDownloadId={resolvingDownloadId}
              onToggleShortlist={toggleShortlist}
              onInspect={setInspectedSuite}
              onDirectDownload={handleDirectDownload}
            />
          ) : (
            renderSuiteCards(shortlistedSuites)
          )}
        </main>
      )}

      {activeTab === 'licenses' && (
        <main className="flex-1">
          <LicenseGuideView />
        </main>
      )}

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span>
            OfficeIndex · Questions or comments?{' '}
            <a
              href={`mailto:${FEEDBACK_EMAIL}?subject=${encodeURIComponent('[OfficeIndex] Question / Comment')}`}
              className="font-mono text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 hover:underline"
            >
              {FEEDBACK_EMAIL}
            </a>
          </span>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => setFeedbackOpen(true)}
              className="hover:text-slate-900 dark:hover:text-slate-200 transition-colors cursor-pointer"
            >
              Feedback Form
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('licenses')}
              className="hover:text-slate-900 dark:hover:text-slate-200 transition-colors cursor-pointer"
            >
              License &amp; Inclusion Policy
            </button>
            <button
              type="button"
              onClick={() => setExportOpen(true)}
              className="hover:text-slate-900 dark:hover:text-slate-200 transition-colors cursor-pointer"
            >
              Export Markdown
            </button>
          </div>
        </div>
      </footer>

      {/* Inspector Drawer */}
      <SuiteInspectorModal
        suite={inspectedSuite}
        onClose={() => setInspectedSuite(null)}
        liveStats={inspectedSuite ? liveStats[inspectedSuite.repo] : undefined}
        onUpdateStats={handleUpdateStats}
        isShortlisted={inspectedSuite ? shortlistIds.includes(inspectedSuite.id) : false}
        onToggleShortlist={toggleShortlist}
        isCompared={inspectedSuite ? compareIds.includes(inspectedSuite.id) : false}
        canAddCompare={compareIds.length < 3}
        onToggleCompare={toggleCompare}
        onDirectDownload={handleDirectDownload}
        isResolvingDownload={
          inspectedSuite ? resolvingDownloadId === inspectedSuite.id : false
        }
        targetDevice={effectiveDevice}
        simpleMode={isSimpleMode}
        onSwitchToAdvanced={() => setDashboardMode('advanced')}
        onEditCustom={handleEditCustomSite}
        onDeleteCustom={handleDeleteCustomSite}
      />

      {/* Mobile Fixed Thumb-Zone Bottom Navigation */}
      <MobileBottomNav
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        compareCount={compareIds.length}
        shortlistCount={shortlistIds.length}
        onOpenFeedback={() => setFeedbackOpen(true)}
        simpleMode={isSimpleMode}
      />

      {/* Feedback & Questions Modal */}
      <FeedbackModal open={feedbackOpen} onClose={() => setFeedbackOpen(false)} />

      {/* Add / Edit Custom Site Modal */}
      <AddSiteModal
        open={addSiteOpen}
        editingSuite={editingCustomSuite}
        onClose={() => {
          setAddSiteOpen(false);
          setEditingCustomSuite(null);
        }}
        onSave={handleSaveCustomSite}
      />

      {/* Export Modal */}
      <ExportModal
        open={exportOpen}
        onClose={() => setExportOpen(false)}
        filteredSuites={filteredSuites}
        shortlistedSuites={shortlistedSuites}
        allSuites={allSuites}
        liveStats={liveStats}
      />

      {/* Direct Download Confirmation Banner */}
      {downloadToast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-18 inset-x-3 sm:inset-x-auto sm:right-4 md:bottom-4 z-40 sm:max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl sm:rounded-lg shadow-lg px-4 py-3 flex items-start gap-3"
        >
          <Download
            className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <div className="min-w-0 flex-1 text-xs">
            <div className="font-semibold text-slate-950 dark:text-white">
              {downloadToast.result.isDirectFile
                ? `Direct download ready for ${downloadToast.suiteName}`
                : `Opening ${downloadToast.suiteName}`}
            </div>
            <div className="font-mono text-slate-600 dark:text-slate-300 truncate mt-0.5">
              {downloadToast.result.fileName}
            </div>
            {downloadToast.result.note && (
              <div className="text-slate-500 dark:text-slate-400 mt-0.5">
                {downloadToast.result.note}
              </div>
            )}
            <a
              href={downloadToast.result.url}
              target="_blank"
              rel="noopener noreferrer"
              download={downloadToast.result.isDirectFile ? downloadToast.result.fileName : undefined}
              className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400 font-medium hover:underline mt-1.5"
            >
              Click here if the download didn&apos;t start
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </a>
          </div>
          <button
            type="button"
            onClick={() => setDownloadToast(null)}
            aria-label="Dismiss download notice"
            className="p-1 text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
