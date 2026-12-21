import type { HighScores, Lang, ThemeMode } from '../types/games';

const SCORES_KEY = 'playroom_high_scores_v1';
const THEME_KEY = 'playroom_theme_v1';
const SOUND_KEY = 'playroom_sound_v1';
const LANG_KEY = 'playroom_lang_v1';

export const DEFAULT_HIGH_SCORES: HighScores = {
  snakeBest: 0,
  game2048Best: 0,
  memoryBest4x4: null,
  memoryBest6x4: null,
  tttStats: { wins: 0, draws: 0, losses: 0 },
  reflexBestMs: null,
  whackBest: 0,
};

export function loadHighScores(): HighScores {
  try {
    const raw = localStorage.getItem(SCORES_KEY);
    if (!raw) return DEFAULT_HIGH_SCORES;
    const parsed = JSON.parse(raw) as Partial<HighScores>;
    return {
      snakeBest: typeof parsed.snakeBest === 'number' ? parsed.snakeBest : 0,
      game2048Best: typeof parsed.game2048Best === 'number' ? parsed.game2048Best : 0,
      memoryBest4x4: typeof parsed.memoryBest4x4 === 'number' ? parsed.memoryBest4x4 : null,
      memoryBest6x4: typeof parsed.memoryBest6x4 === 'number' ? parsed.memoryBest6x4 : null,
      tttStats: {
        wins: typeof parsed.tttStats?.wins === 'number' ? parsed.tttStats.wins : 0,
        draws: typeof parsed.tttStats?.draws === 'number' ? parsed.tttStats.draws : 0,
        losses: typeof parsed.tttStats?.losses === 'number' ? parsed.tttStats.losses : 0,
      },
      reflexBestMs: typeof parsed.reflexBestMs === 'number' ? parsed.reflexBestMs : null,
      whackBest: typeof parsed.whackBest === 'number' ? parsed.whackBest : 0,
    };
  } catch {
    return DEFAULT_HIGH_SCORES;
  }
}

export function saveHighScores(scores: HighScores): void {
  try {
    localStorage.setItem(SCORES_KEY, JSON.stringify(scores));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // Ignore storage errors
  }
  return 'dark';
}

export function saveTheme(theme: ThemeMode): void {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Ignore storage errors
  }
}

export function loadSoundEnabled(): boolean {
  try {
    const saved = localStorage.getItem(SOUND_KEY);
    if (saved === '0') return false;
  } catch {
    // Ignore storage errors
  }
  return true;
}

export function saveSoundEnabled(enabled: boolean): void {
  try {
    localStorage.setItem(SOUND_KEY, enabled ? '1' : '0');
  } catch {
    // Ignore storage errors
  }
}

export function loadLang(): Lang {
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved === 'en' || saved === 'bn') return saved;
  } catch {
    // Ignore storage errors
  }
  return 'en';
}

export function saveLang(lang: Lang): void {
  try {
    localStorage.setItem(LANG_KEY, lang);
  } catch {
    // Ignore storage errors
  }
}
