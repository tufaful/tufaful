import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import type { GameState, Lang } from '../../types/games';
import type { SoundPlayer } from '../../utils/sound';

interface Point {
  x: number;
  y: number;
}

type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';
type SpeedMode = 'slow' | 'normal' | 'fast';

interface SnakeGameProps {
  lang: Lang;
  bestScore: number;
  sound: SoundPlayer;
  onUpdateBest: (score: number) => void;
}

const GRID_SIZE = 18;
const SPEED_MS: Record<SpeedMode, number> = {
  slow: 165,
  normal: 118,
  fast: 82,
};

function randomFreeCell(occupied: Point[]): Point {
  const taken = new Set(occupied.map((p) => `${p.x},${p.y}`));
  const free: Point[] = [];
  for (let y = 0; y < GRID_SIZE; y += 1) {
    for (let x = 0; x < GRID_SIZE; x += 1) {
      if (!taken.has(`${x},${y}`)) free.push({ x, y });
    }
  }
  if (free.length === 0) return { x: 0, y: 0 };
  return free[Math.floor(Math.random() * free.length)];
}

function makeInitialSnake(): Point[] {
  return [
    { x: 9, y: 9 },
    { x: 8, y: 9 },
    { x: 7, y: 9 },
  ];
}

function isOpposite(a: Direction, b: Direction): boolean {
  return (
    (a === 'UP' && b === 'DOWN') ||
    (a === 'DOWN' && b === 'UP') ||
    (a === 'LEFT' && b === 'RIGHT') ||
    (a === 'RIGHT' && b === 'LEFT')
  );
}

export const SnakeGame: React.FC<SnakeGameProps> = ({
  lang,
  bestScore,
  sound,
  onUpdateBest,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const touchStartRef = useRef<Point | null>(null);

  const [gameState, setGameState] = useState<GameState>('TITLE_MENU');
  const [speed, setSpeed] = useState<SpeedMode>('normal');
  const [wrapWalls, setWrapWalls] = useState(true);
  const [score, setScore] = useState(0);
  const [newBest, setNewBest] = useState(false);

  const snakeRef = useRef<Point[]>(makeInitialSnake());
  const dirRef = useRef<Direction>('RIGHT');
  const nextDirRef = useRef<Direction>('RIGHT');
  const foodRef = useRef<Point>(randomFreeCell(makeInitialSnake()));
  const bonusRef = useRef<{ point: Point; expiresAt: number } | null>(null);
  const scoreRef = useRef(0);
  const ateCountRef = useRef(0);
  const wrapRef = useRef(wrapWalls);
  const bestRef = useRef(bestScore);

  useEffect(() => {
    wrapRef.current = wrapWalls;
  }, [wrapWalls]);

  useEffect(() => {
    bestRef.current = bestScore;
  }, [bestScore]);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const isDark = document.documentElement.classList.contains('dark');
    const size = 468;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== size * dpr || canvas.height !== size * dpr) {
      canvas.width = size * dpr;
      canvas.height = size * dpr;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const cell = size / GRID_SIZE;

    // Background
    ctx.fillStyle = isDark ? '#0f172a' : '#f1f5f9';
    ctx.fillRect(0, 0, size, size);

    // Subtle grid lines
    ctx.strokeStyle = isDark ? 'rgba(148,163,184,0.08)' : 'rgba(15,23,42,0.07)';
    ctx.lineWidth = 1;
    for (let i = 1; i < GRID_SIZE; i += 1) {
      const pos = Math.round(i * cell) + 0.5;
      ctx.beginPath();
      ctx.moveTo(pos, 0);
      ctx.lineTo(pos, size);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, pos);
      ctx.lineTo(size, pos);
      ctx.stroke();
    }

    // Regular food berry
    const food = foodRef.current;
    const fx = food.x * cell + cell / 2;
    const fy = food.y * cell + cell / 2;
    ctx.fillStyle = '#f43f5e';
    ctx.beginPath();
    ctx.arc(fx, fy, cell * 0.34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.beginPath();
    ctx.arc(fx - cell * 0.1, fy - cell * 0.1, cell * 0.09, 0, Math.PI * 2);
    ctx.fill();

    // Bonus golden berry with countdown ring
    const bonus = bonusRef.current;
    if (bonus) {
      const remaining = Math.max(0, (bonus.expiresAt - Date.now()) / 6000);
      const bx = bonus.point.x * cell + cell / 2;
      const by = bonus.point.y * cell + cell / 2;

      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(bx, by, cell * 0.44, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * remaining);
      ctx.stroke();

      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.moveTo(bx, by - cell * 0.28);
      ctx.lineTo(bx + cell * 0.28, by);
      ctx.lineTo(bx, by + cell * 0.28);
      ctx.lineTo(bx - cell * 0.28, by);
      ctx.closePath();
      ctx.fill();
    }

    // Snake body
    const snake = snakeRef.current;
    for (let i = snake.length - 1; i >= 0; i -= 1) {
      const seg = snake[i];
      const pad = i === 0 ? 1.5 : 2.5;
      const radius = i === 0 ? 7 : 5;
      const sx = seg.x * cell + pad;
      const sy = seg.y * cell + pad;
      const sw = cell - pad * 2;

      if (i === 0) {
        ctx.fillStyle = isDark ? '#34d399' : '#059669';
      } else {
        const t = i / Math.max(1, snake.length);
        ctx.fillStyle = isDark
          ? `rgba(16, 185, 129, ${(0.95 - t * 0.42).toFixed(2)})`
          : `rgba(5, 150, 105, ${(0.92 - t * 0.45).toFixed(2)})`;
      }

      ctx.beginPath();
      ctx.roundRect(sx, sy, sw, sw, radius);
      ctx.fill();

      // Eyes on head
      if (i === 0) {
        const d = dirRef.current;
        const cx = seg.x * cell + cell / 2;
        const cy = seg.y * cell + cell / 2;
        const eyeOffset = cell * 0.16;
        const forward = cell * 0.15;
        let e1x = cx + forward;
        let e1y = cy - eyeOffset;
        let e2x = cx + forward;
        let e2y = cy + eyeOffset;
        if (d === 'LEFT') {
          e1x = cx - forward;
          e2x = cx - forward;
        } else if (d === 'UP') {
          e1x = cx - eyeOffset;
          e1y = cy - forward;
          e2x = cx + eyeOffset;
          e2y = cy - forward;
        } else if (d === 'DOWN') {
          e1x = cx - eyeOffset;
          e1y = cy + forward;
          e2x = cx + eyeOffset;
          e2y = cy + forward;
        }
        ctx.fillStyle = isDark ? '#022c22' : '#ecfdf5';
        ctx.beginPath();
        ctx.arc(e1x, e1y, 2.3, 0, Math.PI * 2);
        ctx.arc(e2x, e2y, 2.3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }, []);

  const resetBoard = useCallback(() => {
    const start = makeInitialSnake();
    snakeRef.current = start;
    dirRef.current = 'RIGHT';
    nextDirRef.current = 'RIGHT';
    foodRef.current = randomFreeCell(start);
    bonusRef.current = null;
    scoreRef.current = 0;
    ateCountRef.current = 0;
    setScore(0);
    setNewBest(false);
    draw();
  }, [draw]);

  const startGame = useCallback(() => {
    sound.tap();
    resetBoard();
    setGameState('PLAYING');
  }, [resetBoard, sound]);

  const togglePause = useCallback(() => {
    setGameState((prev) => {
      if (prev === 'PLAYING') {
        sound.tap();
        return 'PAUSED';
      }
      if (prev === 'PAUSED') {
        sound.tap();
        return 'PLAYING';
      }
      return prev;
    });
  }, [sound]);

  const queueDirection = useCallback((dir: Direction) => {
    if (!isOpposite(dir, dirRef.current)) {
      nextDirRef.current = dir;
    }
  }, []);

  // Draw initial state & on theme toggle
  useEffect(() => {
    draw();
    const observer = new MutationObserver(() => draw());
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, [draw]);

  // Game tick loop
  useEffect(() => {
    if (gameState !== 'PLAYING') return;

    const timer = window.setInterval(() => {
      const snake = snakeRef.current;
      const dir = nextDirRef.current;
      dirRef.current = dir;

      const head = snake[0];
      let nx = head.x;
      let ny = head.y;
      if (dir === 'UP') ny -= 1;
      if (dir === 'DOWN') ny += 1;
      if (dir === 'LEFT') nx -= 1;
      if (dir === 'RIGHT') nx += 1;

      if (wrapRef.current) {
        nx = (nx + GRID_SIZE) % GRID_SIZE;
        ny = (ny + GRID_SIZE) % GRID_SIZE;
      } else if (nx < 0 || ny < 0 || nx >= GRID_SIZE || ny >= GRID_SIZE) {
        sound.gameOver();
        setGameState('GAME_OVER');
        draw();
        return;
      }

      const willEatFood = nx === foodRef.current.x && ny === foodRef.current.y;
      const bodyToCheck = willEatFood ? snake : snake.slice(0, -1);
      if (bodyToCheck.some((seg) => seg.x === nx && seg.y === ny)) {
        sound.gameOver();
        setGameState('GAME_OVER');
        draw();
        return;
      }

      const nextSnake = [{ x: nx, y: ny }, ...snake];
      if (!willEatFood) {
        nextSnake.pop();
      } else {
        ateCountRef.current += 1;
        scoreRef.current += 10;
        sound.eat();
        foodRef.current = randomFreeCell(nextSnake);
        if (ateCountRef.current % 5 === 0 && !bonusRef.current) {
          const occupied = [...nextSnake, foodRef.current];
          bonusRef.current = {
            point: randomFreeCell(occupied),
            expiresAt: Date.now() + 6000,
          };
        }
      }

      if (bonusRef.current) {
        if (Date.now() >= bonusRef.current.expiresAt) {
          bonusRef.current = null;
        } else if (nx === bonusRef.current.point.x && ny === bonusRef.current.point.y) {
          scoreRef.current += 30;
          bonusRef.current = null;
          sound.bonus();
        }
      }

      snakeRef.current = nextSnake;
      setScore(scoreRef.current);
      if (scoreRef.current > bestRef.current) {
        bestRef.current = scoreRef.current;
        setNewBest(true);
        onUpdateBest(scoreRef.current);
      }

      draw();
    }, SPEED_MS[speed]);

    return () => window.clearInterval(timer);
  }, [gameState, speed, draw, sound, onUpdateBest]);

  // Keyboard controls
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) {
        event.preventDefault();
      }
      if (key === ' ' || key === 'p') {
        if (gameState === 'PLAYING' || gameState === 'PAUSED') togglePause();
        else if (gameState === 'TITLE_MENU' || gameState === 'GAME_OVER') startGame();
        return;
      }
      if (gameState !== 'PLAYING') return;
      if (key === 'arrowup' || key === 'w') queueDirection('UP');
      else if (key === 'arrowdown' || key === 's') queueDirection('DOWN');
      else if (key === 'arrowleft' || key === 'a') queueDirection('LEFT');
      else if (key === 'arrowright' || key === 'd') queueDirection('RIGHT');
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [gameState, queueDirection, startGame, togglePause]);

  const handleTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    if (touch) touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const start = touchStartRef.current;
    const touch = e.changedTouches[0];
    touchStartRef.current = null;
    if (!start || !touch || gameState !== 'PLAYING') return;
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.abs(dx) < 20 && Math.abs(dy) < 20) return;
    if (Math.abs(dx) > Math.abs(dy)) queueDirection(dx > 0 ? 'RIGHT' : 'LEFT');
    else queueDirection(dy > 0 ? 'DOWN' : 'UP');
  };

  const stateLabel =
    gameState === 'PLAYING'
      ? lang === 'bn'
        ? 'চলছে'
        : 'Playing'
      : gameState === 'PAUSED'
        ? lang === 'bn'
          ? 'পজ করা'
          : 'Paused'
        : gameState === 'GAME_OVER'
          ? lang === 'bn'
            ? 'গেম ওভার'
            : 'Game Over'
          : lang === 'bn'
            ? 'প্রস্তুত'
            : 'Ready';

  return (
    <div className="mx-auto max-w-3xl">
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
            <p className="font-mono text-2xl font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
              {bestScore}
            </p>
          </div>
          <div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {lang === 'bn' ? 'অবস্থা' : 'Status'}
            </p>
            <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200">{stateLabel}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 rounded-lg bg-zinc-100 p-1 dark:bg-zinc-900">
            {(['slow', 'normal', 'fast'] as SpeedMode[]).map((mode) => {
              const label =
                mode === 'slow'
                  ? lang === 'bn'
                    ? 'ধীর'
                    : 'Slow'
                  : mode === 'normal'
                    ? lang === 'bn'
                      ? 'সাধারণ'
                      : 'Normal'
                    : lang === 'bn'
                      ? 'দ্রুত'
                      : 'Fast';
              return (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setSpeed(mode)}
                  className={`cursor-pointer rounded-md px-3 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                    speed === mode
                      ? 'bg-white text-zinc-900 shadow-sm dark:bg-zinc-800 dark:text-zinc-100'
                      : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setWrapWalls((w) => !w)}
            className="cursor-pointer rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 whitespace-nowrap transition-colors hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-900"
          >
            {wrapWalls
              ? lang === 'bn'
                ? 'দেয়াল: পারাপার'
                : 'Walls: Wrap'
              : lang === 'bn'
                ? 'দেয়াল: কঠিন'
                : 'Walls: Solid'}
          </button>

          {(gameState === 'PLAYING' || gameState === 'PAUSED') && (
            <button
              type="button"
              onClick={togglePause}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 whitespace-nowrap transition-colors hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-900"
            >
              {gameState === 'PAUSED' ? (
                <>
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{lang === 'bn' ? 'চালু' : 'Resume'}</span>
                </>
              ) : (
                <>
                  <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{lang === 'bn' ? 'পজ' : 'Pause'}</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Arena */}
      <div className="flex flex-col items-center">
        <div
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="relative w-full max-w-[468px] overflow-hidden rounded-2xl border border-zinc-200 bg-slate-100 touch-none dark:border-zinc-800 dark:bg-slate-900"
        >
          <canvas
            ref={canvasRef}
            className="block aspect-square w-full"
            aria-label={lang === 'bn' ? 'স্নেক গেম বোর্ড' : 'Snake game board'}
          />

          {gameState !== 'PLAYING' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-zinc-950/75 px-6 text-center backdrop-blur-[2px]">
              {gameState === 'TITLE_MENU' && (
                <>
                  <h2 className="font-display text-3xl font-bold text-white">
                    {lang === 'bn' ? 'স্নেক ক্লাসিক' : 'Snake'}
                  </h2>
                  <p className="mt-2 max-w-xs text-sm text-zinc-300">
                    {lang === 'bn'
                      ? 'লাল বেরিতে +১০ এবং গোল্ডেন বেরিতে +৩০ পয়েন্ট। অ্যারো বা WASD চাপুন।'
                      : 'Coral berry +10 pts, golden diamond +30 pts. Use Arrows or WASD.'}
                  </p>
                  <button
                    type="button"
                    onClick={startGame}
                    className="mt-6 inline-flex cursor-pointer items-center gap-2 rounded-lg bg-emerald-500 px-6 py-2.5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-emerald-400"
                  >
                    <Play className="h-4 w-4" aria-hidden="true" />
                    <span>{lang === 'bn' ? 'খেলা শুরু করো' : 'Start Game'}</span>
                  </button>
                </>
              )}

              {gameState === 'PAUSED' && (
                <>
                  <h2 className="font-display text-2xl font-bold text-white">
                    {lang === 'bn' ? 'গেম পজ করা আছে' : 'Game Paused'}
                  </h2>
                  <button
                    type="button"
                    onClick={togglePause}
                    className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-lg bg-emerald-500 px-6 py-2.5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-emerald-400"
                  >
                    <Play className="h-4 w-4" aria-hidden="true" />
                    <span>{lang === 'bn' ? 'আবার চালু করো' : 'Resume'}</span>
                  </button>
                </>
              )}

              {gameState === 'GAME_OVER' && (
                <>
                  <h2 className="font-display text-3xl font-bold text-white">
                    {lang === 'bn' ? 'গেম ওভার' : 'Game Over'}
                  </h2>
                  <p className="mt-2 font-mono text-lg tabular-nums text-emerald-400">
                    {lang === 'bn' ? `স্কোর: ${score}` : `Score: ${score}`}
                    {newBest ? (lang === 'bn' ? ' · নতুন রেকর্ড!' : ' · New Best!') : ''}
                  </p>
                  <button
                    type="button"
                    onClick={startGame}
                    className="mt-6 inline-flex cursor-pointer items-center gap-2 rounded-lg bg-emerald-500 px-6 py-2.5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-emerald-400"
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    <span>{lang === 'bn' ? 'আবার খেলো' : 'Play Again'}</span>
                  </button>
                </>
              )}
            </div>
          )}
        </div>

        {/* Mobile / Click D-Pad */}
        <div className="mt-5 grid grid-cols-3 gap-2 md:hidden" aria-label="Direction pad">
          <div />
          <button
            type="button"
            onClick={() => queueDirection('UP')}
            aria-label="Up"
            className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-800 active:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
          >
            <ArrowUp className="h-5 w-5" />
          </button>
          <div />
          <button
            type="button"
            onClick={() => queueDirection('LEFT')}
            aria-label="Left"
            className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-800 active:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => queueDirection('DOWN')}
            aria-label="Down"
            className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-800 active:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
          >
            <ArrowDown className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => queueDirection('RIGHT')}
            aria-label="Right"
            className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-800 active:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
          >
            <ArrowRight className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-4 text-xs text-zinc-500 dark:text-zinc-400">
          {lang === 'bn'
            ? 'কন্ট্রোল: অ্যারো কী / WASD · স্পেস বাটন দিয়ে পজ · মোবাইলে সোয়াইপ বা D-প্যাড'
            : 'Controls: Arrow Keys / WASD · Space to pause · Swipe or D-Pad on mobile'}
        </p>
      </div>
    </div>
  );
};
