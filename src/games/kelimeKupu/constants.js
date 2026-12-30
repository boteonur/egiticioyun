export const COLS = 10;
export const ROWS = 17;
export const MIN_WORD_LENGTH = 3;

export const TURKISH_ALPHABET = [
  'A', 'B', 'C', 'Ç', 'D', 'E', 'F', 'G', 'Ğ', 'H',
  'I', 'İ', 'J', 'K', 'L', 'M', 'N', 'O', 'Ö', 'P',
  'R', 'S', 'Ş', 'T', 'U', 'Ü', 'V', 'Y', 'Z',
];

export const VOWELS = new Set(['A', 'E', 'I', 'İ', 'O', 'Ö', 'U', 'Ü']);

// Joker Küpü ayarları (yaklaşık her 15-25 blokta bir)
export const JOKER_COLOR = '#f59e0b';
export const JOKER_MIN_INTERVAL = 15;
export const JOKER_MAX_INTERVAL = 25;

export function rollNextJokerCountdown(rng = Math.random) {
  const span = JOKER_MAX_INTERVAL - JOKER_MIN_INTERVAL + 1;
  return JOKER_MIN_INTERVAL + Math.floor(rng() * span);
}

// Türkçede sesli ve sessiz harflerin corpus kullanım sıklığı ağırlıkları (29 harf)
export const TURKISH_LETTER_WEIGHTS = [
  // Sesli harfler (~%43.39)
  { letter: 'A', weight: 11.92 },
  { letter: 'E', weight: 8.91 },
  { letter: 'İ', weight: 8.60 },
  { letter: 'I', weight: 5.11 },
  { letter: 'U', weight: 3.24 },
  { letter: 'O', weight: 2.98 },
  { letter: 'Ü', weight: 1.85 },
  { letter: 'Ö', weight: 0.78 },
  // Sessiz harfler (~%56.61)
  { letter: 'N', weight: 7.49 },
  { letter: 'R', weight: 6.72 },
  { letter: 'L', weight: 5.92 },
  { letter: 'D', weight: 4.71 },
  { letter: 'K', weight: 4.68 },
  { letter: 'M', weight: 3.75 },
  { letter: 'Y', weight: 3.34 },
  { letter: 'T', weight: 3.01 },
  { letter: 'S', weight: 3.01 },
  { letter: 'B', weight: 2.84 },
  { letter: 'Ş', weight: 1.78 },
  { letter: 'Z', weight: 1.50 },
  { letter: 'G', weight: 1.25 },
  { letter: 'H', weight: 1.21 },
  { letter: 'Ç', weight: 1.16 },
  { letter: 'Ğ', weight: 1.13 },
  { letter: 'C', weight: 0.96 },
  { letter: 'V', weight: 0.96 },
  { letter: 'P', weight: 0.89 },
  { letter: 'F', weight: 0.46 },
  { letter: 'J', weight: 0.04 },
];

export const RARE_LETTERS = new Set(['Ğ', 'J', 'F']);

// Sesli harfler canlı, güneşli lake ahşap tonlarında
export const VOWEL_COLORS = {
  A: '#f59e0b', // Güneş Kehribarı
  E: '#fb7185', // Sıcak Mercan
  I: '#fb923c', // Parlak Mandalina
  İ: '#f43f5e', // Çilek Gülü
  O: '#eab308', // Bal Sarısı
  Ö: '#f97316', // Kayısı Turuncusu
  U: '#ec4899', // Neşeli Pembe
  Ü: '#e879f9', // Bahar Orkidesi
};

// Her şeklin hücreleri saat yönünde (dc sağa +, dr aşağı +) sıralıdır.
// Sessiz harfler ferah, canlı lake kayın/akçaağaç tonlarındadır.
export const BLOCK_SHAPES = [
  {
    id: 'mono1',
    name: 'Tek Küp',
    weight: 10,
    color: '#0ea5e9', // Berrak Gökyüzü
    cells: [[0, 0]],
  },
  {
    id: 'domino2',
    name: '2’li Domino',
    weight: 16,
    color: '#06b6d4', // Lagün Turkuazı
    cells: [[0, 0], [1, 0]],
  },
  {
    id: 'bar3h',
    name: '3’lü Yatay',
    weight: 13,
    color: '#3b82f6', // Gökyüzü Mavisi
    cells: [[0, 0], [1, 0], [2, 0]],
  },
  {
    id: 'bar3v',
    name: '3’lü Dikey',
    weight: 13,
    color: '#6366f1', // Neşeli İndigo
    cells: [[0, 0], [0, 1], [0, 2]],
  },
  {
    id: 'triL',
    name: '3’lü L',
    weight: 14,
    color: '#10b981', // Taze Zümrüt
    cells: [[0, 0], [1, 1], [0, 1]],
  },
  {
    id: 'square4',
    name: '4’lü Küp (2×2)',
    weight: 14,
    color: '#8b5cf6', // Yumuşak Menekşe
    cells: [[0, 0], [1, 0], [1, 1], [0, 1]],
  },
  {
    id: 'tetT',
    name: '4’lü T',
    weight: 6,
    color: '#14b8a6', // Ferah Turkuaz
    cells: [[0, 0], [1, 0], [2, 0], [1, 1]],
  },
  {
    id: 'tetL',
    name: '4’lü L',
    weight: 5,
    color: '#0ea5e9', // Parlak Gök
    cells: [[0, 0], [1, 2], [0, 2], [0, 1]],
  },
  {
    id: 'tetJ',
    name: '4’lü J',
    weight: 5,
    color: '#2563eb', // Canlı Kobalt
    cells: [[1, 0], [1, 1], [1, 2], [0, 2]],
  },
  {
    id: 'tetS',
    name: '4’lü S',
    weight: 5,
    color: '#22c55e', // Bahar Yeşili
    cells: [[1, 0], [2, 0], [1, 1], [0, 1]],
  },
  {
    id: 'tetZ',
    name: '4’lü Z',
    weight: 5,
    color: '#a855f7', // Canlı Lavanta
    cells: [[0, 0], [1, 0], [2, 1], [1, 1]],
  },
  {
    id: 'tetI4',
    name: '4’lü Çubuk',
    weight: 4,
    color: '#0284c7', // Berrak Okyanus
    cells: [[0, 0], [1, 0], [2, 0], [3, 0]],
  },
];

export const MAX_RANK_POINTS = 1000;
export const KARMA_EXCHANGE_COST = 5;

export const RANK_MILESTONES = [
  { points: 100, title: 'Toy' },
  { points: 200, title: 'Çırak' },
  { points: 300, title: 'Aşina' },
  { points: 400, title: 'Kalfa' },
  { points: 500, title: 'Yetkin' },
  { points: 600, title: 'Usta' },
  { points: 700, title: 'Ehil' },
  { points: 800, title: 'Bilgin' },
  { points: 900, title: 'Duayen' },
  { points: 1000, title: 'Üstat' },
];

export function getRankInfoFromScore(score) {
  const safeScore = Math.max(0, Number(score) || 0);
  let rankIndex = -1;
  for (let i = 0; i < RANK_MILESTONES.length; i += 1) {
    if (safeScore >= RANK_MILESTONES[i].points) {
      rankIndex = i;
    } else {
      break;
    }
  }
  const currentTitle = rankIndex >= 0 ? RANK_MILESTONES[rankIndex].title : 'Başlangıç';
  const nextMilestone = rankIndex + 1 < RANK_MILESTONES.length
    ? RANK_MILESTONES[rankIndex + 1]
    : null;
  const progressPct = Math.max(0, Math.min(100, (safeScore / MAX_RANK_POINTS) * 100));
  return { rankIndex, currentTitle, nextMilestone, progressPct };
}

export function getLevelFromScore(score) {
  return Math.min(11, 1 + Math.floor(Math.max(0, score) / 100));
}

export function getDropIntervalMs(level) {
  const lvl = Math.max(1, Math.min(11, level));
  return Math.max(420, Math.round(1120 - (lvl - 1) * 70));
}

export function getCubeColor(letter, blockColor) {
  if (VOWELS.has(letter)) {
    return VOWEL_COLORS[letter] || '#f59e0b';
  }
  return blockColor || '#38bdf8';
}
