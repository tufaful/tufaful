import React, { useEffect, useState } from 'react';
import { ArrowUpRight, Moon, RotateCcw, Sun, Volume2, VolumeX } from 'lucide-react';
import { GAME_CATALOG, formatBestScoreLabel } from '../data/gameCatalog';
import type { GameId, HighScores, Lang, ThemeMode } from '../types/games';

interface GameHubProps {
  lang: Lang;
  theme: ThemeMode;
  soundEnabled: boolean;
  scores: HighScores;
  onSelectGame: (id: GameId) => void;
  onToggleLang: () => void;
  onToggleTheme: () => void;
  onToggleSound: () => void;
  onResetScores: () => void;
}

export const GameHub: React.FC<GameHubProps> = ({
  lang,
  theme,
  soundEnabled,
  scores,
  onSelectGame,
  onToggleLang,
  onToggleTheme,
  onToggleSound,
  onResetScores,
}) => {
  const [confirmingReset, setConfirmingReset] = useState(false);

  useEffect(() => {
    if (!confirmingReset) return;
    const timer = window.setTimeout(() => setConfirmingReset(false), 4000);
    return () => window.clearTimeout(timer);
  }, [confirmingReset]);

  const [featured, ...others] = GAME_CATALOG;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Hero */}
      <section className="mb-10 flex flex-col justify-between gap-6 border-b border-zinc-200 pb-8 md:flex-row md:items-end dark:border-zinc-800">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
            {lang === 'bn' ? 'মিনি গেম কালেকশন · কোনো বিজ্ঞাপন নেই' : 'Mini Game Collection · Ad-Free'}
          </p>
          <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-zinc-900 sm:text-5xl dark:text-zinc-50">
            {lang === 'bn'
              ? 'বিরতির সময়ে খেলার জন্য ৫টি মজার গেম'
              : 'Five fast games built for quick breaks'}
          </h1>
          <p className="mt-3 text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
            {lang === 'bn'
              ? 'সব স্কোর তোমার ব্রাউজারেই সেভ থাকে। কোনো অ্যাকাউন্ট বা ইন্টারনেটের ঝামেলা ছাড়াই সরাসরি খেলতে শুরু করো।'
              : 'High scores save right in your browser. Jump straight into any game with keyboard, mouse, or touch.'}
          </p>
        </div>

        {/* Workspace Controls (lives below top bar per contract) */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleLang}
            className="cursor-pointer rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs font-semibold text-zinc-700 whitespace-nowrap transition-colors hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            {lang === 'bn' ? 'EN' : 'বাংলা'}
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Mute sound' : 'Enable sound'}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs font-medium text-zinc-700 whitespace-nowrap transition-colors hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            {soundEnabled ? (
              <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>
              {soundEnabled
                ? lang === 'bn'
                  ? 'সাউন্ড চালু'
                  : 'Sound On'
                : lang === 'bn'
                  ? 'মিউট'
                  : 'Muted'}
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex cursor-pointer items-center justify-center rounded-lg border border-zinc-200 bg-white p-2 text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </section>

      {/* Featured Game */}
      <button
        type="button"
        onClick={() => onSelectGame(featured.id)}
        className="group mb-6 grid w-full cursor-pointer grid-cols-1 items-stretch overflow-hidden rounded-2xl border border-zinc-200 bg-white text-left transition-colors hover:border-emerald-500/60 md:grid-cols-12 dark:border-zinc-800 dark:bg-zinc-900/70 dark:hover:border-emerald-500/50"
      >
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-zinc-900 md:col-span-7 md:aspect-auto md:min-h-[300px]">
          <img
            src={featured.coverImage}
            alt={featured.title[lang]}
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </div>
        <div className="flex flex-col justify-between p-6 sm:p-8 md:col-span-5">
          <div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              <span>{featured.category[lang]}</span>
              <span aria-hidden="true"> · </span>
              <span className="font-mono tabular-nums">
                {formatBestScoreLabel(featured.id, scores, lang)}
              </span>
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
              {featured.title[lang]}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              {featured.description[lang]}
            </p>
          </div>
          <div className="mt-8 flex items-center justify-between border-t border-zinc-200 pt-4 text-sm font-semibold text-emerald-600 dark:border-zinc-800 dark:text-emerald-400">
            <span>{lang === 'bn' ? 'এখনই খেলো' : 'Play Now'}</span>
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </div>
        </div>
      </button>

      {/* Remaining 4 Games Grid */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {others.map((game) => (
          <button
            key={game.id}
            type="button"
            onClick={() => onSelectGame(game.id)}
            className="group flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white text-left transition-colors hover:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-900/70 dark:hover:border-zinc-600"
          >
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-zinc-900">
              <img
                src={game.coverImage}
                alt={game.title[lang]}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
              />
            </div>
            <div className="flex flex-1 flex-col justify-between p-5">
              <div>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  <span>{game.category[lang]}</span>
                  <span aria-hidden="true"> · </span>
                  <span className="font-mono tabular-nums">
                    {formatBestScoreLabel(game.id, scores, lang)}
                  </span>
                </p>
                <h3 className="mt-2 font-display text-xl font-bold text-zinc-900 dark:text-zinc-50">
                  {game.title[lang]}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {game.description[lang]}
                </p>
              </div>
              <div className="mt-5 flex items-center justify-between text-xs font-semibold text-zinc-900 dark:text-zinc-200">
                <span>{lang === 'bn' ? 'খেলা শুরু করো' : 'Launch Game'}</span>
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
            </div>
          </button>
        ))}
      </div>

      {/* Footer */}
      <footer className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-zinc-200 pt-6 text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
        <div className="flex flex-wrap items-center gap-4">
          <span>
            {lang === 'bn' ? 'Playroom — ব্রাউজার গেমস হাব' : 'Playroom — Casual Browser Games'}
          </span>
          <span aria-hidden="true">·</span>
          <a
            href="https://tufaful.github.io/"
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-4 transition-colors hover:text-zinc-900 dark:hover:text-zinc-100"
          >
            {lang === 'bn' ? 'মূল পোর্টফোলিও' : 'Portfolio'}
          </a>
        </div>

        <button
          type="button"
          onClick={() => {
            if (!confirmingReset) {
              setConfirmingReset(true);
              return;
            }
            setConfirmingReset(false);
            onResetScores();
          }}
          className={`inline-flex cursor-pointer items-center gap-1.5 text-xs transition-colors ${
            confirmingReset
              ? 'font-semibold text-rose-500 hover:text-rose-400'
              : 'text-zinc-500 hover:text-rose-500 dark:text-zinc-400 dark:hover:text-rose-400'
          }`}
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>
            {confirmingReset
              ? lang === 'bn'
                ? 'নিশ্চিত করতে আবার ক্লিক করো'
                : 'Click again to confirm'
              : lang === 'bn'
                ? 'সব স্কোর রিসেট করো'
                : 'Reset All Scores'}
          </span>
        </button>
      </footer>
    </div>
  );
};
