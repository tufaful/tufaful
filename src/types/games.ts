export type GameId = 'snake' | '2048' | 'memory' | 'tictactoe' | 'reflex';

export type GameState = 'TITLE_MENU' | 'PLAYING' | 'PAUSED' | 'ROUND_SUMMARY' | 'GAME_OVER';

export type ThemeMode = 'dark' | 'light';

export type Lang = 'bn' | 'en';

export interface TicTacToeStats {
  wins: number;
  draws: number;
  losses: number;
}

export interface HighScores {
  snakeBest: number;
  game2048Best: number;
  memoryBest4x4: number | null;
  memoryBest6x4: number | null;
  tttStats: TicTacToeStats;
  reflexBestMs: number | null;
  whackBest: number;
}

export interface GameCatalogItem {
  id: GameId;
  title: Record<Lang, string>;
  category: Record<Lang, string>;
  description: Record<Lang, string>;
  controlsHint: Record<Lang, string>;
  coverImage: string;
  accentHex: string;
}
