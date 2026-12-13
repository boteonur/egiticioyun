import { CAT_KEYS, IMG, ORDER, RAW_QUESTIONS, TL } from '../data/kadimDilData';
import { pickFreshQuestions } from './questionHistory';

export const RING_CIRCUMFERENCE = 276.46;

/**
 * Capitalizes the first letter of every word using Turkish locale rules.
 */
export function toTurkishTitleCase(str) {
  if (!str) return '';
  return String(str)
    .trim()
    .split(/\s+/)
    .map((word) => {
      if (!word) return '';
      return `${word.charAt(0).toLocaleUpperCase('tr-TR')}${word
        .slice(1)
        .toLocaleLowerCase('tr-TR')}`;
    })
    .join(' ');
}

/**
 * Normalizes Turkish text for forgiving answer comparison.
 */
export function foldTurkish(str) {
  if (!str) return '';
  return String(str)
    .toLocaleLowerCase('tr')
    .replace(/[âä]/g, 'a')
    .replace(/[îı]/g, 'i')
    .replace(/û/g, 'u')
    .replace(/ç/g, 'c')
    .replace(/ğ/g, 'g')
    .replace(/ö/g, 'o')
    .replace(/ş/g, 's')
    .replace(/ü/g, 'u')
    .replace(/[^a-z0-9 ]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Computes Optimal String Alignment (Damerau-Levenshtein) edit distance.
 * Counts insertion, deletion, substitution, and adjacent transposition as 1 edit.
 */
export function damerauLevenshtein(a, b) {
  if (a === b) return 0;
  const alen = a.length;
  const blen = b.length;
  if (!alen) return blen;
  if (!blen) return alen;

  const dp = Array.from({ length: alen + 1 }, () => new Array(blen + 1).fill(0));
  for (let i = 0; i <= alen; i += 1) dp[i][0] = i;
  for (let j = 0; j <= blen; j += 1) dp[0][j] = j;

  for (let i = 1; i <= alen; i += 1) {
    for (let j = 1; j <= blen; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let val = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
      if (
        i > 1 &&
        j > 1 &&
        a[i - 1] === b[j - 2] &&
        a[i - 2] === b[j - 1]
      ) {
        val = Math.min(val, dp[i - 2][j - 2] + 1);
      }
      dp[i][j] = val;
    }
  }
  return dp[alen][blen];
}

function getAllowedWordDistance(targetWord, userWord) {
  const len = targetWord.length;
  if (len <= 2) return 0;
  if (len === 3) {
    // Allow 1 only for an accidental extra/doubled letter with matching start (e.g. daag -> dag)
    return userWord.length === 4 && userWord[0] === targetWord[0] ? 1 : 0;
  }
  if (len <= 7) return 1;
  return 2;
}

/**
 * Matches user answer against target answer with strict 1-2 letter typo tolerance.
 * Returns { matched: boolean, corrected: boolean }.
 */
export function matchKadimDilAnswer(userRaw, targetRaw) {
  const userFolded = foldTurkish(userRaw);
  const targetFolded = foldTurkish(targetRaw);

  if (!userFolded || !targetFolded) {
    return { matched: false, corrected: false };
  }
  if (userFolded === targetFolded) {
    return { matched: true, corrected: false };
  }

  const userWords = userFolded.split(' ');
  const targetWords = targetFolded.split(' ');
  const totalChars = targetFolded.replace(/ /g, '').length;
  const maxTotalEdits = totalChars < 8 ? 1 : totalChars < 19 ? 2 : 3;

  if (userWords.length === targetWords.length) {
    let totalEdits = 0;
    for (let i = 0; i < targetWords.length; i += 1) {
      const tw = targetWords[i];
      const uw = userWords[i];
      const dist = damerauLevenshtein(uw, tw);
      const allowed = getAllowedWordDistance(tw, uw);
      if (dist > allowed) {
        return { matched: false, corrected: false };
      }
      totalEdits += dist;
      if (totalEdits > maxTotalEdits) {
        return { matched: false, corrected: false };
      }
    }
    return { matched: totalEdits > 0, corrected: totalEdits > 0 };
  }

  // Handle occasional speech-to-text merged/split space (off by 1 word) on longer phrases
  if (Math.abs(userWords.length - targetWords.length) === 1 && totalChars >= 6) {
    const userCompact = userWords.join('');
    const targetCompact = targetWords.join('');
    const allowedCompact = totalChars >= 12 ? 2 : 1;
    const dist = damerauLevenshtein(userCompact, targetCompact);
    if (dist <= allowedCompact) {
      return { matched: true, corrected: true };
    }
  }

  return { matched: false, corrected: false };
}

/**
 * Generates a stable unique ID for new questions.
 */
export function createQuestionId(cat) {
  return `${cat}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

/**
 * Builds the default question catalog from RAW_QUESTIONS, preserving order.
 */
export function getDefaultCatalog() {
  const catalog = {};
  for (const cat of CAT_KEYS) {
    const raw = RAW_QUESTIONS[cat] || '';
    const letterCounters = {};
    const list = [];

    raw
      .trim()
      .split('\n')
      .forEach((line, idx) => {
        const parts = line.split('|');
        const h = parts[0]?.trim();
        const a = toTurkishTitleCase(parts[1]?.trim());
        const q = parts.slice(2).join('|').trim();
        if (!h || !a || !q) return;

        letterCounters[h] = (letterCounters[h] || 0) + 1;
        const staticImg = IMG[`${cat}-${letterCounters[h]}-${h}`] || '';

        list.push({
          id: `base-${cat}-${idx}`,
          h,
          a,
          q,
          a0: a,
          img: staticImg,
        });
      });

    catalog[cat] = sortCatalogItems(list);
  }
  return catalog;
}

/**
 * Sorts question items according to the Turkish ORDER alphabet.
 */
export function sortCatalogItems(items) {
  return [...items].sort((x, y) => {
    const ix = ORDER.indexOf(x.h);
    const iy = ORDER.indexOf(y.h);
    const ox = ix === -1 ? 999 : ix;
    const oy = iy === -1 ? 999 : iy;
    if (ox !== oy) return ox - oy;
    return (x.a || '').localeCompare(y.a || '', 'tr');
  });
}

/**
 * Builds ordered rounds for a single category from a catalog array + optional image map.
 */
export function buildCategoryRings(cat, catalog = null, imageMap = {}) {
  const sourceCatalog = catalog || getDefaultCatalog();
  const catItems = Array.isArray(sourceCatalog[cat]) ? sourceCatalog[cat] : [];
  if (!catItems.length) return [];

  const byLetter = {};
  catItems.forEach((item) => {
    if (!item?.h || !item?.a || !item?.q) return;
    if (!byLetter[item.h]) byLetter[item.h] = [];
    const resolvedImg = imageMap[item.id] ?? item.img ?? '';
    byLetter[item.h].push({
      ...item,
      img: resolvedImg,
    });
  });

  const letters = Object.keys(byLetter).sort((x, y) => {
    const ix = ORDER.indexOf(x);
    const iy = ORDER.indexOf(y);
    return (ix === -1 ? 999 : ix) - (iy === -1 ? 999 : iy);
  });
  if (!letters.length) return [];

  const roundCount = Math.max(...letters.map((l) => byLetter[l].length));

  return Array.from({ length: roundCount }, (_, roundIdx) =>
    letters.map((letter) => {
      const list = byLetter[letter];
      return list[roundIdx % list.length];
    })
  );
}

/**
 * Builds a single fresh ring for a category by picking 1 unseen/oldest-seen question
 * per available letter using the persistent shuffle-bag history.
 */
export function buildSmartFreshRing(
  cat,
  catalog = null,
  imageMap = {},
  seed = 0
) {
  void seed;
  const sourceCatalog = catalog || getDefaultCatalog();
  const catItems = Array.isArray(sourceCatalog[cat]) ? sourceCatalog[cat] : [];
  if (!catItems.length) return [];

  const byLetter = {};
  catItems.forEach((item) => {
    if (!item?.h || !item?.a || !item?.q) return;
    if (!byLetter[item.h]) byLetter[item.h] = [];
    const resolvedImg = imageMap[item.id] ?? item.img ?? '';
    byLetter[item.h].push({
      ...item,
      img: resolvedImg,
    });
  });

  const letters = Object.keys(byLetter).sort((x, y) => {
    const ix = ORDER.indexOf(x);
    const iy = ORDER.indexOf(y);
    return (ix === -1 ? 999 : ix) - (iy === -1 ? 999 : iy);
  });
  if (!letters.length) return [];

  return letters.map((letter) => {
    const list = byLetter[letter];
    const [picked] = pickFreshQuestions(
      `kadimdil:${cat}:${letter}`,
      list,
      1,
      (it) => it?.id,
      { markSeen: false }
    );
    return picked || list[0];
  });
}

/**
 * Builds all category rings from the current catalog and image map.
 */
export function buildAllRings(catalog = null, imageMap = {}) {
  const resolvedCatalog = catalog || getDefaultCatalog();
  const rings = {};
  for (const cat of CAT_KEYS) {
    rings[cat] = buildCategoryRings(cat, resolvedCatalog, imageMap);
  }
  return rings;
}

/**
 * Compresses an uploaded image file to a lightweight Data URL suitable for Firestore.
 */
export function compressImageFile(file, maxSize = 360, quality = 0.78) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Dosya okunamadı.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Geçersiz görsel dosyası.'));
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(typeof reader.result === 'string' ? reader.result : '');
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        resolve(dataUrl);
      };
      img.src = typeof reader.result === 'string' ? reader.result : '';
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Finds the next unanswered ('') or passed ('pass') question index wrapping around.
 */
export function getNextQuestionIndex(statuses, currentIdx) {
  const n = statuses.length;
  for (let k = 1; k <= n; k += 1) {
    const idx = (currentIdx + k + n) % n;
    if (statuses[idx] === '' || statuses[idx] === 'pass') {
      return idx;
    }
  }
  return -1;
}

/**
 * Computes SVG stroke-dashoffset for the circular countdown arc.
 */
export function getTimerDashoffset(left, total = TL) {
  const ratio = Math.max(0, Math.min(1, left / total));
  return RING_CIRCUMFERENCE * (1 - ratio);
}
