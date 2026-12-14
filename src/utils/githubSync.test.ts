import test from 'node:test';
import assert from 'node:assert/strict';
import { BASELINE_PROJECTS } from '../data/portfolioData';
import {
  computePortfolioMetrics,
  filterProjectsByCategory,
  formatShortDate,
  mergeGitHubTelemetry,
} from './githubSync';

test('filterProjectsByCategory returns all projects for "all" and filters by discipline', () => {
  const all = filterProjectsByCategory(BASELINE_PROJECTS, 'all');
  assert.equal(all.length, 4);

  const web = filterProjectsByCategory(BASELINE_PROJECTS, 'web');
  assert.deepEqual(
    web.map((p) => p.id),
    ['shop-management-pro', 'payrollms']
  );

  const mobile = filterProjectsByCategory(BASELINE_PROJECTS, 'mobile');
  assert.deepEqual(
    mobile.map((p) => p.id),
    ['attendgate', 'tally-khata-pro']
  );
});

test('mergeGitHubTelemetry overlays live stats and release tags case-insensitively while preserving fallbacks', () => {
  const merged = mergeGitHubTelemetry(
    BASELINE_PROJECTS,
    [
      {
        name: 'shop-management-pro',
        stargazers_count: 14,
        forks_count: 3,
        language: 'TypeScript',
        pushed_at: '2026-06-15T12:00:00Z',
      },
      {
        name: 'AttendGate',
        stargazers_count: 7,
        forks_count: 1,
        language: 'Kotlin',
        pushed_at: '2026-06-20T08:30:00Z',
      },
    ],
    {
      AttendGate: {
        tag_name: 'v1.1.0',
        html_url: 'https://github.com/tufaful/AttendGate/releases/tag/v1.1.0',
      },
    }
  );

  const shop = merged.find((p) => p.id === 'shop-management-pro');
  assert.equal(shop?.stars, 14);
  assert.equal(shop?.forks, 3);
  assert.equal(shop?.updatedAt, '2026-06-15T12:00:00Z');

  const attend = merged.find((p) => p.id === 'attendgate');
  assert.equal(attend?.stars, 7);
  assert.equal(attend?.latestRelease, 'v1.1.0');
  assert.equal(
    attend?.releaseUrl,
    'https://github.com/tufaful/AttendGate/releases/tag/v1.1.0'
  );

  // Unmatched baseline project preserves verified defaults
  const tally = merged.find((p) => p.id === 'tally-khata-pro');
  assert.equal(tally?.latestRelease, 'v1.0.0');
  assert.equal(tally?.primaryLanguage, 'Kotlin');
});

test('computePortfolioMetrics aggregates counts, stars, releases, and latest activity', () => {
  const merged = mergeGitHubTelemetry(
    BASELINE_PROJECTS,
    [
      { name: 'Shop-Management-Pro', stargazers_count: 5, pushed_at: '2026-05-10T00:00:00Z' },
      { name: 'PayrollMS', stargazers_count: 3, pushed_at: '2026-07-02T00:00:00Z' },
    ],
    {}
  );

  const metrics = computePortfolioMetrics(merged);
  assert.equal(metrics.shippedSystems, 4);
  assert.equal(metrics.totalStars, 8);
  assert.equal(metrics.publishedReleases, 2);
  assert.equal(metrics.latestActivityLabel, 'Jul 2026');
});

test('formatShortDate formats valid ISO dates and guards invalid inputs', () => {
  assert.equal(formatShortDate('2026-04-12T00:00:00Z'), 'Apr 2026');
  assert.equal(formatShortDate('not-a-date'), '2026');
});
