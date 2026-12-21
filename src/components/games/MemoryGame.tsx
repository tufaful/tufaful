import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Anchor,
  Compass,
  Crown,
  Feather,
  Flame,
  Gem,
  Leaf,
  Moon,
  Music,
  RotateCcw,
  Shield,
  Sun,
  Zap,
} from 'lucide-react';
import type { Lang } from '../../types/games';
import type { SoundPlayer } from '../../utils/sound';

type BoardSize = '4x4' | '6x4';

interface MemoryCard {
  uid: string;
  pairId: number;
  iconIndex: number;
  matched: boolean;
}

interface MemoryGameProps {
  lang: Lang;
  best4x4: number | null;
  best6x4: number | null;
  sound: SoundPlayer;
  onUpdateBest: (size: BoardSize, moves: number) => void;
}

const CARD_SYMBOLS = [
  { Icon: Anchor, color: 'text-sky-500' },
  { Icon: Compass, color: 'text-emerald-500' },
  { Icon: Crown, color: 'text-amber-500' },
  { Icon: Feather, color: 'text-violet-500' },
  { Icon: Flame, color: 'text-orange-500' },
  { Icon: Gem, color: 'text-pink-500' },
  { Icon: Leaf, color: 'text-lime-500' },
  { Icon: Moon, color: 'text-indigo-400' },
  { Icon: Music, color: 'text-cyan-500' },
  { Icon: Shield, color: 'text-teal-500' },
  { Icon: Sun, color: 'text-yellow-500' },
  { Icon: Zap, color: 'text-rose-500' },
];

function createDeck(size: BoardSize): MemoryCard[] {
  const pairs = size === '4x4' ? 8 : 12;
  const deck: MemoryCard[] = [];
  for (let i = 0; i < pairs; i += 1) {
    deck.push({ uid: `${i}-a-${Math.random()}`, pairId: i, iconIndex: i, matched: false });
    deck.push({ uid: `${i}-b-${Math.random()}`, pairId: i, iconIndex: i, matched: false });
  }
  for (let i = deck.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

function formatSeconds(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const MemoryGame: React.FC<MemoryGameProps> = ({
  lang,
  best4x4,
  best6x4,
  sound,
  onUpdateBest,
}) => {
  const [boardSize, setBoardSize] = useState<BoardSize>('4x4');
  const [cards, setCards] = useState<MemoryCard[]>(() => createDeck('4x4'));
  const [flippedIndices, setFlippedIndices] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [streak, setStreak] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [started, setStarted] = useState(false);
  const [won, setWon] = useState(false);
  const [locked, setLocked] = useState(false);
  const mismatchTimerRef = useRef<number | null>(null);

  const bestForSize = boardSize === '4x4' ? best4x4 : best6x4;

  const clearPendingTimer = () => {
    if (mismatchTimerRef.current !== null) {
      window.clearTimeout(mismatchTimerRef.current);
      mismatchTimerRef.current = null;
    }
  };

  useEffect(() => clearPendingTimer, []);

  useEffect(() => {
    if (!started || won) return;
    const id = window.setInterval(() => setElapsed((t) => t + 1), 1000);
    return () => window.clearInterval(id);
  }, [started, won]);

  const startNewGame = useCallback(
    (nextSize: BoardSize = boardSize) => {
      clearPendingTimer();
      sound.tap();
      setBoardSize(nextSize);
      setCards(createDeck(nextSize));
      setFlippedIndices([]);
      setMoves(0);
      setStreak(0);
      setElapsed(0);
      setStarted(false);
      setWon(false);
      setLocked(false);
    },
    [boardSize, sound]
  );

  const handleCardClick = (index: number) => {
    if (locked || won) return;
    if (flippedIndices.includes(index) || cards[index].matched) return;

    if (!started) setStarted(true);
    sound.flip();

    const nextFlipped = [...flippedIndices, index];
    setFlippedIndices(nextFlipped);

    if (nextFlipped.length < 2) return;

    const [firstIdx, secondIdx] = nextFlipped;
    const first = cards[firstIdx];
    const second = cards[secondIdx];
    const nextMoves = moves + 1;
    setMoves(nextMoves);

    if (first.pairId === second.pairId) {
      const updated = cards.map((card, i) =>
        i === firstIdx || i === secondIdx ? { ...card, matched: true } : card
      );
      setCards(updated);
      setFlippedIndices([]);
      setStreak((s) => s + 1);
      sound.match();

      if (updated.every((c) => c.matched)) {
        setWon(true);
        sound.win();
        onUpdateBest(boardSize, nextMoves);
      }
    } else {
      setLocked(true);
      setStreak(0);
      mismatchTimerRef.current = window.setTimeout(() => {
        setFlippedIndices([]);
        setLocked(false);
        mismatchTimerRef.current = null;
      }, 650);
    }
  };

  const matchedPairs = cards.filter((c) => c.matched).length / 2;
  const totalPairs = cards.length / 2;

  return (
    <div className="mx-auto max-w-2xl">
      {/* HUD */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4 border-b border-zinc-200 pb-4 dark:border-zinc-800">
        <div className="flex flex-wrap items-center gap-6">
          <div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {lang === 'bn' ? 'চাল' : 'Moves'}
            </p>
            <p className="font-mono text-2xl font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
              {moves}
            </p>
          </div>
          <div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {lang === 'bn' ? 'জোড়া' : 'Pairs'}
            </p>
            <p className="font-mono text-2xl font-semibold tabular-nums text-sky-600 dark:text-sky-400">
              {matchedPairs}/{totalPairs}
            </p>
          </div>
          <div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {lang === 'bn' ? 'সময়' : 'Time'}
            </p>
            <p className="font-mono text-2xl font-semibold tabular-nums text-zinc-700 dark:text-zinc-300">
              {formatSeconds(elapsed)}
            </p>
          </div>
          <div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {lang === 'bn' ? 'সেরা চাল' : 'Best'}
            </p>
            <p className="font-mono text-2xl font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
              {bestForSize ?? '—'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 rounded-lg bg-zinc-100 p-1 dark:bg-zinc-900">
            {(['4x4', '6x4'] as BoardSize[]).map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => startNewGame(size)}
                className={`cursor-pointer rounded-md px-3 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                  boardSize === size
                    ? 'bg-white text-zinc-900 shadow-sm dark:bg-zinc-800 dark:text-zinc-100'
                    : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                }`}
              >
                {size}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => startNewGame(boardSize)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-sky-500 px-3.5 py-2 text-xs font-semibold text-zinc-950 transition-colors hover:bg-sky-400"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{lang === 'bn' ? 'রিস্টার্ট' : 'Restart'}</span>
          </button>
        </div>
      </div>

      {/* Grid */}
      <div className="relative">
        <div
          className={`grid gap-3 ${
            boardSize === '4x4' ? 'grid-cols-4' : 'grid-cols-4 sm:grid-cols-6'
          }`}
        >
          {cards.map((card, index) => {
            const isFaceUp = card.matched || flippedIndices.includes(index);
            const { Icon, color } = CARD_SYMBOLS[card.iconIndex];
            return (
              <button
                key={card.uid}
                type="button"
                onClick={() => handleCardClick(index)}
                disabled={card.matched}
                aria-label={
                  isFaceUp
                    ? lang === 'bn'
                      ? 'উন্মুক্ত কার্ড'
                      : 'Revealed card'
                    : lang === 'bn'
                      ? 'লুকানো কার্ড উল্টাও'
                      : 'Flip hidden card'
                }
                className="memory-card-perspective aspect-square cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 disabled:cursor-default"
              >
                <div className={`memory-card-inner ${isFaceUp ? 'is-flipped' : ''}`}>
                  {/* Back face */}
                  <div className="memory-card-face flex items-center justify-center rounded-xl border border-zinc-300 bg-zinc-200 transition-colors hover:border-sky-400 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800/90 dark:hover:border-sky-500 dark:hover:bg-zinc-800">
                    <div className="h-3 w-3 rotate-45 rounded-[2px] bg-zinc-400/70 dark:bg-zinc-600" />
                  </div>
                  {/* Front face */}
                  <div
                    className={`memory-card-face memory-card-front flex items-center justify-center rounded-xl border ${
                      card.matched
                        ? 'border-emerald-500/50 bg-emerald-50 dark:bg-emerald-950/40'
                        : 'border-zinc-200 bg-white dark:border-zinc-700 dark:bg-zinc-900'
                    }`}
                  >
                    <Icon className={`h-8 w-8 sm:h-9 sm:w-9 ${color}`} strokeWidth={2} />
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {won && (
          <div className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl bg-zinc-950/80 px-6 text-center backdrop-blur-[2px]">
            <h2 className="font-display text-3xl font-bold text-white">
              {lang === 'bn' ? 'সব জোড়া মিলে গেছে!' : 'All Pairs Matched!'}
            </h2>
            <p className="mt-2 font-mono text-base tabular-nums text-emerald-400">
              {lang === 'bn'
                ? `${moves} চাল · ${formatSeconds(elapsed)}`
                : `${moves} moves · ${formatSeconds(elapsed)}`}
            </p>
            <button
              type="button"
              onClick={() => startNewGame(boardSize)}
              className="mt-6 inline-flex cursor-pointer items-center gap-2 rounded-lg bg-emerald-500 px-6 py-2.5 text-sm font-semibold text-zinc-950 hover:bg-emerald-400"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>{lang === 'bn' ? 'আবার খেলো' : 'Play Again'}</span>
            </button>
          </div>
        )}
      </div>

      <p className="mt-4 text-center text-xs text-zinc-500 dark:text-zinc-400">
        {streak >= 2
          ? lang === 'bn'
            ? `দারুণ ধারাবাহিকতা: টানা ${streak} জোড়া!`
            : `Hot streak: ${streak} matches in a row!`
          : lang === 'bn'
            ? 'একই ধরনের দুটি আইকন খুঁজে বের করো'
            : 'Find matching pairs in as few moves as possible'}
      </p>
    </div>
  );
};
