import {
  BLOCK_SHAPES,
  COLS,
  JOKER_COLOR,
  MIN_WORD_LENGTH,
  RARE_LETTERS,
  ROWS,
  TURKISH_ALPHABET,
  TURKISH_LETTER_WEIGHTS,
  VOWELS,
  getCubeColor,
} from './constants.js';
import { toTurkishUpper } from './dictionary.js';

const TURKISH_LETTER_SET = new Set(TURKISH_ALPHABET);

const VOWEL_WEIGHTS = TURKISH_LETTER_WEIGHTS.filter((item) => VOWELS.has(item.letter));
const CONSONANT_WEIGHTS = TURKISH_LETTER_WEIGHTS.filter((item) => !VOWELS.has(item.letter));

const TOTAL_SHAPE_WEIGHT = BLOCK_SHAPES.reduce(
  (sum, shape) => sum + shape.weight,
  0,
);

export function createEmptyGrid() {
  return Array.from({ length: ROWS }, () => Array(COLS).fill(null));
}

function pickWeightedFromPool(basePool, excludeSet = null, rng = Math.random) {
  let pool = basePool;
  if (excludeSet && excludeSet.size > 0) {
    pool = basePool.filter((item) => !excludeSet.has(item.letter));
  }
  const totalWeight = pool.reduce((sum, item) => sum + item.weight, 0);
  let roll = rng() * totalWeight;
  for (let i = 0; i < pool.length; i += 1) {
    roll -= pool[i].weight;
    if (roll <= 0) {
      return pool[i].letter;
    }
  }
  return pool[pool.length - 1].letter;
}

export function pickRandomTurkishLetter(excludeSet = null, rng = Math.random) {
  return pickWeightedFromPool(TURKISH_LETTER_WEIGHTS, excludeSet, rng);
}

export function pickRandomVowel(excludeSet = null, rng = Math.random) {
  return pickWeightedFromPool(VOWEL_WEIGHTS, excludeSet, rng);
}

export function pickRandomConsonant(excludeSet = null, rng = Math.random) {
  return pickWeightedFromPool(CONSONANT_WEIGHTS, excludeSet, rng);
}

export function pickRandomShape(rng = Math.random) {
  let roll = rng() * TOTAL_SHAPE_WEIGHT;
  for (let i = 0; i < BLOCK_SHAPES.length; i += 1) {
    roll -= BLOCK_SHAPES[i].weight;
    if (roll <= 0) {
      return BLOCK_SHAPES[i];
    }
  }
  return BLOCK_SHAPES[0];
}

export function getShapeBounds(cells) {
  let minC = Infinity;
  let maxC = -Infinity;
  let minR = Infinity;
  let maxR = -Infinity;
  for (let i = 0; i < cells.length; i += 1) {
    const dc = Array.isArray(cells[i]) ? cells[i][0] : cells[i].dc;
    const dr = Array.isArray(cells[i]) ? cells[i][1] : cells[i].dr;
    if (dc < minC) minC = dc;
    if (dc > maxC) maxC = dc;
    if (dr < minR) minR = dr;
    if (dr > maxR) maxR = dr;
  }
  return {
    minC,
    maxC,
    minR,
    maxR,
    width: maxC - minC + 1,
    height: maxR - minR + 1,
  };
}

function getTargetVowelCount(letterCount, rng = Math.random) {
  if (letterCount <= 1) {
    return -1; // Tek küpte standart Türkçe sıklığa göre serbest seçim
  }
  if (letterCount === 2) {
    // 2 harflide ya 0 sesli (ikisi de sessiz) ya 1 sesli (biri sesli, biri sessiz)
    return rng() < 0.32 ? 0 : 1;
  }
  if (letterCount === 3) {
    // 3 harflide tam 1 sesli
    return 1;
  }
  // 4+ harflide 1 veya en fazla 2 sesli
  return rng() < 0.45 ? 1 : 2;
}

export function createPiece(nextIdFn, rng = Math.random, options = {}) {
  const shape = pickRandomShape(rng);
  const usedRare = new Set();
  const bounds = getShapeBounds(shape.cells);
  const startCol = Math.floor((COLS - bounds.width) / 2);
  const jokerIdx = options && options.includeJoker
    ? Math.floor(rng() * shape.cells.length)
    : -1;

  // Joker dışındaki harf hücrelerinin indekslerini topla
  const letterIndices = [];
  for (let i = 0; i < shape.cells.length; i += 1) {
    if (i !== jokerIdx) letterIndices.push(i);
  }

  const targetVowels = getTargetVowelCount(letterIndices.length, rng);
  const vowelIndexSet = new Set();
  if (targetVowels > 0) {
    const shuffled = [...letterIndices];
    for (let i = shuffled.length - 1; i > 0; i -= 1) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = shuffled[i];
      shuffled[i] = shuffled[j];
      shuffled[j] = tmp;
    }
    for (let k = 0; k < Math.min(targetVowels, shuffled.length); k += 1) {
      vowelIndexSet.add(shuffled[k]);
    }
  }

  const cells = shape.cells.map(([dc, dr], idx) => {
    if (idx === jokerIdx) {
      return {
        uid: nextIdFn ? nextIdFn() : `${Date.now()}-${Math.random()}`,
        dc,
        dr,
        letter: '',
        isVowel: false,
        isJoker: true,
        color: JOKER_COLOR,
      };
    }

    let letter;
    if (targetVowels === -1) {
      letter = pickRandomTurkishLetter(usedRare, rng);
    } else if (vowelIndexSet.has(idx)) {
      letter = pickRandomVowel(null, rng);
    } else {
      letter = pickRandomConsonant(usedRare, rng);
    }

    if (RARE_LETTERS.has(letter)) {
      usedRare.add(letter);
    }
    const isVowel = VOWELS.has(letter);
    return {
      uid: nextIdFn ? nextIdFn() : `${Date.now()}-${Math.random()}`,
      dc,
      dr,
      letter,
      isVowel,
      isJoker: false,
      color: getCubeColor(letter, shape.color),
    };
  });

  return {
    shapeId: shape.id,
    name: shape.name,
    color: shape.color,
    col: startCol,
    row: 0,
    cells,
  };
}

/**
 * Blok içindeki harfleri (ve varsa joker işaretini) saat yönünde veya saat yönünün tersinde kaydırır.
 */
export function shiftPieceLetters(piece, clockwise = true) {
  const n = piece.cells.length;
  if (n <= 1) {
    return { piece, moves: [] };
  }

  const moves = [];
  const nextCells = piece.cells.map((cell, i) => {
    const srcIdx = clockwise ? (i - 1 + n) % n : (i + 1) % n;
    const src = piece.cells[srcIdx];
    moves.push({
      fromDc: src.dc,
      fromDr: src.dr,
      toDc: cell.dc,
      toDr: cell.dr,
      letter: src.letter,
    });
    return {
      ...cell,
      letter: src.letter,
      isVowel: src.isVowel,
      isJoker: Boolean(src.isJoker),
      color: src.color,
    };
  });

  return {
    piece: {
      ...piece,
      cells: nextCells,
    },
    moves,
  };
}

export function canPlacePiece(grid, cells, baseCol, baseRow) {
  for (let i = 0; i < cells.length; i += 1) {
    const c = baseCol + cells[i].dc;
    const r = baseRow + cells[i].dr;
    if (c < 0 || c >= COLS || r < 0 || r >= ROWS) {
      return false;
    }
    if (grid[r][c] !== null) {
      return false;
    }
  }
  return true;
}

export function sortCellsClockwise(cells) {
  if (cells.length <= 2) {
    return [...cells].sort((a, b) => a.dr - b.dr || a.dc - b.dc);
  }
  let sumC = 0;
  let sumR = 0;
  for (let i = 0; i < cells.length; i += 1) {
    sumC += cells[i].dc;
    sumR += cells[i].dr;
  }
  const cx = sumC / cells.length;
  const cy = sumR / cells.length;

  return [...cells].sort((a, b) => {
    const angA = Math.atan2(a.dr - cy, a.dc - cx);
    const angB = Math.atan2(b.dr - cy, b.dc - cx);
    return angA - angB;
  });
}

/**
 * Bloğun geometrik şeklini ve içindeki küpleri 90° saat yönünde döndürür (2×2 küp dahil).
 * Her küpün uid'si korunur; böylece 3B motor her küpü eski yerinden yenisine yay çizerek taşıyabilir.
 */
export function rotatePieceShape(piece, grid) {
  if (!piece || piece.cells.length <= 1) {
    return piece;
  }

  const rotated = piece.cells.map((cell) => ({
    ...cell,
    dc: -cell.dr,
    dr: cell.dc,
  }));

  let minC = Infinity;
  let minR = Infinity;
  for (let i = 0; i < rotated.length; i += 1) {
    if (rotated[i].dc < minC) minC = rotated[i].dc;
    if (rotated[i].dr < minR) minR = rotated[i].dr;
  }

  const normalized = rotated.map((cell) => ({
    ...cell,
    dc: cell.dc - minC,
    dr: cell.dr - minR,
  }));

  const sorted = sortCellsClockwise(normalized);

  const kicks = [0, -1, 1, -2, 2];
  for (let i = 0; i < kicks.length; i += 1) {
    const nextCol = piece.col + kicks[i];
    if (canPlacePiece(grid, sorted, nextCol, piece.row)) {
      return {
        ...piece,
        col: nextCol,
        cells: sorted,
      };
    }
  }

  return null;
}

export function getDropRow(grid, piece) {
  let row = piece.row;
  while (canPlacePiece(grid, piece.cells, piece.col, row + 1)) {
    row += 1;
  }
  return row;
}

/**
 * Bağımsız küp düşüşü (kopma) kuralına göre her aktif küpün temas edeceği en alt yüzeyi hesaplar.
 * Dönen dizi: [{ uid, col, fromRow, row, color, letter, isVowel }]
 */
export function getPerCubeDropTargets(grid, piece) {
  if (!piece) return [];

  const byCol = new Map();
  for (let i = 0; i < piece.cells.length; i += 1) {
    const cell = piece.cells[i];
    const col = piece.col + cell.dc;
    if (!byCol.has(col)) byCol.set(col, []);
    byCol.get(col).push(cell);
  }

  const targets = [];
  byCol.forEach((colCells, col) => {
    // En alttaki küpten yukarı doğru sırala
    const sorted = [...colCells].sort((a, b) => b.dr - a.dr);
    let ceilingRow = ROWS; // Bir önceki (daha alttaki) küpün yerleştiği satır

    for (let i = 0; i < sorted.length; i += 1) {
      const cell = sorted[i];
      const curRow = piece.row + cell.dr;
      let targetRow = curRow;

      for (let r = curRow + 1; r < ceilingRow; r += 1) {
        if (r < 0) continue;
        if (grid[r][col] !== null) {
          break;
        }
        targetRow = r;
      }

      targets.push({
        uid: cell.uid,
        col,
        fromRow: curRow,
        row: targetRow,
        dc: cell.dc,
        dr: cell.dr,
        color: cell.color,
        letter: cell.letter,
        isVowel: cell.isVowel,
        isJoker: Boolean(cell.isJoker),
      });

      ceilingRow = targetRow;
    }
  });

  return targets;
}

/**
 * Aktif parçayı 1 satır aşağı indirir; altı dolu olan (veya tabana değen) küpler
 * diğerlerinden kopup olduğu yerde yerleşir, altı boş olan küpler inmeye devam eder.
 */
export function stepPieceDownWithDetach(grid, piece) {
  const nextGrid = grid.map((r) => [...r]);
  const lockedCells = [];
  let remaining = [...piece.cells];

  let changed = true;
  while (changed && remaining.length > 0) {
    changed = false;
    // Alttan üste doğru kontrol et ki yeni yerleşen küpün hemen üstündeki de aynı adımda kilitlensin
    remaining.sort((a, b) => b.dr - a.dr);
    const stillActive = [];

    for (let i = 0; i < remaining.length; i += 1) {
      const cell = remaining[i];
      const r = piece.row + cell.dr;
      const c = piece.col + cell.dc;
      const blockedBelow = r + 1 >= ROWS || (r + 1 >= 0 && nextGrid[r + 1][c] !== null);

      if (blockedBelow) {
        if (r >= 0 && r < ROWS && c >= 0 && c < COLS) {
          const settled = {
            id: cell.uid,
            letter: cell.letter,
            color: cell.color,
            isVowel: cell.isVowel,
            isJoker: Boolean(cell.isJoker),
            baseColor: piece.color,
          };
          nextGrid[r][c] = settled;
          lockedCells.push({
            uid: cell.uid,
            row: r,
            col: c,
            cell: settled,
          });
        }
        changed = true;
      } else {
        stillActive.push(cell);
      }
    }

    remaining = stillActive;
  }

  if (remaining.length === 0) {
    return {
      nextGrid,
      nextPiece: null,
      lockedCells,
      movedDown: false,
    };
  }

  return {
    nextGrid,
    nextPiece: {
      ...piece,
      row: piece.row + 1,
      cells: remaining,
    },
    lockedCells,
    movedDown: true,
  };
}

export function lockPieceIntoGrid(grid, piece) {
  const nextGrid = grid.map((r) => [...r]);
  for (let i = 0; i < piece.cells.length; i += 1) {
    const cell = piece.cells[i];
    const r = piece.row + cell.dr;
    const c = piece.col + cell.dc;
    if (r >= 0 && r < ROWS && c >= 0 && c < COLS) {
      nextGrid[r][c] = {
        id: cell.uid,
        letter: cell.letter,
        color: cell.color,
        isVowel: cell.isVowel,
        isJoker: Boolean(cell.isJoker),
        baseColor: piece.color,
      };
    }
  }
  return nextGrid;
}

/**
 * Puan formülü:
 * - Temel puan = harf sayısı (L)
 * - Ekstra puan: 5 harf -> +1, 6 harf -> +2, 7 harf -> +3, L >= 8 -> +(L - 4)
 */
export function calculateWordScore(wordLength) {
  const base = wordLength;
  const bonus = Math.max(0, wordLength - 4);
  return {
    base,
    bonus,
    total: base + bonus,
  };
}

function scanRunForWords(run, direction, dictionarySet) {
  const found = [];
  const used = new Array(run.length).fill(false);

  for (let len = run.length; len >= MIN_WORD_LENGTH; len -= 1) {
    for (let start = 0; start <= run.length - len; start += 1) {
      let overlaps = false;
      for (let k = start; k < start + len; k += 1) {
        if (used[k]) {
          overlaps = true;
          break;
        }
      }
      if (overlaps) continue;

      let candidate = '';
      for (let k = start; k < start + len; k += 1) {
        candidate += run[k].letter;
      }

      if (dictionarySet.has(candidate)) {
        const cells = [];
        for (let k = start; k < start + len; k += 1) {
          used[k] = true;
          cells.push(run[k]);
        }
        const score = calculateWordScore(len);
        found.push({
          word: candidate,
          direction,
          cells,
          base: score.base,
          bonus: score.bonus,
          total: score.total,
        });
      }
    }
  }

  return found;
}

export function normalizeValidTurkishLetter(rawLetter) {
  const upper = toTurkishUpper(String(rawLetter || '').trim()).slice(0, 1);
  return TURKISH_LETTER_SET.has(upper) ? upper : '';
}

export function assignJokerLetterToPiece(piece, uid, rawLetter) {
  if (!piece) return { piece, updatedCell: null };
  const letter = normalizeValidTurkishLetter(rawLetter);
  if (!letter) return { piece, updatedCell: null };

  let updatedCell = null;
  const nextCells = piece.cells.map((cell) => {
    if (cell.uid === uid && cell.isJoker) {
      const isVowel = VOWELS.has(letter);
      updatedCell = {
        ...cell,
        letter,
        isJoker: false,
        isVowel,
        color: getCubeColor(letter, piece.color),
      };
      return updatedCell;
    }
    return cell;
  });

  if (!updatedCell) return { piece, updatedCell: null };
  return {
    piece: { ...piece, cells: nextCells },
    updatedCell,
  };
}

export function assignJokerLetterToGrid(grid, uid, rawLetter, fallbackColor = '#4f6d8a') {
  const letter = normalizeValidTurkishLetter(rawLetter);
  if (!letter) return { nextGrid: grid, found: null };

  const nextGrid = grid.map((row) => [...row]);
  for (let r = 0; r < ROWS; r += 1) {
    for (let c = 0; c < COLS; c += 1) {
      const cell = nextGrid[r][c];
      if (cell && cell.id === uid && cell.isJoker) {
        const isVowel = VOWELS.has(letter);
        const updated = {
          ...cell,
          letter,
          isJoker: false,
          isVowel,
          color: getCubeColor(letter, cell.baseColor || fallbackColor),
        };
        nextGrid[r][c] = updated;
        return { nextGrid, found: { row: r, col: c, cell: updated } };
      }
    }
  }

  return { nextGrid: grid, found: null };
}

/**
 * Seviye atlama jokeriyle aktif düşen parçadaki herhangi bir küpün harfini değiştirir.
 */
export function replaceLetterInPiece(piece, uid, rawLetter) {
  if (!piece) return { piece, updatedCell: null };
  const letter = normalizeValidTurkishLetter(rawLetter);
  if (!letter) return { piece, updatedCell: null };

  let updatedCell = null;
  const nextCells = piece.cells.map((cell) => {
    if (cell.uid === uid) {
      const isVowel = VOWELS.has(letter);
      updatedCell = {
        ...cell,
        letter,
        isJoker: false,
        isVowel,
        color: getCubeColor(letter, piece.color),
      };
      return updatedCell;
    }
    return cell;
  });

  if (!updatedCell) return { piece, updatedCell: null };
  return {
    piece: { ...piece, cells: nextCells },
    updatedCell,
  };
}

/**
 * Seviye atlama jokeriyle tahtaya yerleşmiş herhangi bir küpün harfini değiştirir.
 */
export function replaceLetterInGrid(grid, uid, rawLetter, fallbackColor = '#3b82f6') {
  const letter = normalizeValidTurkishLetter(rawLetter);
  if (!letter) return { nextGrid: grid, found: null };

  const nextGrid = grid.map((row) => [...row]);
  for (let r = 0; r < ROWS; r += 1) {
    for (let c = 0; c < COLS; c += 1) {
      const cell = nextGrid[r][c];
      if (cell && cell.id === uid) {
        const isVowel = VOWELS.has(letter);
        const updated = {
          ...cell,
          letter,
          isJoker: false,
          isVowel,
          color: getCubeColor(letter, cell.baseColor || fallbackColor),
        };
        nextGrid[r][c] = updated;
        return { nextGrid, found: { row: r, col: c, cell: updated } };
      }
    }
  }

  return { nextGrid: grid, found: null };
}

/**
 * Doğal ileri Türkçe okuma yönlerinde en az 3 harfli kelimeleri bulur:
 * - 'H'  : Yatay, soldan sağa (→)
 * - 'V'  : Dikey, yukarıdan aşağıya (↓)
 * - 'D1' : Çapraz, sol üstten sağ alta (↘)
 * - 'D2' : Çapraz, sol alttan sağ üste (↗)
 * Ters yönler (sağdan sola, alttan üste ve ters çaprazlar) kabul EDİLMEZ.
 * Atanmamış Joker küpleri kelimeleri köprülemez (run break sayılır).
 */
export function findWordsOnBoard(grid, dictionarySet) {
  const words = [];

  const scanLine = (startR, startC, dr, dc, direction) => {
    let r = startR;
    let c = startC;
    let run = [];

    while (r >= 0 && r < ROWS && c >= 0 && c < COLS) {
      const cell = grid[r][c];
      if (cell && !cell.isJoker && cell.letter) {
        run.push({ row: r, col: c, letter: cell.letter, id: cell.id });
      } else {
        if (run.length >= MIN_WORD_LENGTH) {
          words.push(...scanRunForWords(run, direction, dictionarySet));
        }
        run = [];
      }
      r += dr;
      c += dc;
    }

    if (run.length >= MIN_WORD_LENGTH) {
      words.push(...scanRunForWords(run, direction, dictionarySet));
    }
  };

  // Yatay: soldan sağa (→)
  for (let r = 0; r < ROWS; r += 1) {
    scanLine(r, 0, 0, 1, 'H');
  }

  // Dikey: yukarıdan aşağıya (↓)
  for (let c = 0; c < COLS; c += 1) {
    scanLine(0, c, 1, 0, 'V');
  }

  // Çapraz: sol üstten sağ alta (↘)
  for (let r = 0; r < ROWS; r += 1) {
    scanLine(r, 0, 1, 1, 'D1');
  }
  for (let c = 1; c < COLS; c += 1) {
    scanLine(0, c, 1, 1, 'D1');
  }

  // Çapraz: sol alttan sağ üste (↗)
  for (let r = 0; r < ROWS; r += 1) {
    scanLine(r, 0, -1, 1, 'D2');
  }
  for (let c = 1; c < COLS; c += 1) {
    scanLine(ROWS - 1, c, -1, 1, 'D2');
  }

  const uniqueCellKeys = new Set();
  for (let i = 0; i < words.length; i += 1) {
    const w = words[i];
    for (let j = 0; j < w.cells.length; j += 1) {
      uniqueCellKeys.add(`${w.cells[j].row},${w.cells[j].col}`);
    }
  }

  return { words, uniqueCellKeys };
}

export function clearCellsFromGrid(grid, uniqueCellKeys) {
  const nextGrid = grid.map((r) => [...r]);
  uniqueCellKeys.forEach((key) => {
    const [rStr, cStr] = key.split(',');
    const r = Number(rStr);
    const c = Number(cStr);
    if (r >= 0 && r < ROWS && c >= 0 && c < COLS) {
      nextGrid[r][c] = null;
    }
  });
  return nextGrid;
}

/**
 * Her sütunda boşlukların üzerindeki küpleri aşağı kaydırır.
 */
export function applyGravity(grid) {
  const nextGrid = createEmptyGrid();
  const moves = [];

  for (let c = 0; c < COLS; c += 1) {
    let writeRow = ROWS - 1;
    for (let r = ROWS - 1; r >= 0; r -= 1) {
      const cell = grid[r][c];
      if (cell !== null) {
        nextGrid[writeRow][c] = cell;
        if (writeRow !== r) {
          moves.push({
            id: cell.id,
            col: c,
            fromRow: r,
            toRow: writeRow,
            cell,
          });
        }
        writeRow -= 1;
      }
    }
  }

  return { nextGrid, moves };
}

/**
 * Tahtaya yerleşmiş tüm küplerin harflerini mevcut doluluk düzenini koruyarak
 * rastgele karıştırır ve her küpün eski→yeni konum geçişlerini döndürür.
 */
export function shuffleSettledGridLetters(grid, rng = Math.random) {
  const slots = [];
  for (let r = 0; r < ROWS; r += 1) {
    for (let c = 0; c < COLS; c += 1) {
      const cell = grid[r][c];
      if (cell !== null) {
        slots.push({ row: r, col: c, cell });
      }
    }
  }

  if (slots.length < 2) {
    return { nextGrid: grid, moves: [], shuffled: false };
  }

  const distinctLetters = new Set(slots.map((s) => (s.cell.isJoker ? '__J__' : s.cell.letter)));
  const originalOrder = slots.map((s) => s.cell);
  let perm = [...originalOrder];

  const maxAttempts = distinctLetters.size >= 2 ? 6 : 1;
  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    perm = [...originalOrder];
    for (let i = perm.length - 1; i > 0; i -= 1) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = perm[i];
      perm[i] = perm[j];
      perm[j] = tmp;
    }

    if (distinctLetters.size < 2) break;
    const changed = perm.some((cell, idx) => (
      cell.isJoker !== originalOrder[idx].isJoker || cell.letter !== originalOrder[idx].letter
    ));
    if (changed) break;
  }

  const nextGrid = createEmptyGrid();
  const originById = new Map(slots.map((s) => [s.cell.id, { row: s.row, col: s.col }]));
  const moves = [];

  for (let i = 0; i < slots.length; i += 1) {
    const dest = slots[i];
    const cell = perm[i];
    const origin = originById.get(cell.id);
    nextGrid[dest.row][dest.col] = cell;
    moves.push({
      id: cell.id,
      fromRow: origin.row,
      fromCol: origin.col,
      toRow: dest.row,
      toCol: dest.col,
      cell,
    });
  }

  return { nextGrid, moves, shuffled: true };
}
