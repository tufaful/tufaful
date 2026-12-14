import { ArrowUpRight, RefreshCw, Star } from 'lucide-react';
import type { ProjectCategory, ProjectRecord } from '../data/portfolioData';
import { formatShortDate, type SyncStatus } from '../utils/githubSync';
import { buildProjectHash } from '../utils/router';
import { ProjectArtwork } from './ProjectArtwork';

interface WorkSectionProps {
  projects: ProjectRecord[];
  activeCategory: ProjectCategory;
  onCategoryChange: (category: ProjectCategory) => void;
  syncStatus: SyncStatus;
  onRefreshGitHub: () => void;
}

const FILTER_OPTIONS: { id: ProjectCategory; label: string }[] = [
  { id: 'all', label: 'All Projects' },
  { id: 'web', label: 'Web & Full-Stack' },
  { id: 'mobile', label: 'Android & Edge AI' },
];

export function WorkSection({
  projects,
  activeCategory,
  onCategoryChange,
  syncStatus,
  onRefreshGitHub,
}: WorkSectionProps) {
  const syncLabel =
    syncStatus === 'loading'
      ? 'Syncing GitHub repositories...'
      : syncStatus === 'live'
        ? 'Synced live with GitHub'
        : 'Showing verified GitHub snapshot';

  return (
    <section id="work" className="bg-white py-20 lg:py-24">
      <div className="max-w-[1200px] mx-auto px-6">
        {/* Section header & interactive controls */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-10 border-b border-slate-200">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-blue-600 mb-2">Selected Work</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
              Four shipped systems built for real operational scale.
            </h2>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            {/* Interactive segmented filter control */}
            <div
              role="group"
              aria-label="Filter projects by discipline"
              className="inline-flex items-center p-1 bg-slate-100 rounded-lg self-start"
            >
              {FILTER_OPTIONS.map((option) => {
                const isActive = activeCategory === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => onCategoryChange(option.id)}
                    className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                      isActive
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Quiet live GitHub sync status bar */}
        <div className="mt-5 mb-10 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <p aria-live="polite" className="font-mono">
            {syncLabel}
            <span className="mx-2 text-slate-300" aria-hidden="true">
              ·
            </span>
            <span>
              Showing {projects.length} {projects.length === 1 ? 'project' : 'projects'}
            </span>
          </p>

          <button
            type="button"
            onClick={onRefreshGitHub}
            disabled={syncStatus === 'loading'}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 hover:text-blue-600 disabled:opacity-50 transition-colors py-1.5 px-2.5 rounded-md hover:bg-slate-50 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${syncStatus === 'loading' ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            Refresh GitHub Data
          </button>
        </div>

        {/* Equal-weight 2x2 project showcase grid */}
        <div
          data-testid="projects-grid"
          className="grid grid-cols-1 md:grid-cols-2 gap-8"
        >
          {projects.map((project) => {
            const caseStudyHref = buildProjectHash(project.id);
            return (
              <article
                key={project.id}
                data-testid={`project-card-${project.id}`}
                className="group flex flex-col rounded-2xl border border-slate-200 bg-white overflow-hidden transition-colors duration-150 hover:border-slate-300"
              >
                {/* Clickable artwork link */}
                <a
                  href={caseStudyHref}
                  aria-label={`Open case study for ${project.title}`}
                  className="relative block aspect-[4/3] w-full overflow-hidden bg-slate-100 focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-blue-600"
                >
                  <ProjectArtwork
                    src={project.artworkSrc}
                    alt={project.artworkAlt}
                    fallbackTitle={project.title}
                    className="transition-transform duration-300 ease-out group-hover:scale-[1.02]"
                  />
                </a>

                {/* Editorial card body */}
                <div className="flex flex-1 flex-col p-6 sm:p-7">
                  {/* Clean unboxed metadata row */}
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 mb-3">
                    <span className="font-medium text-slate-700">{project.categoryLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono">{project.primaryLanguage}</span>
                    {project.latestRelease && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums font-medium text-blue-700">
                          Release {project.latestRelease}
                        </span>
                      </>
                    )}
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      Updated {formatShortDate(project.updatedAt)}
                    </span>
                  </div>

                  <h3 className="font-display text-2xl font-bold tracking-tight text-slate-900 mb-2.5">
                    <a
                      href={caseStudyHref}
                      className="hover:text-blue-600 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 rounded-sm"
                    >
                      {project.title}
                    </a>
                  </h3>

                  <p className="text-sm sm:text-[15px] leading-relaxed text-slate-600 mb-5">
                    {project.summary}
                  </p>

                  {/* Unboxed stack line */}
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-mono text-slate-500 leading-relaxed mb-6">
                    {project.stack.map((tech, index) => (
                      <span key={tech} className="inline-flex items-center gap-2 whitespace-nowrap">
                        <span>{tech}</span>
                        {index < project.stack.length - 1 && (
                          <span className="text-slate-300" aria-hidden="true">
                            ·
                          </span>
                        )}
                      </span>
                    ))}
                  </div>

                  {/* Hairline action footer */}
                  <div className="mt-auto pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                    <a
                      href={caseStudyHref}
                      aria-label={`Read case study for ${project.title}`}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700 py-1.5 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 rounded-sm"
                    >
                      Read Case Study
                      <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                    </a>

                    <div className="flex items-center gap-4 text-xs font-medium text-slate-600">
                      {project.liveUrl && (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hover:text-slate-900 underline-offset-4 hover:underline whitespace-nowrap shrink-0 py-1"
                        >
                          Live Demo
                        </a>
                      )}
                      {project.releaseUrl && (
                        <a
                          href={project.releaseUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hover:text-slate-900 underline-offset-4 hover:underline whitespace-nowrap shrink-0 py-1"
                        >
                          APK Release
                        </a>
                      )}
                      <a
                        href={project.repoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:text-slate-900 underline-offset-4 hover:underline whitespace-nowrap shrink-0 py-1"
                      >
                        Source
                      </a>
                      <span
                        className="inline-flex items-center gap-1 font-mono tabular-nums text-slate-500"
                        aria-label={`${project.stars} GitHub ${project.stars === 1 ? 'star' : 'stars'}`}
                      >
                        <Star className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                        {project.stars}
                      </span>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
