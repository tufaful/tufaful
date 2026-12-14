export type PortfolioRoute =
  | { view: 'home'; section?: string }
  | { view: 'project'; slug: string };

const HOME_SECTIONS = new Set(['top', 'work', 'capabilities', 'stack', 'contact']);

/**
 * Pure parser converting window.location.hash into a structured route.
 * Supports GitHub Pages-safe project routes (#/projects/<slug>) alongside
 * home anchor sections (#work, #capabilities, #stack, #contact).
 */
export function parsePortfolioRoute(hash: string): PortfolioRoute {
  const normalized = (hash || '').trim();
  if (!normalized || normalized === '#' || normalized === '#/') {
    return { view: 'home' };
  }

  const withoutHash = normalized.startsWith('#') ? normalized.slice(1) : normalized;

  if (withoutHash.startsWith('/projects/')) {
    const rawSlug = withoutHash
      .slice('/projects/'.length)
      .split(/[?#]/)[0]
      .replace(/\/+$/, '');
    if (rawSlug) {
      return { view: 'project', slug: decodeURIComponent(rawSlug) };
    }
    return { view: 'home', section: 'work' };
  }

  const sectionCandidate = withoutHash.replace(/^\/+/, '').toLowerCase();
  if (HOME_SECTIONS.has(sectionCandidate)) {
    return { view: 'home', section: sectionCandidate };
  }

  return { view: 'home' };
}

/**
 * Builds a canonical GitHub Pages-friendly hash URL for a project case study.
 */
export function buildProjectHash(slug: string): string {
  return `#/projects/${encodeURIComponent(slug)}`;
}

/**
 * Returns wrapping previous and next projects relative to the current project ID.
 */
export function getAdjacentProjects<T extends { id: string }>(
  projects: readonly T[],
  currentId: string
): { prev: T; next: T } | null {
  if (projects.length < 2) {
    return null;
  }
  const index = projects.findIndex((item) => item.id === currentId);
  if (index === -1) {
    return null;
  }

  const prev = projects[(index - 1 + projects.length) % projects.length];
  const next = projects[(index + 1) % projects.length];
  return { prev, next };
}

/**
 * Reliable clipboard copy helper supporting both Clipboard API and iframe-safe fallback.
 */
export async function copyTextReliable(text: string): Promise<boolean> {
  const fallbackCopy = (): boolean => {
    if (typeof document === 'undefined') return false;
    try {
      const helper = document.createElement('textarea');
      helper.value = text;
      helper.setAttribute('readonly', '');
      helper.style.position = 'fixed';
      helper.style.opacity = '0';
      document.body.appendChild(helper);
      helper.focus();
      helper.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(helper);
      return ok;
    } catch {
      return false;
    }
  };

  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to execCommand fallback in restricted iframes.
  }

  return fallbackCopy();
}
