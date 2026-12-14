import type { ProjectCategory, ProjectRecord } from '../data/portfolioData';

export interface GitHubRepoApiItem {
  name: string;
  stargazers_count?: number;
  forks_count?: number;
  language?: string | null;
  pushed_at?: string;
  updated_at?: string;
  html_url?: string;
  homepage?: string | null;
}

export interface GitHubReleaseApiItem {
  tag_name?: string;
  html_url?: string;
  published_at?: string;
}

export interface PortfolioMetrics {
  shippedSystems: number;
  totalStars: number;
  publishedReleases: number;
  latestActivityLabel: string;
}

export type SyncStatus = 'idle' | 'loading' | 'live' | 'fallback';

export interface GitHubSyncResult {
  projects: ProjectRecord[];
  status: Exclude<SyncStatus, 'idle' | 'loading'>;
  syncedAt: string;
  fromCache: boolean;
}

const CACHE_KEY = 'tufaful_portfolio_github_cache_v1';
const CACHE_TTL_MS = 10 * 60 * 1000;

interface CachedTelemetry {
  timestamp: number;
  repos: GitHubRepoApiItem[];
  releases: Record<string, GitHubReleaseApiItem>;
}

/**
 * Pure filter helper returning projects matching the selected discipline.
 */
export function filterProjectsByCategory(
  projects: readonly ProjectRecord[],
  category: ProjectCategory
): ProjectRecord[] {
  if (category === 'all') {
    return [...projects];
  }
  return projects.filter((project) => project.category === category);
}

/**
 * Pure merge helper combining live GitHub repository + release payloads onto verified baselines.
 */
export function mergeGitHubTelemetry(
  baselineProjects: readonly ProjectRecord[],
  reposPayload: readonly GitHubRepoApiItem[],
  releasesMap: Readonly<Record<string, GitHubReleaseApiItem | undefined>>
): ProjectRecord[] {
  const repoIndex = new Map<string, GitHubRepoApiItem>();
  for (const repo of reposPayload) {
    if (repo.name) {
      repoIndex.set(repo.name.toLowerCase(), repo);
    }
  }

  return baselineProjects.map((project) => {
    const key = project.repoName.toLowerCase();
    const liveRepo = repoIndex.get(key);
    const liveRelease = releasesMap[project.repoName] ?? releasesMap[key];

    const stars =
      typeof liveRepo?.stargazers_count === 'number'
        ? liveRepo.stargazers_count
        : project.stars;
    const forks =
      typeof liveRepo?.forks_count === 'number'
        ? liveRepo.forks_count
        : project.forks;
    const primaryLanguage = liveRepo?.language || project.primaryLanguage;
    const updatedAt = liveRepo?.pushed_at || liveRepo?.updated_at || project.updatedAt;
    const latestRelease = liveRelease?.tag_name || project.latestRelease;
    const releaseUrl = liveRelease?.html_url || project.releaseUrl;

    return {
      ...project,
      stars,
      forks,
      primaryLanguage,
      updatedAt,
      latestRelease,
      releaseUrl,
    };
  });
}

/**
 * Formats an ISO timestamp into a compact editorial date string (e.g. "Apr 2026").
 */
export function formatShortDate(isoDate: string): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) {
    return '2026';
  }
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(parsed);
}

/**
 * Pure aggregation for the hero proof strip metrics.
 */
export function computePortfolioMetrics(projects: readonly ProjectRecord[]): PortfolioMetrics {
  const shippedSystems = projects.length;
  const totalStars = projects.reduce((sum, item) => sum + item.stars, 0);
  const publishedReleases = projects.filter((item) => Boolean(item.latestRelease)).length;

  let latestTimestamp = 0;
  let latestIso = '';
  for (const project of projects) {
    const ts = Date.parse(project.updatedAt);
    if (!Number.isNaN(ts) && ts > latestTimestamp) {
      latestTimestamp = ts;
      latestIso = project.updatedAt;
    }
  }

  return {
    shippedSystems,
    totalStars,
    publishedReleases,
    latestActivityLabel: latestIso ? formatShortDate(latestIso) : 'Apr 2026',
  };
}

function readCache(): CachedTelemetry | null {
  if (typeof window === 'undefined' || !window.sessionStorage) {
    return null;
  }
  try {
    const raw = window.sessionStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedTelemetry;
    if (
      typeof parsed.timestamp !== 'number' ||
      Date.now() - parsed.timestamp > CACHE_TTL_MS ||
      !Array.isArray(parsed.repos)
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function writeCache(payload: CachedTelemetry): void {
  if (typeof window === 'undefined' || !window.sessionStorage) {
    return;
  }
  try {
    window.sessionStorage.setItem(CACHE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore private-mode storage quota errors.
  }
}

async function fetchJsonWithTimeout<T>(url: string, timeoutMs = 6000): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, {
      headers: {
        Accept: 'application/vnd.github+json',
      },
      signal: controller.signal,
    });
    if (!response.ok) {
      throw new Error(`GitHub API HTTP ${response.status}`);
    }
    return (await response.json()) as T;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Fetches live repository metrics and latest release tags from public GitHub REST API.
 * Gracefully falls back to verified baseline metadata on rate limits or offline conditions.
 */
export async function fetchLiveGitHubTelemetry(
  username: string,
  baselineProjects: readonly ProjectRecord[],
  options: { force?: boolean } = {}
): Promise<GitHubSyncResult> {
  if (!options.force) {
    const cached = readCache();
    if (cached) {
      return {
        projects: mergeGitHubTelemetry(baselineProjects, cached.repos, cached.releases),
        status: 'live',
        syncedAt: new Date(cached.timestamp).toISOString(),
        fromCache: true,
      };
    }
  }

  try {
    const releaseRepos = baselineProjects
      .filter((project) => project.hasReleases)
      .map((project) => project.repoName);

    const [repos, ...releaseResults] = await Promise.all([
      fetchJsonWithTimeout<GitHubRepoApiItem[]>(
        `https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=20&sort=updated`
      ),
      ...releaseRepos.map(async (repoName) => {
        try {
          const release = await fetchJsonWithTimeout<GitHubReleaseApiItem>(
            `https://api.github.com/repos/${encodeURIComponent(username)}/${encodeURIComponent(repoName)}/releases/latest`
          );
          return [repoName, release] as const;
        } catch {
          return [repoName, undefined] as const;
        }
      }),
    ]);

    const releases: Record<string, GitHubReleaseApiItem> = {};
    for (const [repoName, release] of releaseResults) {
      if (release?.tag_name) {
        releases[repoName] = release;
      }
    }

    const now = Date.now();
    writeCache({ timestamp: now, repos, releases });

    return {
      projects: mergeGitHubTelemetry(baselineProjects, repos, releases),
      status: 'live',
      syncedAt: new Date(now).toISOString(),
      fromCache: false,
    };
  } catch {
    return {
      projects: [...baselineProjects],
      status: 'fallback',
      syncedAt: new Date().toISOString(),
      fromCache: false,
    };
  }
}
