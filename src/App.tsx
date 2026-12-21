import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Moon, Sun, Volume2, VolumeX } from 'lucide-react';
import { ArcadeTopBar } from './components/ArcadeTopBar';
import { GameHub } from './components/GameHub';
import { SnakeGame } from './components/games/SnakeGame';
import { Game2048 } from './components/games/Game2048';
import { MemoryGame } from './components/games/MemoryGame';
import { TicTacToeGame } from './components/games/TicTacToeGame';
import { ReflexGame } from './components/games/ReflexGame';
import { GAME_CATALOG } from './data/gameCatalog';
import type { GameId, HighScores, Lang, ThemeMode } from './types/games';
import {
  DEFAULT_HIGH_SCORES,
  loadHighScores,
  loadLang,
  loadSoundEnabled,
  loadTheme,
  saveHighScores,
  saveLang,
  saveSoundEnabled,
  saveTheme,
} from './utils/scores';
import { createSoundPlayer } from './utils/sound';

const VALID_GAME_IDS = new Set<GameId>(['snake', '2048', 'memory', 'tictactoe', 'reflex']);

function getGameFromHash(): GameId | null {
  const hash = (window.location.hash || '').replace(/^#\/?/, '').trim().toLowerCase();
  return VALID_GAME_IDS.has(hash as GameId) ? (hash as GameId) : null;
}

export function App() {
  const [activeGame, setActiveGame] = useState<GameId | null>(getGameFromHash);
  const [theme, setTheme] = useState<ThemeMode>(loadTheme);
  const [lang, setLang] = useState<Lang>(loadLang);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(loadSoundEnabled);
  const [scores, setScores] = useState<HighScores>(loadHighScores);

  const sound = useMemo(() => createSoundPlayer(soundEnabled), [soundEnabled]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    saveTheme(theme);
  }, [theme]);

  useEffect(() => {
    saveLang(lang);
  }, [lang]);

  useEffect(() => {
    saveSoundEnabled(soundEnabled);
  }, [soundEnabled]);

  useEffect(() => {
    saveHighScores(scores);
  }, [scores]);

  useEffect(() => {
    const onHashChange = () => setActiveGame(getGameFromHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const selectGame = useCallback(
    (gameId: GameId | null) => {
      sound.tap();
      setActiveGame(gameId);
      if (gameId) {
        window.location.hash = `#/${gameId}`;
      } else {
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [sound]
  );

  const playRandom = useCallback(() => {
    const pool = GAME_CATALOG.map((g) => g.id).filter((id) => id !== activeGame);
    const next = pool[Math.floor(Math.random() * pool.length)] || 'snake';
    selectGame(next);
  }, [activeGame, selectGame]);

  const updateSnakeBest = useCallback((value: number) => {
    setScores((prev) => (value > prev.snakeBest ? { ...prev, snakeBest: value } : prev));
  }, []);

  const update2048Best = useCallback((value: number) => {
    setScores((prev) => (value > prev.game2048Best ? { ...prev, game2048Best: value } : prev));
  }, []);

  const updateMemoryBest = useCallback((size: '4x4' | '6x4', moves: number) => {
    setScores((prev) => {
      if (size === '4x4') {
        if (prev.memoryBest4x4 === null || moves < prev.memoryBest4x4) {
          return { ...prev, memoryBest4x4: moves };
        }
        return prev;
      }
      if (prev.memoryBest6x4 === null || moves < prev.memoryBest6x4) {
        return { ...prev, memoryBest6x4: moves };
      }
      return prev;
    });
  }, []);

  const recordTttResult = useCallback((outcome: 'win' | 'draw' | 'loss') => {
    setScores((prev) => ({
      ...prev,
      tttStats: {
        wins: prev.tttStats.wins + (outcome === 'win' ? 1 : 0),
        draws: prev.tttStats.draws + (outcome === 'draw' ? 1 : 0),
        losses: prev.tttStats.losses + (outcome === 'loss' ? 1 : 0),
      },
    }));
  }, []);

  const updateReflexBestMs = useCallback((avgMs: number) => {
    setScores((prev) => {
      if (prev.reflexBestMs === null || avgMs < prev.reflexBestMs) {
        return { ...prev, reflexBestMs: avgMs };
      }
      return prev;
    });
  }, []);

  const updateWhackBest = useCallback((value: number) => {
    setScores((prev) => (value > prev.whackBest ? { ...prev, whackBest: value } : prev));
  }, []);

  const handleResetScores = useCallback(() => {
    sound.tap();
    setScores(DEFAULT_HIGH_SCORES);
  }, [sound]);

  const activeMeta = activeGame
    ? GAME_CATALOG.find((item) => item.id === activeGame) || null
    : null;

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 transition-colors duration-200 dark:bg-zinc-950 dark:text-zinc-100">
      <ArcadeTopBar
        activeGame={activeGame}
        lang={lang}
        onSelectGame={selectGame}
        onPlayRandom={playRandom}
      />

      <main className="pb-16">
        {!activeGame || !activeMeta ? (
          <GameHub
            lang={lang}
            theme={theme}
            soundEnabled={soundEnabled}
            scores={scores}
            onSelectGame={selectGame}
            onToggleLang={() => setLang((prev) => (prev === 'bn' ? 'en' : 'bn'))}
            onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
            onToggleSound={() => setSoundEnabled((prev) => !prev)}
            onResetScores={handleResetScores}
          />
        ) : (
          <div className="mx-auto max-w-5xl px-4 pt-8 sm:px-6 lg:px-8">
            {/* Active Game Header Bar */}
            <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => selectGame(null)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs font-medium text-zinc-700 whitespace-nowrap transition-colors hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{lang === 'bn' ? 'সব গেম' : 'All Games'}</span>
                </button>
                <div>
                  <h1 className="font-display text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl dark:text-zinc-50">
                    {activeMeta.title[lang]}
                  </h1>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    {activeMeta.controlsHint[lang]}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setLang((prev) => (prev === 'bn' ? 'en' : 'bn'))}
                  className="cursor-pointer rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs font-semibold text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
                >
                  {lang === 'bn' ? 'EN' : 'বাংলা'}
                </button>
                <button
                  type="button"
                  onClick={() => setSoundEnabled((prev) => !prev)}
                  aria-label={soundEnabled ? 'Mute sound' : 'Enable sound'}
                  className="inline-flex cursor-pointer items-center justify-center rounded-lg border border-zinc-200 bg-white p-2 text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
                >
                  {soundEnabled ? (
                    <Volume2 className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <VolumeX className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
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
            </div>

            {/* Game Stage */}
            <div className="rounded-2xl border border-zinc-200 bg-white p-5 sm:p-8 dark:border-zinc-800 dark:bg-zinc-900/50">
              {activeGame === 'snake' && (
                <SnakeGame
                  lang={lang}
                  bestScore={scores.snakeBest}
                  sound={sound}
                  onUpdateBest={updateSnakeBest}
                />
              )}
              {activeGame === '2048' && (
                <Game2048
                  lang={lang}
                  bestScore={scores.game2048Best}
                  sound={sound}
                  onUpdateBest={update2048Best}
                />
              )}
              {activeGame === 'memory' && (
                <MemoryGame
                  lang={lang}
                  best4x4={scores.memoryBest4x4}
                  best6x4={scores.memoryBest6x4}
                  sound={sound}
                  onUpdateBest={updateMemoryBest}
                />
              )}
              {activeGame === 'tictactoe' && (
                <TicTacToeGame
                  lang={lang}
                  stats={scores.tttStats}
                  sound={sound}
                  onRecordResult={recordTttResult}
                />
              )}
              {activeGame === 'reflex' && (
                <ReflexGame
                  lang={lang}
                  bestMs={scores.reflexBestMs}
                  whackBest={scores.whackBest}
                  sound={sound}
                  onUpdateBestMs={updateReflexBestMs}
                  onUpdateWhackBest={updateWhackBest}
                />
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
