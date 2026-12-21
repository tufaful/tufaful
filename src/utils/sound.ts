let sharedContext: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedContext) {
    sharedContext = new AudioCtx();
  }
  if (sharedContext.state === 'suspended') {
    sharedContext.resume().catch(() => {
      // Ignore autoplay blocks until next user gesture
    });
  }
  return sharedContext;
}

function playTone(
  frequency: number,
  durationMs: number,
  type: OscillatorType = 'sine',
  gainPeak = 0.08,
  delayMs = 0,
  endFrequency?: number
): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const start = ctx.currentTime + delayMs / 1000;
  const duration = durationMs / 1000;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(frequency, start);
  if (endFrequency !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFrequency), start + duration);
  }

  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(gainPeak, start + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + duration + 0.02);
}

export function createSoundPlayer(enabled: boolean) {
  const guard = (fn: () => void) => {
    if (!enabled) return;
    try {
      fn();
    } catch {
      // Silently ignore audio device errors
    }
  };

  return {
    tap: () => guard(() => playTone(520, 55, 'triangle', 0.05, 0, 420)),
    move: () => guard(() => playTone(320, 45, 'sine', 0.035, 0, 380)),
    eat: () =>
      guard(() => {
        playTone(540, 75, 'triangle', 0.075, 0, 760);
        playTone(810, 85, 'sine', 0.06, 45, 920);
      }),
    bonus: () =>
      guard(() => {
        playTone(587, 90, 'triangle', 0.08, 0);
        playTone(784, 90, 'triangle', 0.08, 65);
        playTone(1046, 160, 'sine', 0.09, 130);
      }),
    merge: (level = 1) =>
      guard(() => {
        const base = Math.min(880, 260 + level * 42);
        playTone(base, 85, 'triangle', 0.065, 0, base * 1.18);
      }),
    flip: () => guard(() => playTone(440, 60, 'sine', 0.045, 0, 560)),
    match: () =>
      guard(() => {
        playTone(523, 95, 'sine', 0.07, 0);
        playTone(659, 120, 'sine', 0.075, 70);
      }),
    miss: () => guard(() => playTone(220, 120, 'sawtooth', 0.04, 0, 150)),
    win: () =>
      guard(() => {
        playTone(523, 110, 'triangle', 0.08, 0);
        playTone(659, 110, 'triangle', 0.08, 90);
        playTone(784, 120, 'triangle', 0.08, 180);
        playTone(1046, 260, 'sine', 0.095, 270);
      }),
    gameOver: () =>
      guard(() => {
        playTone(360, 140, 'triangle', 0.07, 0, 280);
        playTone(260, 240, 'triangle', 0.065, 110, 140);
      }),
    go: () => guard(() => playTone(740, 110, 'triangle', 0.085, 0, 880)),
  };
}

export type SoundPlayer = ReturnType<typeof createSoundPlayer>;
