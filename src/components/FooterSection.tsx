import React, { useState } from 'react';
import { ArrowUpRight, Globe, Mail } from 'lucide-react';
import type { GitHubProfile } from '../types/github';
import { GITHUB_OWNER } from '../utils/githubApi';
import { safeExternalUrl } from '../utils/githubLogic';

interface FooterSectionProps {
  profile: GitHubProfile | null;
}

export const FooterSection: React.FC<FooterSectionProps> = ({ profile }) => {
  const [avatarFailed, setAvatarFailed] = useState(false);

  const displayName = profile?.name?.trim() || 'MD Tufaful Ambia';
  const location = profile?.location?.trim();
  const profileUrl =
    safeExternalUrl(profile?.html_url) || `https://github.com/${encodeURIComponent(GITHUB_OWNER)}`;
  const siteUrl = safeExternalUrl(profile?.blog) || 'https://tufaful.github.io/';
  const avatarUrl = safeExternalUrl(profile?.avatar_url);

  return (
    <footer
      id="contact"
      className="scroll-mt-20 border-t border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950"
    >
      <div className="mx-auto max-w-6xl px-5 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-center">
          <div className="flex items-start gap-4">
            {avatarUrl && !avatarFailed ? (
              <img
                src={avatarUrl}
                alt={displayName}
                referrerPolicy="no-referrer"
                onError={() => setAvatarFailed(true)}
                className="h-12 w-12 shrink-0 rounded-full border border-zinc-200 object-cover dark:border-zinc-800"
              />
            ) : (
              <div className="font-display flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-zinc-200 bg-zinc-100 text-sm font-bold text-zinc-800 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200">
                TA
              </div>
            )}

            <div>
              <h2 className="font-display text-xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
                {displayName}
              </h2>
              <p className="mt-1 max-w-md text-sm text-zinc-600 dark:text-zinc-400">
                Available for full-stack web platforms, offline-first Android applications, and custom business software.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-sm font-medium">
            <a
              href="mailto:tufaful.inbox@gmail.com"
              className="inline-flex items-center gap-1.5 text-zinc-700 transition-colors hover:text-blue-600 dark:text-zinc-300 dark:hover:text-blue-400"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              <span>tufaful.inbox@gmail.com</span>
            </a>

            <a
              href={siteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-zinc-700 transition-colors hover:text-blue-600 dark:text-zinc-300 dark:hover:text-blue-400"
            >
              <Globe className="h-4 w-4" aria-hidden="true" />
              <span>tufaful.github.io</span>
            </a>

            <a
              href={profileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-blue-600 transition-colors hover:text-blue-500 dark:text-blue-400"
            >
              <span>GitHub</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-zinc-200 pt-6 text-xs text-zinc-500 dark:border-zinc-800/80 dark:text-zinc-500">
          <p>
            © {new Date().getFullYear()} {displayName}
            {location ? ` · ${location}` : ''}
          </p>
          <p>Built with React, TypeScript &amp; GitHub.</p>
        </div>
      </div>
    </footer>
  );
};
