import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Crosshair, Play, RotateCcw, Zap } from 'lucide-react';
import type { Lang } from '../../types/games';
import type { SoundPlayer } from '../../utils/sound';

type ReflexMode = 'reaction' | 'blitz';
type ReactionPhase = 'idle' | 'waiting' | 'go' | 'early' | 'result' | 'summary';

interface ReflexGameProps {
  lang: Lang;
  bestMs: number | null;
  whackBest: number;
  sound: SoundPlayer;
  onUpdateBestMs: (ms: number) => void;
  onUpdateWhackBest: (score: number) => void;
}

const TOTAL_ROUNDS = 5;
const BLITZ_DURATION = 30;

export const ReflexGame: React.FC<ReflexGameProps> = ({
  lang,
  bestMs,
  whackBest,
  sound,
  onUpdateBestMs,
  onUpdateWhackBest,
}) => {
  const [mode, setMode] = useState<ReflexMode>('reaction');

  // Reaction state
  const [phase, setPhase] = useState<ReactionPhase>('idle');
  const [rounds, setRounds] = useState<number[]>([]);
  const [lastMs, setLastMs] = useState<number | null>(null);
  const goTimeRef = useRef<number>(0);
  const waitTimerRef = useRef<number | null>(null);

  // Target Blitz state
  const [blitzRunning, setBlitzRunning] = useState(false);
  const [blitzDone, setBlitzDone] = useState(false);
  const [timeLeft, setTimeLeft] = useState(BLITZ_DURATION);
  const [blitzScore, setBlitzScore] = useState(0);
  const [blitzCombo, setBlitzCombo] = useState(0);
  const [activeTarget, setActiveTarget] = useState<{ idx: number; gold: boolean } | null>(null);
  const targetTimerRef = useRef<number | null>(null);

  const clearTimers = () => {
    if (waitTimerRef.current !== null) {
      window.clearTimeout(waitTimerRef.current);
      waitTimerRef.current = null;
    }
    if (targetTimerRef.current !== null) {
      window.clearTimeout(targetTimerRef.current);
      targetTimerRef.current = null;
    }
  };

  useEffect(() => clearTimers, []);

  // Reaction helpers
  const scheduleGo = useCallback(() => {
    clearTimers();
    setPhase('waiting');
    const delay = 1400 + Math.random() * 2400;
    waitTimerRef.current = window.setTimeout(() => {
      goTimeRef.current = performance.now();
      setPhase('go');
      sound.go();
      waitTimerRef.current = null;
    }, delay);
  }, [sound]);

  const handleArenaPress = useCallback(() => {
    if (phase === 'idle' || phase === 'summary') {
      sound.tap();
      setRounds([]);
      setLastMs(null);
      scheduleGo();
      return;
    }
    if (phase === 'early' || phase === 'result') {
      sound.tap();
      scheduleGo();
      return;
    }
    if (phase === 'waiting') {
      clearTimers();
      sound.miss();
      setPhase('early');
      return;
    }
    if (phase === 'go') {
      const elapsed = Math.max(1, Math.round(performance.now() - goTimeRef.current));
      setLastMs(elapsed);
      const nextRounds = [...rounds, elapsed];
      setRounds(nextRounds);
      sound.eat();

      if (nextRounds.length >= TOTAL_ROUNDS) {
        const avg = Math.round(nextRounds.reduce((a, b) => a + b, 0) / nextRounds.length);
        onUpdateBestMs(avg);
        sound.win();
        setPhase('summary');
      } else {
        setPhase('result');
      }
    }
  }, [phase, rounds, scheduleGo, sound, onUpdateBestMs]);

  // Keyboard support for Reaction Test
  useEffect(() => {
    if (mode !== 'reaction') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === ' ') {
        e.preventDefault();
        handleArenaPress();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mode, handleArenaPress]);

  // Target Blitz helpers
  const spawnNextTarget = useCallback((prevIdx = -1) => {
    let idx = Math.floor(Math.random() * 9);
    if (idx === prevIdx) idx = (idx + 1 + Math.floor(Math.random() * 8)) % 9;
    const gold = Math.random() < 0.22;
    setActiveTarget({ idx, gold });

    const stayMs = gold ? 780 : 980;
    targetTimerRef.current = window.setTimeout(() => {
      setBlitzCombo(0);
      spawnNextTarget(idx);
    }, stayMs);
  }, []);

  const startBlitz = useCallback(() => {
    clearTimers();
    sound.tap();
    setBlitzScore(0);
    setBlitzCombo(0);
    setTimeLeft(BLITZ_DURATION);
    setBlitzDone(false);
    setBlitzRunning(true);
    spawnNextTarget();
  }, [sound, spawnNextTarget]);

  useEffect(() => {
    if (!blitzRunning) return;
    const id = window.setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearTimers();
          setBlitzRunning(false);
          setBlitzDone(true);
          setActiveTarget(null);
          sound.win();
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [blitzRunning, sound]);

  useEffect(() => {
    if (blitzDone && blitzScore > whackBest) {
      onUpdateWhackBest(blitzScore);
    }
  }, [blitzDone, blitzScore, whackBest, onUpdateWhackBest]);

  const handleBlitzCell = (idx: number) => {
    if (!blitzRunning) return;
    if (activeTarget && activeTarget.idx === idx) {
      clearTimers();
      const nextCombo = blitzCombo + 1;
      const basePts = activeTarget.gold ? 3 : 1;
      const gained = basePts + (nextCombo >= 5 ? 1 : 0);
      setBlitzScore((s) => s + gained);
      setBlitzCombo(nextCombo);
      if (activeTarget.gold) sound.bonus();
      else sound.eat();
      spawnNextTarget(idx);
    } else {
      setBlitzCombo(0);
      setBlitzScore((s) => Math.max(0, s - 1));
      sound.miss();
    }
  };

  const switchMode = (nextMode: ReflexMode) => {
    clearTimers();
    sound.tap();
    setMode(nextMode);
    setPhase('idle');
    setRounds([]);
    setLastMs(null);
    setBlitzRunning(false);
    setBlitzDone(false);
    setActiveTarget(null);
  };

  const avgMs =
    rounds.length > 0 ? Math.round(rounds.reduce((a, b) => a + b, 0) / rounds.length) : null;

  const arenaStyles =
    phase === 'go'
      ? 'bg-emerald-500 text-zinc-950 border-emerald-400'
      : phase === 'waiting'
        ? 'bg-rose-600 text-white border-rose-500'
        : phase === 'early'
          ? 'bg-amber-500 text-zinc-950 border-amber-400'
          : 'bg-zinc-900 text-zinc-100 border-zinc-800 hover:bg-zinc-800/90';

  return (
    <div className="mx-auto max-w-xl">
      {/* Mode Switch */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4 border-b border-zinc-200 pb-4 dark:border-zinc-800">
        <div className="flex items-center gap-1 rounded-lg bg-zinc-100 p-1 dark:bg-zinc-900">
          <button
            type="button"
            onClick={() => switchMode('reaction')}
            className={`cursor-pointer rounded-md px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
              mode === 'reaction'
                ? 'bg-white text-zinc-900 shadow-sm dark:bg-zinc-800 dark:text-zinc-100'
                : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
            }`}
          >
            {lang === 'bn' ? 'রিঅ্যাকশন স্পিড' : 'Reaction Speed'}
          </button>
          <button
            type="button"
            onClick={() => switchMode('blitz')}
            className={`cursor-pointer rounded-md px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
              mode === 'blitz'
                ? 'bg-white text-zinc-900 shadow-sm dark:bg-zinc-800 dark:text-zinc-100'
                : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
            }`}
          >
            {lang === 'bn' ? 'টার্গেট ব্লিটজ (৩০সে)' : 'Target Blitz (30s)'}
          </button>
        </div>

        <div className="text-right">
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            {mode === 'reaction'
              ? lang === 'bn'
                ? 'সেরা গড়'
                : 'Best Avg'
              : lang === 'bn'
                ? 'সেরা স্কোর'
                : 'Best Score'}
          </p>
          <p className="font-mono text-xl font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
            {mode === 'reaction' ? (bestMs !== null ? `${bestMs}ms` : '—') : whackBest}
          </p>
        </div>
      </div>

      {mode === 'reaction' ? (
        <div>
          <button
            type="button"
            onClick={handleArenaPress}
            className={`flex min-h-[290px] w-full cursor-pointer flex-col items-center justify-center rounded-2xl border px-6 py-10 text-center transition-colors duration-100 select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 ${arenaStyles}`}
          >
            {phase === 'idle' && (
              <>
                <Zap className="mb-3 h-10 w-10 text-emerald-400" aria-hidden="true" />
                <h2 className="font-display text-2xl font-bold">
                  {lang === 'bn' ? 'শুরু করতে ক্লিক করো' : 'Click to Start'}
                </h2>
                <p className="mt-2 max-w-sm text-sm text-zinc-400">
                  {lang === 'bn'
                    ? 'স্ক্রিন সবুজ হওয়ার সাথে সাথে ক্লিক বা স্পেস চাপো। ৫ রাউন্ডের গড় হিসাব হবে।'
                    : 'Click or press Space the instant the pad turns green. Best of 5 rounds.'}
                </p>
              </>
            )}

            {phase === 'waiting' && (
              <>
                <h2 className="font-display text-3xl font-bold">
                  {lang === 'bn' ? 'সবুজের জন্য অপেক্ষা করো...' : 'Wait for Green...'}
                </h2>
                <p className="mt-2 text-sm text-rose-100">
                  {lang === 'bn' ? `রাউন্ড ${rounds.length + 1} / ${TOTAL_ROUNDS}` : `Round ${rounds.length + 1} / ${TOTAL_ROUNDS}`}
                </p>
              </>
            )}

            {phase === 'go' && (
              <h2 className="font-display text-4xl font-bold">
                {lang === 'bn' ? 'এখনই ক্লিক করো!' : 'CLICK NOW!'}
              </h2>
            )}

            {phase === 'early' && (
              <>
                <h2 className="font-display text-2xl font-bold">
                  {lang === 'bn' ? 'খুব তাড়াতাড়ি হয়ে গেছে!' : 'Too Soon!'}
                </h2>
                <p className="mt-2 text-sm">
                  {lang === 'bn' ? 'আবার চেষ্টা করতে ক্লিক করো' : 'Click to try this round again'}
                </p>
              </>
            )}

            {phase === 'result' && (
              <>
                <p className="font-mono text-5xl font-bold tabular-nums">{lastMs}ms</p>
                <p className="mt-3 text-sm text-zinc-300">
                  {lang === 'bn'
                    ? `পরের রাউন্ডের জন্য ক্লিক করো (${rounds.length}/${TOTAL_ROUNDS})`
                    : `Click for next round (${rounds.length}/${TOTAL_ROUNDS})`}
                </p>
              </>
            )}

            {phase === 'summary' && (
              <>
                <p className="text-xs text-zinc-400">
                  {lang === 'bn' ? '৫ রাউন্ডের গড় সময়' : '5-Round Average'}
                </p>
                <p className="mt-1 font-mono text-5xl font-bold tabular-nums text-emerald-400">
                  {avgMs}ms
                </p>
                <p className="mt-4 text-sm text-zinc-300">
                  {lang === 'bn' ? 'আবার খেলতে ক্লিক করো' : 'Click anywhere to play again'}
                </p>
              </>
            )}
          </button>

          {rounds.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center justify-center gap-4 text-xs text-zinc-600 dark:text-zinc-400">
              {rounds.map((ms, i) => (
                <span key={i} className="font-mono tabular-nums">
                  #{i + 1}: {ms}ms
                </span>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div>
          <div className="mb-4 flex items-center justify-between text-sm">
            <div className="flex items-center gap-5">
              <span className="font-mono text-xl font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
                {lang === 'bn' ? `স্কোর: ${blitzScore}` : `Score: ${blitzScore}`}
              </span>
              <span className="font-mono text-base tabular-nums text-amber-600 dark:text-amber-400">
                {lang === 'bn' ? `সময়: ${timeLeft}সে` : `Time: ${timeLeft}s`}
              </span>
              {blitzCombo >= 3 && (
                <span className="font-mono text-sm tabular-nums text-emerald-600 dark:text-emerald-400">
                  {blitzCombo}x
                </span>
              )}
            </div>

            {!blitzRunning && (
              <button
                type="button"
                onClick={startBlitz}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-rose-500 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-400"
              >
                {blitzDone ? (
                  <>
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{lang === 'bn' ? 'আবার খেলো' : 'Play Again'}</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{lang === 'bn' ? 'শুরু করো' : 'Start Blitz'}</span>
                  </>
                )}
              </button>
            )}
          </div>

          <div className="grid grid-cols-3 gap-3 rounded-2xl border border-zinc-200 bg-zinc-100 p-3 dark:border-zinc-800 dark:bg-zinc-900">
            {Array.from({ length: 9 }).map((_, idx) => {
              const isTarget = blitzRunning && activeTarget?.idx === idx;
              const isGold = Boolean(isTarget && activeTarget?.gold);
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleBlitzCell(idx)}
                  disabled={!blitzRunning}
                  aria-label={`Target pad ${idx + 1}`}
                  className={`flex aspect-square cursor-pointer items-center justify-center rounded-xl border transition-all duration-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-500 disabled:cursor-default ${
                    isGold
                      ? 'border-amber-400 bg-amber-400 text-zinc-950 tile-pop'
                      : isTarget
                        ? 'border-emerald-400 bg-emerald-500 text-zinc-950 tile-pop'
                        : 'border-zinc-200 bg-white hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950 dark:hover:bg-zinc-800/60'
                  }`}
                >
                  {isTarget && <Crosshair className="h-10 w-10" strokeWidth={2.5} />}
                </button>
              );
            })}
          </div>

          <p className="mt-4 text-center text-xs text-zinc-500 dark:text-zinc-400">
            {blitzDone
              ? lang === 'bn'
                ? `শেষ! তোমার স্কোর: ${blitzScore} (সবুজ +১, গোল্ডেন +৩, ভুল ক্লিক -১)`
                : `Finished! Final score: ${blitzScore} (Green +1, Gold +3, Miss -1)`
              : lang === 'bn'
                ? 'সবুজ টার্গেটে +১, গোল্ডেন টার্গেটে +৩ পয়েন্ট · ভুল ক্লিকে -১ পয়েন্ট'
                : 'Green target +1, gold target +3 · Misclick -1 point'}
          </p>
        </div>
      )}
    </div>
  );
};
