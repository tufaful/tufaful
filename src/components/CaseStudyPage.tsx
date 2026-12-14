import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  Download,
  GitFork,
  RefreshCw,
  Star,
} from 'lucide-react';
import type { ProjectRecord } from '../data/portfolioData';
import { formatShortDate, type SyncStatus } from '../utils/githubSync';
import { buildProjectHash, copyTextReliable } from '../utils/router';
import { ProjectArtwork } from './ProjectArtwork';

interface CaseStudyPageProps {
  project: ProjectRecord | null;
  adjacent: { prev: ProjectRecord; next: ProjectRecord } | null;
  syncStatus: SyncStatus;
  onRefreshGitHub: () => void;
  onNavigateHomeSection: (section?: string) => void;
}

export function CaseStudyPage({
  project,
  adjacent,
  syncStatus,
  onRefreshGitHub,
  onNavigateHomeSection,
}: CaseStudyPageProps) {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  useEffect(() => {
    if (copiedIndex === null) return;
    const timer = window.setTimeout(() => setCopiedIndex(null), 2500);
    return () => window.clearTimeout(timer);
  }, [copiedIndex]);

  useEffect(() => {
    setCopiedIndex(null);
  }, [project?.id]);

  if (!project) {
    return (
      <section className="bg-white py-24 lg:py-32">
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="max-w-xl">
            <p className="text-sm font-medium text-blue-600 mb-3">Case Study Not Found</p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 mb-4">
              That project page could not be located.
            </h1>
            <p className="text-base leading-relaxed text-slate-600 mb-8">
              The URL may have changed or contain a typo. Return to Selected Work to browse all four
              shipped engineering case studies.
            </p>
            <a
              href="#work"
              onClick={(event) => {
                event.preventDefault();
                onNavigateHomeSection('work');
              }}
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              Back to Selected Work
            </a>
          </div>
        </div>
      </section>
    );
  }

  const syncLabel =
    syncStatus === 'loading'
      ? 'Syncing live GitHub metrics...'
      : syncStatus === 'live'
        ? 'Synced live with GitHub'
        : 'Showing verified GitHub snapshot';

  const handleCopyCommand = async (index: number, command: string) => {
    const ok = await copyTextReliable(command);
    if (ok) {
      setCopiedIndex(index);
    }
  };

  return (
    <article data-testid={`case-study-page-${project.id}`} className="bg-white">
      {/* Editorial Hero & Project Header */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-[1200px] mx-auto px-6 pt-8 pb-16 lg:pt-12 lg:pb-20">
          {/* Top breadcrumb bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-8 border-b border-slate-200 mb-10">
            <a
              href="#work"
              onClick={(event) => {
                event.preventDefault();
                onNavigateHomeSection('work');
              }}
              className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors py-1 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 rounded-sm"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              Back to Selected Work
            </a>

            <div className="flex items-center gap-4 text-xs text-slate-500">
              <span aria-live="polite" className="font-mono">
                {syncLabel}
              </span>
              <button
                type="button"
                onClick={onRefreshGitHub}
                disabled={syncStatus === 'loading'}
                className="inline-flex items-center gap-1.5 font-medium text-slate-700 hover:text-blue-600 disabled:opacity-50 transition-colors py-1.5 px-2.5 rounded-md hover:bg-slate-50 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${syncStatus === 'loading' ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                Refresh GitHub Data
              </button>
            </div>
          </div>

          {/* Unboxed project metadata */}
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm text-slate-500 mb-4">
            <span className="font-medium text-blue-600">{project.categoryLabel}</span>
            <span aria-hidden="true">·</span>
            <span>{project.roleAndScope}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono">{project.primaryLanguage}</span>
            {project.latestRelease && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums font-medium text-slate-900">
                  Release {project.latestRelease}
                </span>
              </>
            )}
          </div>

          {/* Headline & Executive Overview */}
          <div className="max-w-4xl">
            <h1 className="font-display text-[clamp(2.25rem,4.4vw,3.5rem)] font-bold tracking-tight leading-[1.08] text-slate-900 mb-5">
              {project.title}
            </h1>
            <p className="text-lg sm:text-xl leading-relaxed text-slate-700 mb-4 max-w-[66ch]">
              {project.tagline}
            </p>
            <p className="text-base leading-relaxed text-slate-600 max-w-[70ch] mb-8">
              {project.overview}
            </p>
          </div>

          {/* Action CTAs */}
          <div className="flex flex-wrap items-center gap-3 mb-12">
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
              >
                Open Live Demo
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </a>
            )}

            {project.releaseUrl && (
              <a
                href={project.releaseUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                Download Release APK
              </a>
            )}

            <a
              href={project.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-slate-800 bg-white border border-slate-300 hover:border-slate-900 hover:text-slate-900 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              View GitHub Source
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </a>

            {project.secondaryLiveUrl && (
              <a
                href={project.secondaryLiveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-3 text-sm font-medium text-slate-600 hover:text-slate-900 underline-offset-4 hover:underline whitespace-nowrap shrink-0"
              >
                GitHub Pages Mirror
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </a>
            )}
          </div>

          {/* Full-width Editorial Studio Artwork */}
          <div className="aspect-[16/9] max-h-[540px] w-full rounded-2xl overflow-hidden border border-slate-200 bg-slate-100">
            <ProjectArtwork
              src={project.artworkSrc}
              alt={project.artworkAlt}
              fallbackTitle={project.title}
            />
          </div>

          {/* 4-Column Project & Live GitHub Metrics Strip */}
          <div className="mt-10 pt-8 border-t border-slate-200 grid grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-6">
            <div>
              <div className="font-mono tabular-nums text-xl sm:text-2xl font-medium text-slate-900">
                {project.scopeBadgeMetric.value}
              </div>
              <div className="mt-1 text-xs sm:text-sm text-slate-500">
                {project.scopeBadgeMetric.label}
              </div>
            </div>

            <div>
              <div className="flex items-center gap-2 font-mono tabular-nums text-xl sm:text-2xl font-medium text-slate-900">
                <Star className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
                <span>
                  {project.stars} {project.stars === 1 ? 'Star' : 'Stars'}
                </span>
              </div>
              <div className="mt-1 flex items-center gap-1.5 text-xs sm:text-sm text-slate-500">
                <GitFork className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                <span className="font-mono tabular-nums">
                  {project.forks} {project.forks === 1 ? 'Fork' : 'Forks'}
                </span>
              </div>
            </div>

            <div>
              <div className="font-mono tabular-nums text-xl sm:text-2xl font-medium text-slate-900">
                {project.latestRelease ?? 'Continuous'}
              </div>
              <div className="mt-1 text-xs sm:text-sm text-slate-500">
                {project.latestRelease ? 'Latest Tagged Release' : 'Main Branch Delivery'}
              </div>
            </div>

            <div>
              <div className="font-mono tabular-nums text-xl sm:text-2xl font-medium text-slate-900">
                {formatShortDate(project.updatedAt)}
              </div>
              <div className="mt-1 text-xs sm:text-sm text-slate-500">
                Latest Repository Push
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 01. System Architecture & Data Flow */}
      <section className="bg-[#F7F8FA] border-b border-slate-200 py-16 lg:py-20">
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="max-w-2xl mb-12">
            <p className="font-mono text-xs font-medium text-blue-600 mb-2">01. Architecture</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mb-3">
              System Architecture & Data Flow
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-slate-600">
              {project.architecture}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {project.architectureLayers.map((layer) => (
              <div
                key={layer.step}
                className="pt-6 border-t border-slate-300/80 flex flex-col justify-between"
              >
                <div>
                  <span className="font-mono text-xs font-medium text-blue-600 tabular-nums">
                    Stage {layer.step}
                  </span>
                  <h3 className="mt-2 font-display text-lg font-bold tracking-tight text-slate-900 mb-2.5">
                    {layer.layer}
                  </h3>
                  <p className="text-sm leading-relaxed text-slate-600 mb-5">
                    {layer.summary}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-mono text-slate-500">
                  {layer.technologies.map((tech, idx) => (
                    <span key={tech} className="inline-flex items-center gap-2 whitespace-nowrap">
                      <span>{tech}</span>
                      {idx < layer.technologies.length - 1 && (
                        <span className="text-slate-300" aria-hidden="true">
                          ·
                        </span>
                      )}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 02. Complete Modules & Core Capabilities */}
      <section className="bg-white border-b border-slate-200 py-16 lg:py-20">
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="max-w-2xl mb-12">
            <p className="font-mono text-xs font-medium text-blue-600 mb-2">02. Feature Inventory</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mb-3">
              Complete Modules & Core Capabilities
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-slate-600">
              Comprehensive breakdown of every functional subsystem engineered and shipped inside{' '}
              {project.title}.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-10">
            {project.moduleGroups.map((group) => (
              <div key={group.groupTitle} className="pt-6 border-t border-slate-200">
                <h3 className="font-display text-xl font-bold tracking-tight text-slate-900 mb-1.5">
                  {group.groupTitle}
                </h3>
                <p className="text-sm text-slate-500 mb-5">{group.description}</p>
                <ul className="space-y-2.5 text-sm sm:text-[15px] leading-relaxed text-slate-700 list-disc pl-5 marker:text-blue-600">
                  {group.modules.map((mod) => (
                    <li key={mod}>{mod}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 03. Engineering Challenges & Solutions */}
      <section className="bg-[#F7F8FA] border-b border-slate-200 py-16 lg:py-20">
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="max-w-2xl mb-12">
            <p className="font-mono text-xs font-medium text-blue-600 mb-2">
              03. Trade-Offs & Decisions
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mb-3">
              Engineering Challenges & Solutions
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-slate-600">
              {project.problem}
            </p>
          </div>

          <div className="divide-y divide-slate-200 border-t border-b border-slate-200">
            {project.engineeringChallenges.map((item, idx) => (
              <div
                key={item.challenge}
                className="py-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8"
              >
                <div className="lg:col-span-4">
                  <div className="font-mono text-xs text-slate-500 mb-1.5">
                    Challenge 0{idx + 1}
                  </div>
                  <p className="text-sm sm:text-[15px] font-medium leading-relaxed text-slate-900">
                    {item.challenge}
                  </p>
                </div>

                <div className="lg:col-span-5">
                  <div className="font-mono text-xs text-blue-600 mb-1.5">
                    Architectural Solution
                  </div>
                  <p className="text-sm sm:text-[15px] leading-relaxed text-slate-600">
                    {item.solution}
                  </p>
                </div>

                <div className="lg:col-span-3">
                  <div className="font-mono text-xs text-slate-500 mb-1.5">
                    Operational Impact
                  </div>
                  <p className="text-sm leading-relaxed text-slate-700">{item.impact}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 04. Releases, Stack & Local Setup Guide */}
      <section className="bg-white border-b border-slate-200 py-16 lg:py-20">
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            <div className="lg:col-span-5 space-y-8">
              <div>
                <p className="font-mono text-xs font-medium text-blue-600 mb-2">
                  04. Delivery & Setup
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mb-3">
                  Releases, Stack & Setup Guide
                </h2>
                <p className="text-sm sm:text-base leading-relaxed text-slate-600">
                  {project.deploymentGuide.summary}
                </p>
              </div>

              <div className="pt-6 border-t border-slate-200">
                <h3 className="font-display text-base font-bold text-slate-900 mb-3">
                  Technology Stack
                </h3>
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-sm font-mono text-slate-700">
                  {project.stack.map((tech, idx) => (
                    <span key={tech} className="inline-flex items-center gap-2.5 whitespace-nowrap">
                      <span>{tech}</span>
                      {idx < project.stack.length - 1 && (
                        <span className="text-slate-300" aria-hidden="true">
                          ·
                        </span>
                      )}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-6 border-t border-slate-200">
                <h3 className="font-display text-base font-bold text-slate-900 mb-3">
                  Prerequisites
                </h3>
                <ul className="space-y-2 text-sm leading-relaxed text-slate-600 list-disc pl-5 marker:text-slate-400">
                  {project.deploymentGuide.prerequisites.map((req) => (
                    <li key={req}>{req}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-5">
              <div className="space-y-4">
                {project.deploymentGuide.steps.map((step, idx) => {
                  const isCopied = copiedIndex === idx;
                  return (
                    <div
                      key={step.label}
                      className="rounded-xl border border-slate-200 bg-[#F7F8FA] p-4 sm:p-5"
                    >
                      <div className="flex items-center justify-between gap-4 mb-2">
                        <span className="text-xs font-medium text-slate-600">
                          {idx + 1}. {step.label}
                        </span>
                        <button
                          type="button"
                          onClick={() => void handleCopyCommand(idx, step.command)}
                          aria-label={`Copy command: ${step.label}`}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-slate-700 hover:text-blue-600 bg-white border border-slate-200 hover:border-slate-300 rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                        >
                          {isCopied ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-blue-600" aria-hidden="true" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </div>
                      <pre className="whitespace-pre-wrap break-words font-mono text-xs sm:text-sm text-slate-900 leading-relaxed">
                        <code>{step.command}</code>
                      </pre>
                    </div>
                  );
                })}
              </div>

              <p className="text-xs sm:text-sm leading-relaxed text-slate-500 pt-2">
                {project.deploymentGuide.verificationNote}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Previous / Next Project Editorial Switcher */}
      {adjacent && (
        <nav
          aria-label="Adjacent case studies"
          className="bg-white border-b border-slate-200"
        >
          <div className="max-w-[1200px] mx-auto px-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
              <a
                href={buildProjectHash(adjacent.prev.id)}
                className="group py-8 sm:pr-8 flex flex-col items-start focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-blue-600"
              >
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 group-hover:text-blue-600 transition-colors mb-1.5">
                  <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  Previous Project
                </span>
                <span className="font-display text-xl sm:text-2xl font-bold tracking-tight text-slate-900 group-hover:text-blue-600 transition-colors">
                  {adjacent.prev.title}
                </span>
                <span className="mt-1 text-xs text-slate-500">
                  {adjacent.prev.categoryLabel}
                </span>
              </a>

              <a
                href={buildProjectHash(adjacent.next.id)}
                className="group py-8 sm:pl-8 flex flex-col sm:items-end sm:text-right focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-blue-600"
              >
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 group-hover:text-blue-600 transition-colors mb-1.5">
                  Next Project
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
                <span className="font-display text-xl sm:text-2xl font-bold tracking-tight text-slate-900 group-hover:text-blue-600 transition-colors">
                  {adjacent.next.title}
                </span>
                <span className="mt-1 text-xs text-slate-500">
                  {adjacent.next.categoryLabel}
                </span>
              </a>
            </div>
          </div>
        </nav>
      )}
    </article>
  );
}
