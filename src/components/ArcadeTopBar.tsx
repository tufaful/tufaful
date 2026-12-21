import React from 'react';
import { GAME_CATALOG } from '../data/gameCatalog';
import type { GameId, Lang } from '../types/games';

interface ArcadeTopBarProps {
  activeGame: GameId | null;
  lang: Lang;
  onSelectGame: (gameId: GameId | null) => void;
  onPlayRandom: () => void;
}

export const ArcadeTopBar: React.FC<ArcadeTopBarProps> = ({
  activeGame,
  lang,
  onSelectGame,
  onPlayRandom,
}) => {
  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200 bg-white/90 backdrop-blur-md transition-colors duration-200 dark:border-zinc-800/80 dark:bg-zinc-950/90">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => onSelectGame(null)}
          className="cursor-pointer font-display text-lg font-bold tracking-tight text-zinc-900 whitespace-nowrap shrink-0 transition-colors hover:text-emerald-600 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-500 dark:text-zinc-100 dark:hover:text-emerald-400"
        >
          Playroom
        </button>

        <nav
          aria-label={lang === 'bn' ? 'গেম তালিকা' : 'Games navigation'}
          className="hidden md:flex items-center gap-6 text-sm font-medium text-zinc-600 dark:text-zinc-400"
        >
          {GAME_CATALOG.map((game) => {
            const isActive = activeGame === game.id;
            return (
              <button
                key={game.id}
                type="button"
                onClick={() => onSelectGame(game.id)}
                className={`cursor-pointer whitespace-nowrap shrink-0 pb-0.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-500 ${
                  isActive
                    ? 'border-b-2 border-emerald-500 font-semibold text-zinc-900 dark:text-zinc-100'
                    : 'hover:text-zinc-900 dark:hover:text-zinc-100'
                }`}
              >
                {game.title[lang]}
              </button>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={onPlayRandom}
          className="cursor-pointer rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-emerald-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400"
        >
          {lang === 'bn' ? 'র‍্যান্ডম খেলো' : 'Play Random'}
        </button>
      </div>
    </header>
  );
};
