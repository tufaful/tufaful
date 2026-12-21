import React, { useCallback, useEffect, useRef, useState } from 'react';
import { RotateCcw, Undo2 } from 'lucide-react';
import type { Lang } from '../../types/games';
import type { SoundPlayer } from '../../utils/sound';

type Board = number[][];
type Dir = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

interface Game2048Props {
  lang: Lang;
  bestScore: number;
  sound: SoundPlayer;
  onUpdateBest: (score: number) => void;
}

const SIZE = 4;

function emptyBoard(): Board {
  return Array.from({ length: SIZE }, () => Array<number>(SIZE).fill(0));
}

function cloneBoard(b: Board): Board {
  return b.map((row) => [...row]);
}

function addRandomTile(board: Board): Board {
  const next = cloneBoard(board);
  const empty: Array<[number, number]> = [];
  for (let r = 0; r < SIZE; r += 1) {
    for (let c = 0; c < SIZE; c += 1) {
      if (next[r][c] === 0) empty.push([r, c]);
    }
  }
  if (empty.length === 0) return next;
  const [rr, cc] = empty[Math.floor(Math.random() * empty.length)];
  next[rr][cc] = Math.random() < 0.9 ? 2 : 4;
  return next;
}

function createStartBoard(): Board {
  return addRandomTile(addRandomTile(emptyBoard()));
}

function slideRowLeft(row: number[]): { row: number[]; gained: number; merges: number } {
  const compact = row.filter((v) => v !== 0);
  const out: number[] = [];
  let gained = 0;
  let merges = 0;
  for (let i = 0; i < compact.length; i += 1) {
    if (i + 1 < compact.length && compact[i] === compact[i + 1]) {
      const merged = compact[i] * 2;
      out.push(merged);
      gained += merged;
      merges += 1;
      i += 1;
    } else {
      out.push(compact[i]);
    }
  }
  while (out.length < SIZE) out.push(0);
  return { row: out, gained, merges };
}

function rotateClockwise(board: Board): Board {
  const out = emptyBoard();
  for (let r = 0; r < SIZE; r += 1) {
    for (let c = 0; c < SIZE; c += 1) {
      out[c][SIZE - 1 - r] = board[r][c];
    }
  }
  return out;
}

function moveBoard(
  board: Board,
  dir: Dir
): { board: Board; moved: boolean; gained: number; merges: number; maxTile: number } {
  const rotationsNeeded: Record<Dir, number> = {
    LEFT: 0,
    DOWN: 1,
    RIGHT: 2,
    UP: 3,
  };
  let working = cloneBoard(board);
  const rot = rotationsNeeded[dir];
  for (let i = 0; i < rot; i += 1) working = rotateClockwise(working);

  let gained = 0;
  let merges = 0;
  const slid = working.map((row) => {
    const res = slideRowLeft(row);
    gained += res.gained;
    merges += res.merges;
    return res.row;
  });

  let restored = slid;
  for (let i = 0; i < (4 - rot) % 4; i += 1) restored = rotateClockwise(restored);

  let moved = false;
  let maxTile = 0;
  for (let r = 0; r < SIZE; r += 1) {
    for (let c = 0; c < SIZE; c += 1) {
      if (restored[r][c] !== board[r][c]) moved = true;
      if (restored[r][c] > maxTile) maxTile = restored[r][c];
    }
  }

  return { board: restored, moved, gained, merges, maxTile };
}

function canMove(board: Board): boolean {
  for (let r = 0; r < SIZE; r += 1) {
    for (let c = 0; c < SIZE; c += 1) {
      const v = board[r][c];
      if (v === 0) return true;
      if (c + 1 < SIZE && board[r][c + 1] === v) return true;
      if (r + 1 < SIZE && board[r + 1][c] === v) return true;
    }
  }
  return false;
}

function getTileStyle(value: number): string {
  switch (value) {
    case 0:
      return 'bg-zinc-200/70 dark:bg-zinc-800/70 text-transparent';
    case 2:
      return 'bg-zinc-100 text-zinc-800 dark:bg-zinc-700 dark:text-zinc-100';
    case 4:
      return 'bg-amber-100 text-zinc-900 dark:bg-amber-900/60 dark:text-amber-100';
    case 8:
      return 'bg-orange-400 text-white';
    case 16:
      return 'bg-orange-500 text-white';
    case 32:
      return 'bg-rose-500 text-white';
    case 64:
      return 'bg-rose-600 text-white';
    case 128:
      return 'bg-amber-400 text-zinc-950';
    case 256:
      return 'bg-amber-500 text-zinc-950';
    case 512:
      return 'bg-emerald-500 text-zinc-950';
    case 1024:
      return 'bg-teal-500 text-zinc-950';
    case 2048:
      return 'bg-emerald-400 text-zinc-950 ring-2 ring-amber-300';
    default:
      return 'bg-indigo-600 text-white';
  }
}

export const Game2048: React.FC<Game2048Props> = ({
  lang,
  bestScore,
  sound,
  onUpdateBest,
}) => {
  const [board, setBoard] = useState<Board>(createStartBoard);
  const [score, setScore] = useState(0);
  const [history, setHistory] = useState<{ board: Board; score: number } | null>(null);
  const [won, setWon] = useState(false);
  const [keepPlaying, setKeepPlaying] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [moveCount, setMoveCount] = useState(0);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const performMove = useCallback(
    (dir: Dir) => {
      if (gameOver || (won && !keepPlaying)) return;
      const result = moveBoard(board, dir);
      if (!result.moved) return;

      setHistory({ board: cloneBoard(board), score });
      const nextBoard = addRandomTile(result.board);
      const nextScore = score + result.gained;
      setBoard(nextBoard);
      setScore(nextScore);
      setMoveCount((c) => c + 1);

      if (nextScore > bestScore) {
        onUpdateBest(nextScore);
      }

      if (result.merges > 0) {
        sound.merge(Math.min(10, Math.floor(Math.log2(Math.max(2, result.gained)))));
      } else {
        sound.move();
      }

      if (result.maxTile >= 2048 && !won && !keepPlaying) {
        setWon(true);
        sound.win();
      } else if (!canMove(nextBoard)) {
        setGameOver(true);
        sound.gameOver();
      }
    },
    [board, score, bestScore, gameOver, won, keepPlaying, onUpdateBest, sound]
  );

  const handleRestart = useCallback(() => {
    sound.tap();
    setBoard(createStartBoard());
    setScore(0);
    setHistory(null);
    setWon(false);
    setKeepPlaying(false);
    setGameOver(false);
    setMoveCount(0);
  }, [sound]);

  const handleUndo = useCallback(() => {
    if (!history) return;
    sound.tap();
    setBoard(history.board);
    setScore(history.score);
    setHistory(null);
    setGameOver(false);
  }, [history, sound]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
        e.preventDefault();
      }
      if (k === 'arrowup' || k === 'w') performMove('UP');
      else if (k === 'arrowdown' || k === 's') performMove('DOWN');
      else if (k === 'arrowleft' || k === 'a') performMove('LEFT');
      else if (k === 'arrowright' || k === 'd') performMove('RIGHT');
      else if (k === 'u' || (e.ctrlKey && k === 'z')) handleUndo();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [performMove, handleUndo]);

  const onTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    if (t) touchStartRef.current = { x: t.clientX, y: t.clientY };
  };

  const onTouchEnd = (e: React.TouchEvent) => {
    const start = touchStartRef.current;
    const t = e.changedTouches[0];
    touchStartRef.current = null;
    if (!start || !t) return;
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (Math.abs(dx) < 24 && Math.abs(dy) < 24) return;
    if (Math.abs(dx) > Math.abs(dy)) performMove(dx > 0 ? 'RIGHT' : 'LEFT');
    else performMove(dy > 0 ? 'DOWN' : 'UP');
  };

  return (
    <div className="mx-auto max-w-lg">
      {/* HUD */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4 border-b border-zinc-200 pb-4 dark:border-zinc-800">
        <div className="flex items-center gap-6">
          <div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {lang === 'bn' ? 'স্কোর' : 'Score'}
            </p>
            <p className="font-mono text-2xl font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
              {score}
            </p>
          </div>
          <div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {lang === 'bn' ? 'সেরা স্কোর' : 'Best'}
            </p>
            <p className="font-mono text-2xl font-semibold tabular-nums text-amber-600 dark:text-amber-400">
              {bestScore}
            </p>
          </div>
          <div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {lang === 'bn' ? 'চাল' : 'Moves'}
            </p>
            <p className="font-mono text-2xl font-semibold tabular-nums text-zinc-700 dark:text-zinc-300">
              {moveCount}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleUndo}
            disabled={!history}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-zinc-200 px-3 py-2 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-900"
          >
            <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{lang === 'bn' ? 'আনডু' : 'Undo'}</span>
          </button>
          <button
            type="button"
            onClick={handleRestart}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-amber-500 px-3.5 py-2 text-xs font-semibold text-zinc-950 transition-colors hover:bg-amber-400"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{lang === 'bn' ? 'নতুন খেলা' : 'New Game'}</span>
          </button>
        </div>
      </div>

      {/* Board */}
      <div
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        className="relative rounded-2xl border border-zinc-200 bg-zinc-300/60 p-3 touch-none dark:border-zinc-800 dark:bg-zinc-900"
      >
        <div className="grid grid-cols-4 gap-3">
          {board.map((row, rIdx) =>
            row.map((val, cIdx) => {
              const fontSize =
                val >= 1024 ? 'text-xl sm:text-2xl' : val >= 128 ? 'text-2xl sm:text-3xl' : 'text-3xl sm:text-4xl';
              return (
                <div
                  key={`${rIdx}-${cIdx}-${val}`}
                  className={`flex aspect-square items-center justify-center rounded-xl font-display font-bold tabular-nums transition-transform duration-150 ${
                    val > 0 ? 'tile-pop' : ''
                  } ${fontSize} ${getTileStyle(val)}`}
                >
                  {val > 0 ? val : ''}
                </div>
              );
            })
          )}
        </div>

        {(won && !keepPlaying) && (
          <div className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl bg-zinc-950/80 px-6 text-center backdrop-blur-[2px]">
            <h2 className="font-display text-3xl font-bold text-amber-400">
              {lang === 'bn' ? '২০৪৮ তৈরি করেছ!' : 'You Reached 2048!'}
            </h2>
            <p className="mt-2 font-mono text-base tabular-nums text-zinc-200">
              {lang === 'bn' ? `স্কোর: ${score}` : `Score: ${score}`}
            </p>
            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  sound.tap();
                  setKeepPlaying(true);
                }}
                className="cursor-pointer rounded-lg bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-zinc-950 hover:bg-emerald-400"
              >
                {lang === 'bn' ? 'চালিয়ে যাও' : 'Keep Playing'}
              </button>
              <button
                type="button"
                onClick={handleRestart}
                className="cursor-pointer rounded-lg border border-zinc-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-zinc-800"
              >
                {lang === 'bn' ? 'আবার খেলো' : 'Play Again'}
              </button>
            </div>
          </div>
        )}

        {gameOver && (
          <div className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl bg-zinc-950/80 px-6 text-center backdrop-blur-[2px]">
            <h2 className="font-display text-3xl font-bold text-white">
              {lang === 'bn' ? 'কোনো চাল বাকি নেই' : 'No Moves Left'}
            </h2>
            <p className="mt-2 font-mono text-base tabular-nums text-amber-400">
              {lang === 'bn' ? `চূড়ান্ত স্কোর: ${score}` : `Final Score: ${score}`}
            </p>
            <button
              type="button"
              onClick={handleRestart}
              className="mt-6 inline-flex cursor-pointer items-center gap-2 rounded-lg bg-amber-500 px-6 py-2.5 text-sm font-semibold text-zinc-950 hover:bg-amber-400"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>{lang === 'bn' ? 'আবার খেলো' : 'Play Again'}</span>
            </button>
          </div>
        )}
      </div>

      <p className="mt-4 text-center text-xs text-zinc-500 dark:text-zinc-400">
        {lang === 'bn'
          ? 'কন্ট্রোল: অ্যারো কী / WASD · U চাপলে আনডু · মোবাইলে যেকোনো দিকে সোয়াইপ করো'
          : 'Controls: Arrow Keys / WASD · U to Undo · Swipe in any direction on mobile'}
      </p>
    </div>
  );
};
