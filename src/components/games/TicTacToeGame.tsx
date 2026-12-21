import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Circle, RotateCcw, X } from 'lucide-react';
import type { Lang, TicTacToeStats } from '../../types/games';
import type { SoundPlayer } from '../../utils/sound';

type Cell = 'X' | 'O' | null;
type OpponentMode = 'ai-hard' | 'ai-medium' | 'ai-easy' | 'pvp';

interface TicTacToeGameProps {
  lang: Lang;
  stats: TicTacToeStats;
  sound: SoundPlayer;
  onRecordResult: (outcome: 'win' | 'draw' | 'loss') => void;
}

const WIN_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

function checkWinner(board: Cell[]): { winner: 'X' | 'O'; line: number[] } | null {
  for (const line of WIN_LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a] as 'X' | 'O', line };
    }
  }
  return null;
}

function getEmptyIndices(board: Cell[]): number[] {
  const out: number[] = [];
  for (let i = 0; i < board.length; i += 1) {
    if (board[i] === null) out.push(i);
  }
  return out;
}

function minimax(board: Cell[], isMaximizing: boolean, depth: number): number {
  const res = checkWinner(board);
  if (res?.winner === 'O') return 10 - depth;
  if (res?.winner === 'X') return depth - 10;
  const empty = getEmptyIndices(board);
  if (empty.length === 0) return 0;

  if (isMaximizing) {
    let best = -Infinity;
    for (const idx of empty) {
      board[idx] = 'O';
      best = Math.max(best, minimax(board, false, depth + 1));
      board[idx] = null;
    }
    return best;
  }

  let best = Infinity;
  for (const idx of empty) {
    board[idx] = 'X';
    best = Math.min(best, minimax(board, true, depth + 1));
    board[idx] = null;
  }
  return best;
}

function pickBotMove(board: Cell[], difficulty: OpponentMode): number | null {
  const empty = getEmptyIndices(board);
  if (empty.length === 0) return null;

  if (difficulty === 'ai-easy') {
    return empty[Math.floor(Math.random() * empty.length)];
  }

  if (difficulty === 'ai-medium' && Math.random() < 0.45) {
    return empty[Math.floor(Math.random() * empty.length)];
  }

  let bestScore = -Infinity;
  let bestMoves: number[] = [];
  const copy = [...board];
  for (const idx of empty) {
    copy[idx] = 'O';
    const score = minimax(copy, false, 0);
    copy[idx] = null;
    if (score > bestScore) {
      bestScore = score;
      bestMoves = [idx];
    } else if (score === bestScore) {
      bestMoves.push(idx);
    }
  }
  return bestMoves[Math.floor(Math.random() * bestMoves.length)];
}

export const TicTacToeGame: React.FC<TicTacToeGameProps> = ({
  lang,
  stats,
  sound,
  onRecordResult,
}) => {
  const [board, setBoard] = useState<Cell[]>(() => Array<Cell>(9).fill(null));
  const [mode, setMode] = useState<OpponentMode>('ai-hard');
  const [turn, setTurn] = useState<'X' | 'O'>('X');
  const [winInfo, setWinInfo] = useState<{ winner: 'X' | 'O'; line: number[] } | null>(null);
  const [isDraw, setIsDraw] = useState(false);
  const [botThinking, setBotThinking] = useState(false);
  const botTimerRef = useRef<number | null>(null);

  const clearBotTimer = () => {
    if (botTimerRef.current !== null) {
      window.clearTimeout(botTimerRef.current);
      botTimerRef.current = null;
    }
  };

  useEffect(() => clearBotTimer, []);

  const resetMatch = useCallback(
    (nextMode: OpponentMode = mode) => {
      clearBotTimer();
      sound.tap();
      setMode(nextMode);
      setBoard(Array<Cell>(9).fill(null));
      setTurn('X');
      setWinInfo(null);
      setIsDraw(false);
      setBotThinking(false);
    },
    [mode, sound]
  );

  const finishIfEnded = useCallback(
    (nextBoard: Cell[], isBotTurn: boolean) => {
      const result = checkWinner(nextBoard);
      if (result) {
        setWinInfo(result);
        if (mode !== 'pvp') {
          if (result.winner === 'X') {
            sound.win();
            onRecordResult('win');
          } else {
            sound.gameOver();
            onRecordResult('loss');
          }
        } else {
          sound.win();
          onRecordResult(isBotTurn ? 'loss' : 'win');
        }
        return true;
      }
      if (getEmptyIndices(nextBoard).length === 0) {
        setIsDraw(true);
        sound.miss();
        if (mode !== 'pvp') onRecordResult('draw');
        else onRecordResult('draw');
        return true;
      }
      return false;
    },
    [mode, onRecordResult, sound]
  );

  const handleCellClick = (index: number) => {
    if (board[index] !== null || winInfo || isDraw || botThinking) return;
    const nextBoard = [...board];
    nextBoard[index] = turn;
    setBoard(nextBoard);
    sound.tap();

    if (finishIfEnded(nextBoard, turn === 'O')) return;

    const nextTurn: 'X' | 'O' = turn === 'X' ? 'O' : 'X';
    setTurn(nextTurn);

    if (mode !== 'pvp' && nextTurn === 'O') {
      setBotThinking(true);
      botTimerRef.current = window.setTimeout(() => {
        const botIdx = pickBotMove(nextBoard, mode);
        if (botIdx !== null) {
          const afterBot = [...nextBoard];
          afterBot[botIdx] = 'O';
          setBoard(afterBot);
          sound.move();
          if (!finishIfEnded(afterBot, true)) {
            setTurn('X');
          }
        }
        setBotThinking(false);
        botTimerRef.current = null;
      }, 450);
    }
  };

  const statusText = (() => {
    if (winInfo) {
      if (mode === 'pvp') {
        return lang === 'bn'
          ? `প্লেয়ার ${winInfo.winner} জিতেছে!`
          : `Player ${winInfo.winner} Wins!`;
      }
      return winInfo.winner === 'X'
        ? lang === 'bn'
          ? 'তুমি জিতেছ!'
          : 'You Win!'
        : lang === 'bn'
          ? 'AI জিতেছে!'
          : 'Bot Wins!';
    }
    if (isDraw) return lang === 'bn' ? 'ম্যাচ ড্র হয়েছে' : 'It’s a Draw';
    if (botThinking) return lang === 'bn' ? 'AI চাল ভাবছে...' : 'Bot is thinking...';
    if (mode === 'pvp') {
      return lang === 'bn' ? `এখন প্লেয়ার ${turn}-এর চাল` : `Player ${turn}’s turn`;
    }
    return turn === 'X'
      ? lang === 'bn'
        ? 'তোমার চাল (X)'
        : 'Your turn (X)'
      : lang === 'bn'
        ? 'AI-এর চাল (O)'
        : 'Bot turn (O)';
  })();

  return (
    <div className="mx-auto max-w-md">
      {/* HUD */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4 border-b border-zinc-200 pb-4 dark:border-zinc-800">
        <div className="flex items-center gap-6">
          <div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {lang === 'bn' ? 'জয়' : 'Wins'}
            </p>
            <p className="font-mono text-2xl font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
              {stats.wins}
            </p>
          </div>
          <div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {lang === 'bn' ? 'ড্র' : 'Draws'}
            </p>
            <p className="font-mono text-2xl font-semibold tabular-nums text-zinc-600 dark:text-zinc-400">
              {stats.draws}
            </p>
          </div>
          <div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {lang === 'bn' ? 'হার' : 'Losses'}
            </p>
            <p className="font-mono text-2xl font-semibold tabular-nums text-rose-500">
              {stats.losses}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => resetMatch(mode)}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-amber-500 px-3.5 py-2 text-xs font-semibold text-zinc-950 transition-colors hover:bg-amber-400"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{lang === 'bn' ? 'নতুন ম্যাচ' : 'New Match'}</span>
        </button>
      </div>

      {/* Mode Switcher */}
      <div className="mb-5 grid grid-cols-4 gap-1 rounded-lg bg-zinc-100 p-1 dark:bg-zinc-900">
        {(
          [
            { id: 'ai-hard', bn: 'কঠিন AI', en: 'Hard AI' },
            { id: 'ai-medium', bn: 'মাঝারি', en: 'Medium' },
            { id: 'ai-easy', bn: 'সহজ', en: 'Easy' },
            { id: 'pvp', bn: '২ প্লেয়ার', en: '2 Player' },
          ] as Array<{ id: OpponentMode; bn: string; en: string }>
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => resetMatch(item.id)}
            className={`cursor-pointer rounded-md px-2 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
              mode === item.id
                ? 'bg-white text-zinc-900 shadow-sm dark:bg-zinc-800 dark:text-zinc-100'
                : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
            }`}
          >
            {item[lang]}
          </button>
        ))}
      </div>

      <p className="mb-4 text-center font-display text-lg font-semibold text-zinc-900 dark:text-zinc-100">
        {statusText}
      </p>

      {/* Board */}
      <div className="grid grid-cols-3 gap-3 rounded-2xl border border-zinc-200 bg-zinc-100 p-3 dark:border-zinc-800 dark:bg-zinc-900">
        {board.map((cell, idx) => {
          const isWinningCell = winInfo?.line.includes(idx) ?? false;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => handleCellClick(idx)}
              disabled={cell !== null || Boolean(winInfo) || isDraw || botThinking}
              aria-label={`Cell ${idx + 1}${cell ? `: ${cell}` : ''}`}
              className={`flex aspect-square cursor-pointer items-center justify-center rounded-xl border transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500 disabled:cursor-default ${
                isWinningCell
                  ? 'border-amber-400 bg-amber-100 dark:border-amber-500 dark:bg-amber-950/50'
                  : 'border-zinc-200 bg-white hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950 dark:hover:bg-zinc-800/70'
              }`}
            >
              {cell === 'X' && (
                <X
                  className="tile-pop h-14 w-14 text-amber-500 sm:h-16 sm:w-16"
                  strokeWidth={2.75}
                />
              )}
              {cell === 'O' && (
                <Circle
                  className="tile-pop h-12 w-12 text-emerald-500 sm:h-14 sm:w-14"
                  strokeWidth={2.75}
                />
              )}
            </button>
          );
        })}
      </div>

      {(winInfo || isDraw) && (
        <div className="mt-5 flex justify-center">
          <button
            type="button"
            onClick={() => resetMatch(mode)}
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-emerald-500 px-6 py-2.5 text-sm font-semibold text-zinc-950 hover:bg-emerald-400"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>{lang === 'bn' ? 'আবার খেলো' : 'Play Again'}</span>
          </button>
        </div>
      )}
    </div>
  );
};
