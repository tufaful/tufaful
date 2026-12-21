import snakeCover from '../assets/images/game_cover_snake.jpg';
import game2048Cover from '../assets/images/game_cover_2048.jpg';
import memoryCover from '../assets/images/game_cover_memory.jpg';
import tictactoeCover from '../assets/images/game_cover_tictactoe.jpg';
import reflexCover from '../assets/images/game_cover_reflex.jpg';
import type { GameCatalogItem, HighScores, Lang } from '../types/games';

export const GAME_CATALOG: GameCatalogItem[] = [
  {
    id: 'snake',
    title: { bn: 'স্নেক ক্লাসিক', en: 'Snake' },
    category: { bn: 'আর্কেড', en: 'Arcade' },
    description: {
      bn: 'খাবার ও গোল্ডেন বেরি খেয়ে সাপটিকে বড় করো। নিজের গায়ে বা দেয়ালে ধাক্কা লাগা থেকে বাঁচো!',
      en: 'Guide the serpent, eat berries and golden bonuses, and keep growing without crashing.',
    },
    controlsHint: {
      bn: 'অ্যারো / WASD · স্পেস পজ · সোয়াইপ',
      en: 'Arrows / WASD · Space Pause · Swipe',
    },
    coverImage: snakeCover,
    accentHex: '#10b981',
  },
  {
    id: '2048',
    title: { bn: '২০৪৮ পাজল', en: '2048' },
    category: { bn: 'পাজল', en: 'Puzzle' },
    description: {
      bn: 'একই সংখ্যার টাইলস মিলিয়ে ২০৪৮ তৈরি করো। ভুল হলে ১ ধাপ আনডু করার সুযোগ রয়েছে।',
      en: 'Slide and merge matching tiles to reach 2048. Includes one-step undo support.',
    },
    controlsHint: {
      bn: 'অ্যারো / WASD · সোয়াইপ',
      en: 'Arrows / WASD · Swipe',
    },
    coverImage: game2048Cover,
    accentHex: '#f59e0b',
  },
  {
    id: 'memory',
    title: { bn: 'মেমোরি ম্যাচ', en: 'Memory Match' },
    category: { bn: 'ব্রেইন গেম', en: 'Memory' },
    description: {
      bn: 'সবচেয়ে কম চালে লুকানো জোড়া আইকন খুঁজে বের করো। ৪×৪ ও ৬×৪ বোর্ডে চ্যালেঞ্জ নাও।',
      en: 'Flip cards and match every hidden pair in the fewest moves across 4×4 or 6×4 boards.',
    },
    controlsHint: {
      bn: 'ক্লিক বা ট্যাপ করে কার্ড উল্টাও',
      en: 'Click or tap cards to flip',
    },
    coverImage: memoryCover,
    accentHex: '#0ea5e9',
  },
  {
    id: 'tictactoe',
    title: { bn: 'টিক-টাক-টো', en: 'Tic-Tac-Toe' },
    category: { bn: 'বোর্ড গেম', en: 'Board' },
    description: {
      bn: 'অপরাজেয় AI বটের সাথে লড়ো অথবা একই ডিভাইসে বন্ধুর সাথে ২-প্লেয়ার ম্যাচ খেলো।',
      en: 'Challenge an unbeatable Minimax bot or play pass-and-play with a friend.',
    },
    controlsHint: {
      bn: 'যেকোনো খালি ঘরে ক্লিক করো',
      en: 'Click any open square',
    },
    coverImage: tictactoeCover,
    accentHex: '#eab308',
  },
  {
    id: 'reflex',
    title: { bn: 'রিফ্লেক্স টেস্ট', en: 'Reflex Arena' },
    category: { bn: 'স্পিড', en: 'Speed' },
    description: {
      bn: 'মিলিসেকেন্ডে তোমার রিঅ্যাকশন টাইম মাপো অথবা ৩০ সেকেন্ডের টার্গেট ব্লিটজে স্কোর গড়ো।',
      en: 'Measure your reaction speed in milliseconds or race a 30-second target blitz.',
    },
    controlsHint: {
      bn: 'ক্লিক / ট্যাপ · স্পেস',
      en: 'Click / Tap · Space',
    },
    coverImage: reflexCover,
    accentHex: '#f43f5e',
  },
];

export function formatBestScoreLabel(id: GameCatalogItem['id'], scores: HighScores, lang: Lang): string {
  switch (id) {
    case 'snake':
      return lang === 'bn' ? `সেরা: ${scores.snakeBest}` : `Best: ${scores.snakeBest}`;
    case '2048':
      return lang === 'bn' ? `সেরা: ${scores.game2048Best}` : `Best: ${scores.game2048Best}`;
    case 'memory': {
      const best = scores.memoryBest4x4;
      if (best === null) return lang === 'bn' ? 'রেকর্ড নেই' : 'No record yet';
      return lang === 'bn' ? `সেরা: ${best} চাল` : `Best: ${best} moves`;
    }
    case 'tictactoe': {
      const { wins, draws, losses } = scores.tttStats;
      return lang === 'bn'
        ? `জয় ${wins} · ড্র ${draws} · হার ${losses}`
        : `W ${wins} · D ${draws} · L ${losses}`;
    }
    case 'reflex':
      if (scores.reflexBestMs !== null) {
        return lang === 'bn'
          ? `সেরা: ${scores.reflexBestMs}ms`
          : `Best: ${scores.reflexBestMs}ms`;
      }
      return lang === 'bn' ? `ব্লিটজ: ${scores.whackBest}` : `Blitz: ${scores.whackBest}`;
  }
}
