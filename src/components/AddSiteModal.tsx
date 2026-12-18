import React, { useEffect, useState } from 'react';
import { Download, Loader2, X } from 'lucide-react';
import {
  ALL_CATEGORIES,
  ALL_MODULES,
  ALL_PLATFORMS,
  AppModule,
  LicenseClass,
  OfficeSuite,
  OoxmlFidelity,
  Platform,
  SuiteCategory,
} from '../data/officeSuites';
import {
  extractDisplayHost,
  extractGitHubRepoSlug,
  normalizeSafeUrl,
} from '../utils/github';

interface AddSiteModalProps {
  open: boolean;
  editingSuite: OfficeSuite | null;
  onClose: () => void;
  onSave: (suite: OfficeSuite) => void;
}

const FIDELITY_OPTIONS: OoxmlFidelity[] = [
  'High',
  'Good',
  'Basic',
  'N/A (Markdown/Blocks)',
];

export const AddSiteModal: React.FC<AddSiteModalProps> = ({
  open,
  editingSuite,
  onClose,
  onSave,
}) => {
  const [name, setName] = useState('');
  const [urlInput, setUrlInput] = useState('');
  const [directDownloadUrl, setDirectDownloadUrl] = useState('');
  const [tagline, setTagline] = useState('');
  const [category, setCategory] = useState<SuiteCategory>('Custom');
  const [license, setLicense] = useState('Free / Open Source');
  const [licenseClass, setLicenseClass] = useState<LicenseClass>('OSI Open Source');
  const [primaryLanguage, setPrimaryLanguage] = useState('Web / Native');
  const [footprint, setFootprint] = useState('Varies');
  const [ooxmlFidelity, setOoxmlFidelity] = useState<OoxmlFidelity>('Good');
  const [modules, setModules] = useState<AppModule[]>(['Docs', 'Sheets', 'Slides']);
  const [platforms, setPlatforms] = useState<Platform[]>(['Windows', 'Web']);
  const [offlineCapable, setOfflineCapable] = useState(true);
  const [pinnedTop, setPinnedTop] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [fetchingGh, setFetchingGh] = useState(false);
  const [ghHint, setGhHint] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setGhHint(null);
    setFetchingGh(false);

    if (editingSuite) {
      setName(editingSuite.name);
      setUrlInput(editingSuite.githubUrl);
      setDirectDownloadUrl(editingSuite.directDownloads?.Windows ?? '');
      setTagline(editingSuite.tagline);
      setCategory(editingSuite.category);
      setLicense(editingSuite.license);
      setLicenseClass(editingSuite.licenseClass);
      setPrimaryLanguage(editingSuite.primaryLanguage);
      setFootprint(editingSuite.footprint);
      setOoxmlFidelity(editingSuite.ooxmlFidelity);
      setModules(editingSuite.modules);
      setPlatforms(editingSuite.platforms);
      setOfflineCapable(editingSuite.offlineCapable);
      setPinnedTop(Boolean(editingSuite.pinnedTop));
    } else {
      setName('');
      setUrlInput('');
      setDirectDownloadUrl('');
      setTagline('');
      setCategory('Custom');
      setLicense('Free / Open Source');
      setLicenseClass('OSI Open Source');
      setPrimaryLanguage('Web / Native');
      setFootprint('Varies');
      setOoxmlFidelity('Good');
      setModules(['Docs', 'Sheets', 'Slides']);
      setPlatforms(['Windows', 'Web']);
      setOfflineCapable(true);
      setPinnedTop(false);
    }
  }, [open, editingSuite]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const detectedSlug = extractGitHubRepoSlug(urlInput);

  const toggleModule = (mod: AppModule) => {
    setModules((prev) =>
      prev.includes(mod) ? prev.filter((m) => m !== mod) : [...prev, mod]
    );
  };

  const togglePlatform = (plat: Platform) => {
    setPlatforms((prev) =>
      prev.includes(plat) ? prev.filter((p) => p !== plat) : [...prev, plat]
    );
  };

  const handleAutoFillGitHub = async () => {
    if (!detectedSlug || fetchingGh) return;
    setFetchingGh(true);
    setGhHint(null);
    setError(null);
    try {
      const res = await fetch(`https://api.github.com/repos/${detectedSlug}`, {
        headers: { Accept: 'application/vnd.github+json' },
      });
      if (!res.ok) {
        setGhHint(
          res.status === 403 || res.status === 429
            ? 'GitHub rate limit reached. You can still save manually.'
            : `Could not fetch ${detectedSlug} (${res.status}).`
        );
        setFetchingGh(false);
        return;
      }
      const json = await res.json();
      if (typeof json.name === 'string' && !name.trim()) {
        setName(json.name);
      }
      if (typeof json.description === 'string' && json.description.trim()) {
        setTagline(json.description.trim());
      }
      if (typeof json.language === 'string' && json.language.trim()) {
        setPrimaryLanguage(json.language.trim());
      }
      if (json.license?.spdx_id && json.license.spdx_id !== 'NOASSERTION') {
        setLicense(json.license.spdx_id);
        setLicenseClass('OSI Open Source');
      }
      setGhHint(`Loaded metadata from github.com/${detectedSlug}.`);
    } catch {
      setGhHint('Unable to reach GitHub API. You can still fill fields manually.');
    } finally {
      setFetchingGh(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedName = name.trim();
    if (!trimmedName) {
      setError('Enter a name for the site or office suite.');
      return;
    }

    const slug = extractGitHubRepoSlug(urlInput);
    const resolvedUrl = slug
      ? `https://github.com/${slug}`
      : normalizeSafeUrl(urlInput);

    if (!resolvedUrl) {
      setError('Enter a valid website URL (e.g. https://example.com) or GitHub owner/repo.');
      return;
    }

    const normalizedDirect = directDownloadUrl.trim()
      ? normalizeSafeUrl(directDownloadUrl)
      : null;

    if (directDownloadUrl.trim() && !normalizedDirect) {
      setError('Direct download URL must be a valid http:// or https:// link.');
      return;
    }

    const isGitHubRepo = Boolean(slug);
    const displayRepo = slug ?? extractDisplayHost(resolvedUrl);
    const cleanTagline =
      tagline.trim() || `Manually added resource (${displayRepo}).`;

    const savedSuite: OfficeSuite = {
      id: editingSuite?.id ?? `custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: trimmedName,
      repo: displayRepo,
      githubUrl: resolvedUrl,
      releasesUrl: normalizedDirect ?? (isGitHubRepo ? `${resolvedUrl}/releases` : resolvedUrl),
      homepageUrl: isGitHubRepo ? undefined : resolvedUrl,
      directDownloads: normalizedDirect
        ? {
            Windows: normalizedDirect,
            macOS: normalizedDirect,
            Linux: normalizedDirect,
            ...(platforms.includes('Android') ? { Android: normalizedDirect } : {}),
            ...(platforms.includes('iOS') ? { iOS: normalizedDirect } : {}),
          }
        : undefined,
      category,
      tagline: cleanTagline,
      summary: cleanTagline,
      license: license.trim() || 'Custom / Unspecified',
      licenseClass,
      primaryLanguage: primaryLanguage.trim() || 'N/A',
      techStack: primaryLanguage.trim() || 'User-submitted site',
      platforms: platforms.length > 0 ? platforms : ['Web'],
      modules: modules.length > 0 ? modules : ['Docs'],
      ooxmlFidelity,
      ooxmlNotes: 'User-added entry.',
      offlineCapable,
      telemetryFree: true,
      footprint: footprint.trim() || 'Varies',
      highlights: ['Added manually to your local OfficeIndex directory.'],
      caveats: ['Verify licensing and downloads directly on the linked site.'],
      isCustom: true,
      pinnedTop,
      isGitHubRepo,
    };

    onSave(savedSuite);
    onClose();
  };

  const categoryChoices: SuiteCategory[] = ['Custom', ...ALL_CATEGORIES.filter((c) => c !== 'Custom')];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-site-modal-title"
    >
      <div
        className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full sm:max-w-xl bg-white dark:bg-slate-950 border-t sm:border border-slate-200 dark:border-slate-800 rounded-t-2xl sm:rounded-lg overflow-hidden flex flex-col max-h-[92dvh] sm:max-h-[90vh] pb-safe">
        <div className="sm:hidden flex justify-center pt-2.5 pb-1 shrink-0" aria-hidden="true">
          <div className="w-10 h-1.5 rounded-full bg-slate-300 dark:bg-slate-700" />
        </div>
        <div className="px-5 py-3.5 sm:py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
          <div>
            <h2
              id="add-site-modal-title"
              className="font-display text-lg font-bold text-slate-950 dark:text-white"
            >
              {editingSuite ? 'Edit Custom Site' : 'Add Site Manually'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Saved locally in your browser and included in search, compare, and exports.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 text-slate-500 hover:text-slate-900 dark:hover:text-white rounded cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {error && (
            <div className="p-3 text-xs font-medium text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 rounded-md">
              {error}
            </div>
          )}

          {/* URL or GitHub repo */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <label
                htmlFor="site-url-input"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Website URL or GitHub Repo *
              </label>
              {detectedSlug && (
                <button
                  type="button"
                  onClick={handleAutoFillGitHub}
                  disabled={fetchingGh}
                  className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline disabled:opacity-50 cursor-pointer"
                >
                  {fetchingGh ? (
                    <Loader2 className="w-3 h-3 animate-spin" aria-hidden="true" />
                  ) : (
                    <Download className="w-3 h-3" aria-hidden="true" />
                  )}
                  Auto-fill from GitHub
                </button>
              )}
            </div>
            <input
              id="site-url-input"
              type="text"
              required
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="https://example.com or github.com/owner/repo"
              className="w-full px-3 py-2 text-sm font-mono bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 border border-slate-200 dark:border-slate-800 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
            {ghHint && (
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{ghHint}</p>
            )}
          </div>

          {/* Optional Direct Download URL */}
          <div>
            <label
              htmlFor="site-direct-download-input"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Direct Download URL (optional)
            </label>
            <input
              id="site-direct-download-input"
              type="text"
              value={directDownloadUrl}
              onChange={(e) => setDirectDownloadUrl(e.target.value)}
              placeholder="https://example.com/downloads/installer.exe"
              className="w-full px-3 py-2 text-sm font-mono bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 border border-slate-200 dark:border-slate-800 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          {/* Name & Category */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="site-name-input"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Name *
              </label>
              <input
                id="site-name-input"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. FreeOffice, SoftMaker, etc."
                className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 border border-slate-200 dark:border-slate-800 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label
                htmlFor="site-category-select"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Category
              </label>
              <select
                id="site-category-select"
                value={category}
                onChange={(e) => setCategory(e.target.value as SuiteCategory)}
                className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-800 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                {categoryChoices.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Description */}
          <div>
            <label
              htmlFor="site-tagline-input"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Description / Notes
            </label>
            <textarea
              id="site-tagline-input"
              rows={2}
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              placeholder="Short summary of what this site or office suite offers…"
              className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 border border-slate-200 dark:border-slate-800 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600 resize-none"
            />
          </div>

          {/* License & Stack */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label
                htmlFor="site-license-input"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                License
              </label>
              <input
                id="site-license-input"
                type="text"
                value={license}
                onChange={(e) => setLicense(e.target.value)}
                placeholder="MIT, Freeware…"
                className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-800 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label
                htmlFor="site-license-class"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                License Class
              </label>
              <select
                id="site-license-class"
                value={licenseClass}
                onChange={(e) => setLicenseClass(e.target.value as LicenseClass)}
                className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-800 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                <option value="OSI Open Source">OSI Open Source</option>
                <option value="Free Online Service">Free Online Service</option>
                <option value="Source-Available">Source-Available / Other</option>
                <option value="Freeware / Freemium">Freeware / Freemium</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="site-ooxml-select"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                OOXML Fidelity
              </label>
              <select
                id="site-ooxml-select"
                value={ooxmlFidelity}
                onChange={(e) => setOoxmlFidelity(e.target.value as OoxmlFidelity)}
                className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-800 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                {FIDELITY_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="site-lang-input"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Tech Stack / Language
              </label>
              <input
                id="site-lang-input"
                type="text"
                value={primaryLanguage}
                onChange={(e) => setPrimaryLanguage(e.target.value)}
                placeholder="Rust, C++, Web…"
                className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-800 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label
                htmlFor="site-footprint-input"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Footprint / Size
              </label>
              <input
                id="site-footprint-input"
                type="text"
                value={footprint}
                onChange={(e) => setFootprint(e.target.value)}
                placeholder="~80 MB, Browser-based…"
                className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-800 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          </div>

          {/* Modules */}
          <div>
            <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Included Apps
            </span>
            <div className="flex flex-wrap gap-1.5">
              {ALL_MODULES.map((mod) => {
                const active = modules.includes(mod);
                return (
                  <button
                    key={mod}
                    type="button"
                    onClick={() => toggleModule(mod)}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    {mod}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Platforms */}
          <div>
            <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Platforms
            </span>
            <div className="flex flex-wrap gap-1.5">
              {ALL_PLATFORMS.map((plat) => {
                const active = platforms.includes(plat);
                return (
                  <button
                    key={plat}
                    type="button"
                    onClick={() => togglePlatform(plat)}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-slate-900 text-white border-slate-900 dark:bg-slate-100 dark:text-slate-950 dark:border-slate-100'
                        : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    {plat}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Toggles */}
          <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-6">
            <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={pinnedTop}
                onChange={(e) => setPinnedTop(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 dark:border-slate-700 text-blue-600 focus:ring-blue-600"
              />
              <span>Pin to top of directory</span>
            </label>

            <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={offlineCapable}
                onChange={(e) => setOfflineCapable(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 dark:border-slate-700 text-blue-600 focus:ring-blue-600"
              />
              <span>Offline-capable locally</span>
            </label>
          </div>

          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {editingSuite ? 'Save Changes' : 'Add to Directory'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
