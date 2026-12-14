import { useEffect, useState } from 'react';
import { ArrowUpRight, Check, Copy, Mail } from 'lucide-react';
import { PROFILE } from '../data/portfolioData';
import { copyTextReliable } from '../utils/router';

export function ContactFooter() {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2500);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const handleCopyEmail = async () => {
    const ok = await copyTextReliable(PROFILE.email);
    if (ok) {
      setCopied(true);
    }
  };

  return (
    <>
      <section
        id="contact"
        className="bg-[#F7F8FA] border-t border-slate-200 py-20 lg:py-24"
      >
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="max-w-3xl">
            <p className="text-sm font-medium text-blue-600 mb-3">Contact</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 mb-4">
              Available for full-stack web and mobile engineering roles.
            </h2>
            <p className="text-base leading-relaxed text-slate-600 mb-8 max-w-[60ch]">
              Based in {PROFILE.location} and collaborating with international teams on scalable web
              platforms, Android apps, and offline-first business systems.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href={`mailto:${PROFILE.email}`}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
              >
                <Mail className="w-4 h-4" aria-hidden="true" />
                Send Email
              </a>

              <button
                type="button"
                onClick={handleCopyEmail}
                aria-label="Copy email address"
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-slate-800 bg-white border border-slate-300 hover:border-slate-900 hover:text-slate-900 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-blue-600" aria-hidden="true" />
                    <span>Email copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-slate-500" aria-hidden="true" />
                    <span className="font-mono text-xs sm:text-sm font-medium">{PROFILE.email}</span>
                  </>
                )}
              </button>

              <a
                href={PROFILE.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-3 text-sm font-semibold text-slate-700 hover:text-slate-900 underline-offset-4 hover:underline whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 rounded-lg"
              >
                GitHub
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>

            <p className="sr-only" aria-live="polite">
              {copied ? `Copied ${PROFILE.email} to clipboard` : ''}
            </p>
          </div>
        </div>
      </section>

      <footer className="bg-white border-t border-slate-200">
        <div className="max-w-[1200px] mx-auto px-6 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500">
          <p>
            © {new Date().getFullYear()} {PROFILE.name}
            <span className="mx-2 text-slate-300" aria-hidden="true">
              ·
            </span>
            <span>{PROFILE.location}</span>
          </p>

          <div className="flex items-center gap-5">
            <a
              href={PROFILE.siteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono hover:text-slate-900 transition-colors"
            >
              tufaful.github.io
            </a>
            <a
              href={PROFILE.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-slate-900 transition-colors"
            >
              GitHub
            </a>
            <a
              href={`mailto:${PROFILE.email}`}
              className="hover:text-slate-900 transition-colors"
            >
              Email
            </a>
          </div>
        </div>
      </footer>
    </>
  );
}
