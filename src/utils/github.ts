import { OfficeSuite } from '../data/officeSuites';

export interface LiveRepoStats {
  stars: number;
  forks: number;
  openIssues: number;
  pushedAt: string;
  defaultBranch: string;
  licenseName?: string;
  archived: boolean;
  fetchedAt: number;
}

const CACHE_KEY = 'officeindex_gh_cache_v1';
const CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes

function readCache(): Record<string, LiveRepoStats> {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, LiveRepoStats>;
  } catch {
    return {};
  }
}

function writeCache(cache: Record<string, LiveRepoStats>): void {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
  } catch {
    // Ignore storage quota issues
  }
}

export function getCachedRepoStats(repo: string): LiveRepoStats | null {
  const cache = readCache();
  const entry = cache[repo];
  if (!entry) return null;
  if (Date.now() - entry.fetchedAt > CACHE_TTL_MS) return null;
  return entry;
}

export function getAllCachedStats(): Record<string, LiveRepoStats> {
  const cache = readCache();
  const now = Date.now();
  const valid: Record<string, LiveRepoStats> = {};
  for (const [k, v] of Object.entries(cache)) {
    if (now - v.fetchedAt <= CACHE_TTL_MS) {
      valid[k] = v;
    }
  }
  return valid;
}

export async function fetchLiveRepoStats(
  repo: string,
  signal?: AbortSignal
): Promise<{ data?: LiveRepoStats; error?: string; rateLimited?: boolean }> {
  const cached = getCachedRepoStats(repo);
  if (cached) {
    return { data: cached };
  }

  try {
    const res = await fetch(`https://api.github.com/repos/${repo}`, {
      headers: {
        Accept: 'application/vnd.github+json',
      },
      signal,
    });

    if (res.status === 403 || res.status === 429) {
      return {
        rateLimited: true,
        error: 'GitHub public API rate limit reached (60 requests/hr). Curated specs remain available.',
      };
    }

    if (res.status === 404) {
      return {
        error: `Repository ${repo} returned 404 from GitHub API.`,
      };
    }

    if (!res.ok) {
      return {
        error: `GitHub API returned status ${res.status}.`,
      };
    }

    const json = await res.json();
    const stats: LiveRepoStats = {
      stars: typeof json.stargazers_count === 'number' ? json.stargazers_count : 0,
      forks: typeof json.forks_count === 'number' ? json.forks_count : 0,
      openIssues: typeof json.open_issues_count === 'number' ? json.open_issues_count : 0,
      pushedAt: typeof json.pushed_at === 'string' ? json.pushed_at : '',
      defaultBranch: typeof json.default_branch === 'string' ? json.default_branch : 'main',
      licenseName: json.license?.spdx_id && json.license.spdx_id !== 'NOASSERTION' ? json.license.spdx_id : undefined,
      archived: Boolean(json.archived),
      fetchedAt: Date.now(),
    };

    const cache = readCache();
    cache[repo] = stats;
    writeCache(cache);
    return { data: stats };
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      return { error: 'Request cancelled.' };
    }
    return { error: 'Unable to reach GitHub API from this network.' };
  }
}

export function formatStarCount(count: number): string {
  if (count >= 1000) {
    return `${(count / 1000).toFixed(count >= 10000 ? 1 : 1)}k`;
  }
  return count.toLocaleString();
}

export function formatRelativeDate(isoDate: string): string {
  if (!isoDate) return 'Unknown';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return 'Unknown';
  const diffDays = Math.floor((Date.now() - date.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays <= 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 30) return `${diffDays}d ago`;
  if (diffDays < 365) return `${Math.floor(diffDays / 30)}mo ago`;
  return `${Math.floor(diffDays / 365)}y ago`;
}

export function normalizeSafeUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

export function extractGitHubRepoSlug(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  // Accept direct owner/repo format without spaces or protocol
  const directMatch = trimmed.match(/^([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)$/);
  if (directMatch) {
    return `${directMatch[1]}/${directMatch[2].replace(/\.git$/, '')}`;
  }

  const normalized = normalizeSafeUrl(trimmed);
  if (!normalized) return null;
  try {
    const parsed = new URL(normalized);
    if (parsed.hostname.toLowerCase().replace(/^www\./, '') !== 'github.com') {
      return null;
    }
    const parts = parsed.pathname.split('/').filter(Boolean);
    if (parts.length >= 2) {
      return `${parts[0]}/${parts[1].replace(/\.git$/, '')}`;
    }
    return null;
  } catch {
    return null;
  }
}

export function extractDisplayHost(url: string): string {
  try {
    const parsed = new URL(url);
    return parsed.hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

export type DevicePlatform = 'Windows' | 'macOS' | 'Linux' | 'Android' | 'iOS';

export interface DownloadAction {
  url: string;
  label: string;
  isWebLaunch: boolean;
  isDirectLink: boolean;
  isMobileApp: boolean;
  needsResolution: boolean;
  targetDevice: DevicePlatform | 'Web';
  fallbackNote?: string;
}

export interface ResolvedDirectDownload {
  url: string;
  fileName: string;
  isDirectFile: boolean;
  isWebLaunch: boolean;
  platformUsed: string;
  note?: string;
}

interface CachedReleaseAssets {
  tagName: string;
  assets: { name: string; url: string }[];
  zipballUrl?: string;
  fetchedAt: number;
}

const RELEASE_CACHE_KEY = 'officeindex_gh_releases_v1';
const RELEASE_CACHE_TTL_MS = 30 * 60 * 1000;

export function detectUserPlatform(): DevicePlatform {
  if (typeof navigator === 'undefined') return 'Windows';
  const ua = navigator.userAgent.toLowerCase();
  if (ua.includes('android')) return 'Android';
  if (
    ua.includes('iphone') ||
    ua.includes('ipad') ||
    ua.includes('ipod') ||
    (ua.includes('macintosh') && typeof navigator.maxTouchPoints === 'number' && navigator.maxTouchPoints > 1)
  ) {
    return 'iOS';
  }
  if (ua.includes('mac os') || ua.includes('macintosh')) return 'macOS';
  if (ua.includes('linux') && !ua.includes('android')) return 'Linux';
  return 'Windows';
}

export function isStoreOrExternalAppUrl(url: string): boolean {
  const lower = url.toLowerCase();
  return (
    lower.includes('play.google.com') ||
    lower.includes('apps.apple.com') ||
    lower.includes('f-droid.org') ||
    lower.includes('apps.microsoft.com')
  );
}

function readReleaseCache(): Record<string, CachedReleaseAssets> {
  try {
    const raw = localStorage.getItem(RELEASE_CACHE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, CachedReleaseAssets>;
  } catch {
    return {};
  }
}

function writeReleaseCache(cache: Record<string, CachedReleaseAssets>): void {
  try {
    localStorage.setItem(RELEASE_CACHE_KEY, JSON.stringify(cache));
  } catch {
    // Ignore storage quota issues
  }
}

function isIgnoredAsset(name: string): boolean {
  const lower = name.toLowerCase();
  return (
    lower.endsWith('.sig') ||
    lower.endsWith('.asc') ||
    lower.endsWith('.sha256') ||
    lower.endsWith('.sha512') ||
    lower.endsWith('.sha1') ||
    lower.endsWith('.md5') ||
    lower.endsWith('.blockmap') ||
    lower.endsWith('.yml') ||
    lower.endsWith('.yaml') ||
    lower.endsWith('.json') ||
    lower.endsWith('.txt') ||
    lower.endsWith('.zsync') ||
    lower.includes('checksums')
  );
}

function scoreAssetForPlatform(assetName: string, targetPlatform: string): number {
  const lower = assetName.toLowerCase();
  if (isIgnoredAsset(lower)) return -100;

  let score = 0;

  if (targetPlatform === 'Windows') {
    if (lower.endsWith('.exe')) score += 60;
    else if (lower.endsWith('.msi')) score += 55;
    else if (lower.endsWith('.zip') && (lower.includes('win') || lower.includes('windows'))) {
      score += 35;
    }
    if (lower.includes('win') || lower.includes('windows')) score += 25;
    if (lower.includes('x64') || lower.includes('x86_64') || lower.includes('amd64')) score += 10;
    if (lower.includes('setup') || lower.includes('installer')) score += 8;
    if (lower.includes('mac') || lower.includes('darwin') || lower.includes('linux') || lower.includes('android')) {
      score -= 80;
    }
  } else if (targetPlatform === 'macOS') {
    if (lower.endsWith('.dmg')) score += 65;
    else if (lower.endsWith('.pkg')) score += 55;
    else if (lower.endsWith('.zip') && (lower.includes('mac') || lower.includes('darwin'))) {
      score += 35;
    }
    if (lower.includes('mac') || lower.includes('darwin') || lower.includes('osx')) score += 25;
    if (lower.includes('universal') || lower.includes('arm64') || lower.includes('aarch64')) {
      score += 10;
    }
    if (lower.includes('win') || lower.includes('linux') || lower.includes('android')) {
      score -= 80;
    }
  } else if (targetPlatform === 'Linux') {
    if (lower.endsWith('.appimage')) score += 65;
    else if (lower.endsWith('.deb')) score += 55;
    else if (lower.endsWith('.rpm')) score += 45;
    else if (lower.endsWith('.flatpak')) score += 40;
    else if (lower.endsWith('.tar.gz') || lower.endsWith('.tar.xz')) score += 25;
    if (lower.includes('linux')) score += 25;
    if (lower.includes('x86_64') || lower.includes('amd64') || lower.includes('x64')) score += 10;
    if (lower.includes('win') || lower.includes('mac') || lower.includes('darwin') || lower.includes('android')) {
      score -= 80;
    }
  } else if (targetPlatform === 'Android') {
    if (lower.endsWith('.apk')) score += 85;
    else if (lower.includes('android')) score += 40;
    else score -= 60;
  } else if (targetPlatform === 'iOS') {
    if (lower.endsWith('.ipa')) score += 85;
    else score -= 60;
  }

  return score;
}

export function getDownloadAction(
  suite: OfficeSuite,
  targetDevice?: DevicePlatform
): DownloadAction {
  const device = targetDevice ?? detectUserPlatform();
  const isMobile = device === 'Android' || device === 'iOS';

  // 1. Custom non-GitHub site
  if (suite.isCustom && suite.isGitHubRepo === false) {
    const directUrl =
      suite.directDownloads?.[device] ||
      suite.directDownloads?.Windows ||
      suite.releasesUrl ||
      suite.githubUrl;
    const hasExplicitDirect = Boolean(
      suite.directDownloads?.[device] || suite.directDownloads?.Windows
    );
    return {
      url: directUrl,
      label: hasExplicitDirect
        ? isMobile && suite.directDownloads?.[device]
          ? `Get ${device} App`
          : `Direct Download`
        : 'Open Site',
      isWebLaunch: !hasExplicitDirect,
      isDirectLink: true,
      isMobileApp: isMobile && Boolean(suite.directDownloads?.[device]),
      needsResolution: false,
      targetDevice: hasExplicitDirect ? device : 'Web',
    };
  }

  // 2. If the user is on Android or iOS, prioritize native Android / iOS app if it exists!
  if (isMobile) {
    const mobileCurated = suite.directDownloads?.[device];
    if (mobileCurated) {
      const isApk = mobileCurated.toLowerCase().endsWith('.apk');
      return {
        url: mobileCurated,
        label: isApk ? 'Download Android APK' : `Get ${device} App`,
        isWebLaunch: isStoreOrExternalAppUrl(mobileCurated),
        isDirectLink: true,
        isMobileApp: true,
        needsResolution: false,
        targetDevice: device,
      };
    }

    // Android GitHub repo that publishes APK releases (e.g. ApexDesk)
    if (device === 'Android' && suite.platforms.includes('Android') && suite.isGitHubRepo !== false) {
      return {
        url: suite.releasesUrl || suite.githubUrl,
        label: 'Download Android APK',
        isWebLaunch: false,
        isDirectLink: false,
        isMobileApp: true,
        needsResolution: true,
        targetDevice: 'Android',
      };
    }

    // No native mobile app: if it works in browser (Online Office or Web platform), open directly in browser
    if ((suite.category === 'Online Office' || suite.platforms.includes('Web')) && suite.homepageUrl) {
      return {
        url: suite.homepageUrl,
        label: 'Open in Browser',
        isWebLaunch: true,
        isDirectLink: true,
        isMobileApp: false,
        needsResolution: false,
        targetDevice: 'Web',
        fallbackNote: `No ${device} app — opens mobile web version`,
      };
    }

    // Desktop-only suite on a mobile device
    const desktopHint = suite.platforms[0] ?? 'Desktop';
    return {
      url: suite.releasesUrl || suite.githubUrl,
      label: `Desktop Only (${desktopHint})`,
      isWebLaunch: true,
      isDirectLink: true,
      isMobileApp: false,
      needsResolution: false,
      targetDevice: device,
      fallbackNote: `No native ${device} app available`,
    };
  }

  // 3. Desktop OS (Windows / macOS / Linux)
  if (suite.category === 'Online Office') {
    return {
      url: suite.homepageUrl || suite.githubUrl,
      label: 'Launch Online',
      isWebLaunch: true,
      isDirectLink: true,
      isMobileApp: false,
      needsResolution: false,
      targetDevice: 'Web',
    };
  }

  const isWebPrimary =
    suite.category === 'Self-Hosted Web' ||
    suite.category === 'Modular Engine' ||
    (!suite.offlineCapable && suite.platforms.includes('Web'));

  if (isWebPrimary && suite.homepageUrl) {
    return {
      url: suite.homepageUrl,
      label:
        suite.category === 'Modular Engine'
          ? 'Get SDK / Demo'
          : suite.id === 'cryptpad'
            ? 'Launch Online'
            : 'Launch / Self-Host',
      isWebLaunch: true,
      isDirectLink: true,
      isMobileApp: false,
      needsResolution: false,
      targetDevice: 'Web',
    };
  }

  // Exact desktop OS curated binary match
  const desktopCurated = suite.directDownloads?.[device];
  if (desktopCurated) {
    return {
      url: desktopCurated,
      label: `Download (${device})`,
      isWebLaunch: isStoreOrExternalAppUrl(desktopCurated),
      isDirectLink: true,
      isMobileApp: false,
      needsResolution: false,
      targetDevice: device,
    };
  }

  // Desktop suite supports current OS via GitHub releases auto-resolution
  if (suite.platforms.includes(device)) {
    return {
      url: suite.releasesUrl || suite.githubUrl,
      label: `Direct Download (${device})`,
      isWebLaunch: false,
      isDirectLink: false,
      isMobileApp: false,
      needsResolution: true,
      targetDevice: device,
    };
  }

  // Suite doesn't support this desktop OS, fall back to browser if available, else show supported OS
  if (suite.platforms.includes('Web') && suite.homepageUrl) {
    return {
      url: suite.homepageUrl,
      label: 'Open Web App',
      isWebLaunch: true,
      isDirectLink: true,
      isMobileApp: false,
      needsResolution: false,
      targetDevice: 'Web',
      fallbackNote: `No native ${device} build`,
    };
  }

  const supportedOs = suite.platforms.filter(
    (p): p is DevicePlatform => p === 'Windows' || p === 'macOS' || p === 'Linux'
  );
  const altOs = supportedOs[0];
  return {
    url: suite.releasesUrl || suite.githubUrl,
    label: altOs ? `${altOs} Releases` : 'View Releases',
    isWebLaunch: true,
    isDirectLink: true,
    isMobileApp: false,
    needsResolution: false,
    targetDevice: altOs ?? device,
    fallbackNote: `Not available on ${device}`,
  };
}

export async function resolveDirectDownload(
  suite: OfficeSuite,
  selectedPlatform: string,
  preferredDevice?: DevicePlatform
): Promise<ResolvedDirectDownload> {
  const targetPlatform: DevicePlatform =
    selectedPlatform === 'Windows' ||
    selectedPlatform === 'macOS' ||
    selectedPlatform === 'Linux' ||
    selectedPlatform === 'Android' ||
    selectedPlatform === 'iOS'
      ? selectedPlatform
      : (preferredDevice ?? detectUserPlatform());

  const action = getDownloadAction(suite, targetPlatform);

  // 1. Direct links (mobile store apps, curated binaries, web launches, desktop-only fallbacks)
  if (action.isDirectLink && !action.needsResolution) {
    const isStore = isStoreOrExternalAppUrl(action.url);
    const cleanPath = action.url.replace(/\/download$/, '');
    const fileName =
      action.isWebLaunch || isStore
        ? extractDisplayHost(action.url)
        : cleanPath.split('/').pop() || `${suite.name} installer`;
    return {
      url: action.url,
      fileName,
      isDirectFile: !action.isWebLaunch && !isStore,
      isWebLaunch: action.isWebLaunch || isStore,
      platformUsed: action.targetDevice,
      note: action.fallbackNote,
    };
  }

  // 2. Live GitHub latest release binary asset resolution for targetPlatform
  if (suite.isGitHubRepo !== false) {
    try {
      const cache = readReleaseCache();
      let cached = cache[suite.repo];
      if (!cached || Date.now() - cached.fetchedAt > RELEASE_CACHE_TTL_MS) {
        const res = await fetch(`https://api.github.com/repos/${suite.repo}/releases/latest`, {
          headers: { Accept: 'application/vnd.github+json' },
        });
        if (res.ok) {
          const json = await res.json();
          const rawAssets = Array.isArray(json.assets) ? json.assets : [];
          cached = {
            tagName: typeof json.tag_name === 'string' ? json.tag_name : 'latest',
            assets: rawAssets
              .filter(
                (a: { name?: unknown; browser_download_url?: unknown }) =>
                  typeof a?.name === 'string' && typeof a?.browser_download_url === 'string'
              )
              .map((a: { name: string; browser_download_url: string }) => ({
                name: a.name,
                url: a.browser_download_url,
              })),
            zipballUrl: typeof json.zipball_url === 'string' ? json.zipball_url : undefined,
            fetchedAt: Date.now(),
          };
          cache[suite.repo] = cached;
          writeReleaseCache(cache);
        }
      }

      if (cached && cached.assets.length > 0) {
        let best = cached.assets[0];
        let bestScore = -999;
        for (const asset of cached.assets) {
          const score = scoreAssetForPlatform(asset.name, targetPlatform);
          if (score > bestScore) {
            bestScore = score;
            best = asset;
          }
        }
        if (bestScore > 0) {
          return {
            url: best.url,
            fileName: best.name,
            isDirectFile: true,
            isWebLaunch: false,
            platformUsed: targetPlatform,
            note: `Latest ${targetPlatform} release (${cached.tagName})`,
          };
        }
      }

      if (cached?.zipballUrl && targetPlatform !== 'Android' && targetPlatform !== 'iOS') {
        return {
          url: cached.zipballUrl,
          fileName: `${suite.name}-${cached.tagName}.zip`,
          isDirectFile: true,
          isWebLaunch: false,
          platformUsed: 'Source',
          note: `Source archive (${cached.tagName})`,
        };
      }
    } catch {
      // Fall back cleanly below
    }

    const fallbackReleases = suite.releasesUrl || `https://github.com/${suite.repo}/releases`;
    return {
      url: fallbackReleases,
      fileName: `${suite.name} releases`,
      isDirectFile: false,
      isWebLaunch: false,
      platformUsed: targetPlatform,
      note: `Opened official releases page (no direct ${targetPlatform} binary found via API).`,
    };
  }

  return {
    url: suite.releasesUrl || suite.githubUrl,
    fileName: suite.name,
    isDirectFile: false,
    isWebLaunch: false,
    platformUsed: targetPlatform,
  };
}

export function triggerDirectDownload(url: string, fileName?: string, isDirectFile = true): void {
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.rel = 'noopener noreferrer';
  if (isDirectFile) {
    if (fileName) anchor.download = fileName;
    anchor.target = '_blank';
  } else {
    anchor.target = '_blank';
  }
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
}

export function generateMarkdownExport(
  suites: OfficeSuite[],
  liveStats: Record<string, LiveRepoStats>,
  title = 'Free & Open-Source Office Suites on GitHub'
): string {
  const lines: string[] = [
    `# ${title}`,
    '',
    `> Exported from OfficeIndex (${suites.length} entries)`,
    '',
    '| Suite | Link / Repo | Category | License | Stack | Modules | OOXML Fidelity |',
    '| :--- | :--- | :--- | :--- | :--- | :--- | :--- |',
  ];

  for (const s of suites) {
    const isGitHub = s.isGitHubRepo !== false;
    const stars = isGitHub ? liveStats[s.repo]?.stars : undefined;
    const starSuffix = typeof stars === 'number' ? ` (${formatStarCount(stars)}★)` : '';
    const licenseDisplay =
      s.licenseClass === 'Source-Available' ? `${s.license} (Source-Available)` : s.license;
    lines.push(
      `| **${s.name}** | [\`${s.repo}\`](${s.githubUrl})${starSuffix} | ${s.category} | ${licenseDisplay} | ${s.primaryLanguage} | ${s.modules.join(', ') || '—'} | ${s.ooxmlFidelity} |`
    );
  }

  lines.push('', '---', '');
  for (const s of suites) {
    lines.push(`### [${s.name}](${s.githubUrl})`);
    lines.push(`- **Summary:** ${s.tagline}`);
    lines.push(`- **Platforms:** ${s.platforms.join(', ') || 'Web'}`);
    lines.push(`- **License:** ${s.license} (${s.licenseClass})`);
    lines.push(`- **Footprint:** ${s.footprint}`);
    if (s.releasesUrl && s.releasesUrl !== s.githubUrl) {
      lines.push(`- **Releases:** ${s.releasesUrl}`);
    }
    lines.push('');
  }

  return lines.join('\n');
}
