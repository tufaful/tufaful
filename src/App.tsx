import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BASELINE_PROJECTS,
  PROFILE,
  type ProjectCategory,
  type ProjectRecord,
} from './data/portfolioData';
import {
  computePortfolioMetrics,
  fetchLiveGitHubTelemetry,
  filterProjectsByCategory,
  type SyncStatus,
} from './utils/githubSync';
import {
  getAdjacentProjects,
  parsePortfolioRoute,
  type PortfolioRoute,
} from './utils/router';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { WorkSection } from './components/WorkSection';
import { CaseStudyPage } from './components/CaseStudyPage';
import { CapabilitiesAndStack } from './components/CapabilitiesAndStack';
import { ContactFooter } from './components/ContactFooter';

const DEFAULT_TITLE = 'MD Tufaful Ambia — Full-Stack Web & Mobile Software Engineer';

export default function App() {
  const [projects, setProjects] = useState<ProjectRecord[]>(BASELINE_PROJECTS);
  const [activeCategory, setActiveCategory] = useState<ProjectCategory>('all');
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('idle');
  const [route, setRoute] = useState<PortfolioRoute>(() =>
    typeof window !== 'undefined' ? parsePortfolioRoute(window.location.hash) : { view: 'home' }
  );

  const syncGitHub = useCallback(async (force = false) => {
    setSyncStatus('loading');
    const result = await fetchLiveGitHubTelemetry(
      PROFILE.githubUsername,
      BASELINE_PROJECTS,
      { force }
    );
    setProjects(result.projects);
    setSyncStatus(result.status);
  }, []);

  useEffect(() => {
    void syncGitHub(false);
  }, [syncGitHub]);

  // Keep view state synchronized with browser hash navigation (Back / Forward / Direct links)
  useEffect(() => {
    const handleHashChange = () => {
      setRoute(parsePortfolioRoute(window.location.hash));
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const currentProject = useMemo(() => {
    if (route.view !== 'project') return null;
    return projects.find((item) => item.id === route.slug) ?? null;
  }, [projects, route]);

  const adjacentProjects = useMemo(() => {
    if (!currentProject) return null;
    return getAdjacentProjects(projects, currentProject.id);
  }, [projects, currentProject]);

  // Synchronize document.title and scroll position on route changes
  useEffect(() => {
    if (route.view === 'project') {
      document.title = currentProject
        ? `${currentProject.title} — Case Study | ${PROFILE.name}`
        : `Case Study Not Found | ${PROFILE.name}`;
      window.scrollTo({ top: 0, behavior: 'auto' });
      return;
    }

    document.title = DEFAULT_TITLE;
    if (route.section && route.section !== 'top') {
      const targetId = route.section;
      window.requestAnimationFrame(() => {
        document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth' });
      });
    } else if (route.section === 'top') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [route, currentProject]);

  const handleNavigateHomeSection = useCallback((section?: string) => {
    const targetHash = section && section !== 'top' ? `#${section}` : '#top';
    if (window.location.hash === targetHash) {
      setRoute(parsePortfolioRoute(targetHash));
      if (section && section !== 'top') {
        document.getElementById(section)?.scrollIntoView({ behavior: 'smooth' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }
    window.location.hash = targetHash;
  }, []);

  const filteredProjects = useMemo(
    () => filterProjectsByCategory(projects, activeCategory),
    [projects, activeCategory]
  );

  const metrics = useMemo(() => computePortfolioMetrics(projects), [projects]);

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      <Header
        isProjectPage={route.view === 'project'}
        onNavigateHomeSection={handleNavigateHomeSection}
      />

      <main className="flex-1">
        {route.view === 'project' ? (
          <>
            <CaseStudyPage
              project={currentProject}
              adjacent={adjacentProjects}
              syncStatus={syncStatus}
              onRefreshGitHub={() => void syncGitHub(true)}
              onNavigateHomeSection={handleNavigateHomeSection}
            />
            <ContactFooter />
          </>
        ) : (
          <>
            <Hero metrics={metrics} syncStatus={syncStatus} />

            <WorkSection
              projects={filteredProjects}
              activeCategory={activeCategory}
              onCategoryChange={setActiveCategory}
              syncStatus={syncStatus}
              onRefreshGitHub={() => void syncGitHub(true)}
            />

            <CapabilitiesAndStack />

            <ContactFooter />
          </>
        )}
      </main>
    </div>
  );
}
