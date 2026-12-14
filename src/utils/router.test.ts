import test from 'node:test';
import assert from 'node:assert/strict';
import { BASELINE_PROJECTS } from '../data/portfolioData';
import {
  buildProjectHash,
  getAdjacentProjects,
  parsePortfolioRoute,
} from './router';

test('parsePortfolioRoute resolves home and section anchor hashes', () => {
  assert.deepEqual(parsePortfolioRoute(''), { view: 'home' });
  assert.deepEqual(parsePortfolioRoute('#'), { view: 'home' });
  assert.deepEqual(parsePortfolioRoute('#/'), { view: 'home' });
  assert.deepEqual(parsePortfolioRoute('#work'), { view: 'home', section: 'work' });
  assert.deepEqual(parsePortfolioRoute('#capabilities'), {
    view: 'home',
    section: 'capabilities',
  });
  assert.deepEqual(parsePortfolioRoute('#contact'), {
    view: 'home',
    section: 'contact',
  });
});

test('parsePortfolioRoute resolves project detail routes and normalizes trailing slashes', () => {
  assert.deepEqual(parsePortfolioRoute('#/projects/shop-management-pro'), {
    view: 'project',
    slug: 'shop-management-pro',
  });
  assert.deepEqual(parsePortfolioRoute('#/projects/attendgate/'), {
    view: 'project',
    slug: 'attendgate',
  });
  assert.deepEqual(parsePortfolioRoute('#/projects/payrollms?ref=cv'), {
    view: 'project',
    slug: 'payrollms',
  });
  assert.deepEqual(parsePortfolioRoute('#/projects/'), {
    view: 'home',
    section: 'work',
  });
});

test('buildProjectHash builds canonical hash URLs', () => {
  assert.equal(buildProjectHash('tally-khata-pro'), '#/projects/tally-khata-pro');
});

test('getAdjacentProjects wraps seamlessly around the start and end of the catalog', () => {
  const first = getAdjacentProjects(BASELINE_PROJECTS, 'shop-management-pro');
  assert.equal(first?.prev.id, 'tally-khata-pro');
  assert.equal(first?.next.id, 'attendgate');

  const last = getAdjacentProjects(BASELINE_PROJECTS, 'tally-khata-pro');
  assert.equal(last?.prev.id, 'payrollms');
  assert.equal(last?.next.id, 'shop-management-pro');

  assert.equal(getAdjacentProjects(BASELINE_PROJECTS, 'nonexistent'), null);
});
