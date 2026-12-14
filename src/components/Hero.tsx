import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { PROFILE } from '../data/portfolioData';
import type { PortfolioMetrics, SyncStatus } from '../utils/githubSync';
import { ProjectArtwork } from './ProjectArtwork';

interface HeroProps {
  metrics: PortfolioMetrics;
  syncStatus: SyncStatus;
}

export function Hero({ metrics, syncStatus }: HeroProps) {
  const proofItems = [
    {
      value: String(metrics.shippedSystems),
      label: 'Shipped Production Systems',
      detail: 'Web ERP, HR Payroll & Native Android',
    },
    {
      value: '33+',
      label: 'Retail ERP Modules',
      detail: 'POS, inventory, thermal print & MFS',
    },
    {
      value: `${metrics.publishedReleases} ${metrics.publishedReleases === 1 ? 'APK' : 'APKs'}`,
      label: 'Signed Android Releases',
      detail: 'On-device TFLite & Room DB builds',
    },
    {
      value: `${metrics.totalStars} ${metrics.totalStars === 1 ? 'Star' : 'Stars'}`,
      label: syncStatus === 'live' ? 'Live GitHub Activity' : 'GitHub Repository Snapshot',
      detail: `Latest push · ${metrics.latestActivityLabel}`,
    },
  ];

  return (
    <section id="top" className="bg-white border-b border-slate-200">
      <div className="max-w-[1200px] mx-auto px-6 pt-12 pb-16 lg:pt-20 lg:pb-20">
        {/* Split-screen editorial hero */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-sm font-medium text-slate-500 mb-5">
              {PROFILE.heroKicker}
            </p>

            <h1 className="font-display text-[clamp(2.25rem,4vw,3.5rem)] font-bold tracking-tight leading-[1.08] text-slate-900 mb-6">
              {PROFILE.heroHeadline}
            </h1>

            <p className="text-base sm:text-[17px] leading-relaxed text-slate-600 max-w-[54ch] mb-9">
              {PROFILE.heroLead}
            </p>

            <div className="flex flex-wrap items-center gap-4">
              <a
                href="#work"
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
              >
                Explore Selected Work
                <ArrowDownRight className="w-4 h-4" aria-hidden="true" />
              </a>

              <a
                href={PROFILE.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-5 py-3 text-sm font-semibold text-slate-800 bg-white border border-slate-300 hover:border-slate-900 hover:text-slate-900 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
              >
                GitHub Profile
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="w-full aspect-[16/10] lg:aspect-auto lg:h-full lg:min-h-[380px] rounded-2xl overflow-hidden border border-slate-200 bg-slate-100">
              <ProjectArtwork
                src={PROFILE.heroImageSrc}
                alt={PROFILE.heroImageAlt}
                fallbackTitle={PROFILE.name}
                className="lg:h-full"
              />
            </div>
          </div>
        </div>

        {/* Full-width 4-column quantitative proof strip */}
        <div
          data-testid="hero-proof-strip"
          className="mt-14 pt-8 border-t border-slate-200 grid grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-6"
        >
          {proofItems.map((item) => (
            <div key={item.label} className="min-w-0">
              <div className="font-mono tabular-nums text-2xl sm:text-[28px] font-medium tracking-tight text-slate-900">
                {item.value}
              </div>
              <div className="mt-1 text-sm font-semibold text-slate-800">{item.label}</div>
              <div className="mt-0.5 text-xs text-slate-500">{item.detail}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
