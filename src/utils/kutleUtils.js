import {
  BALL_SEQUENCE,
  KUTLE_QUESTION_BANK,
  PAN_CAPACITY,
  VALID_MASSES,
} from '../data/kutleQuestions';
import { damerauLevenshtein, foldTurkish } from './kadimDilUtils';
import { pickFreshQuestions } from './questionHistory';

const TAB_PLAYER_KEY = 'kutle_tab_player_id_v1';
const PLAYER_NAME_KEY = 'kutle_player_name_v1';

export function getTabPlayerId() {
  try {
    let id = sessionStorage.getItem(TAB_PLAYER_KEY);
    if (!id) {
      id = `kp-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
      sessionStorage.setItem(TAB_PLAYER_KEY, id);
    }
    return id;
  } catch {
    return `kp-${Math.random().toString(36).slice(2, 10)}`;
  }
}

export function getSavedPlayerName() {
  try {
    return localStorage.getItem(PLAYER_NAME_KEY) || '';
  } catch {
    return '';
  }
}

export function savePlayerName(name) {
  try {
    localStorage.setItem(PLAYER_NAME_KEY, name);
  } catch {
    // Ignore storage errors
  }
}

export function generateKutleRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i += 1) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

export function createKutleQuestionId(mass = 3) {
  return `kq-${mass}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

/**
 * Varsayılan soruları kütle kategorilerine ('3', '4', '6', '8', '10') göre gruplar.
 */
export function getDefaultKutleCatalog() {
  const catalog = { 3: [], 4: [], 6: [], 8: [], 10: [] };
  KUTLE_QUESTION_BANK.forEach((item) => {
    const m = VALID_MASSES.includes(Number(item.mass)) ? Number(item.mass) : 3;
    catalog[m].push({
      id: item.id,
      mass: m,
      type: item.type,
      q: item.q,
      options: Array.isArray(item.options) ? [...item.options] : null,
      answer: item.answer,
    });
  });
  return catalog;
}

/**
 * Yapay zeka ile üretilen tekil bir JSON soru nesnesini doğrular ve temizler.
 * Hatalıysa null döner.
 */
export function sanitizeImportedQuestion(raw) {
  if (!raw || typeof raw !== 'object') return null;

  const numMass = Number(raw.mass);
  const mass = VALID_MASSES.includes(numMass) ? numMass : null;
  if (!mass) return null;

  const rawType = String(raw.type || '').trim().toLowerCase();
  const type = ['mcq', 'tf', 'text'].includes(rawType) ? rawType : null;
  if (!type) return null;

  const q = String(raw.q || raw.question || '').trim();
  if (!q) return null;

  if (type === 'mcq') {
    if (!Array.isArray(raw.options) || raw.options.length < 2) return null;
    const options = raw.options
      .map((o) => String(o ?? '').trim())
      .filter(Boolean)
      .slice(0, 4);
    if (options.length < 2) return null;
    while (options.length < 4) {
      options.push(`Seçenek ${options.length + 1}`);
    }
    const rawAns = String(raw.answer ?? '').trim();
    if (!rawAns) return null;
    // Cevap şıklardan biriyle eşleşiyorsa şıkkın tam metnini kullan
    const matchedOpt =
      options.find((o) => foldTurkish(o) === foldTurkish(rawAns)) || options[0];
    return {
      id: createKutleQuestionId(mass),
      mass,
      type: 'mcq',
      q,
      options,
      answer: rawAns && options.includes(rawAns) ? rawAns : matchedOpt,
    };
  }

  if (type === 'tf') {
    const ansNorm = foldTurkish(String(raw.answer ?? ''));
    let tfAns = null;
    if (
      raw.answer === true ||
      ansNorm === 'dogru' ||
      ansNorm === 'd' ||
      ansNorm === 'true'
    ) {
      tfAns = 'DOĞRU';
    } else if (
      raw.answer === false ||
      ansNorm === 'yanlis' ||
      ansNorm === 'y' ||
      ansNorm === 'false'
    ) {
      tfAns = 'YANLIŞ';
    }
    if (!tfAns) return null;
    return {
      id: createKutleQuestionId(mass),
      mass,
      type: 'tf',
      q,
      options: null,
      answer: tfAns,
    };
  }

  // type === 'text'
  const answer = String(raw.answer ?? '').trim();
  if (!answer) return null;
  return {
    id: createKutleQuestionId(mass),
    mass,
    type: 'text',
    q,
    options: null,
    answer,
  };
}

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * 15 topun her biri için kendi kütle kategorisinden (3, 4, 6, 8, 10)
 * daha önce görülmemiş sorulara öncelik vererek (Akıllı Torba) deste üretir.
 */
export function buildRoundDeck(catalog = null) {
  const source = catalog || getDefaultKutleCatalog();
  const defaults = getDefaultKutleCatalog();

  const massCounts = {};
  BALL_SEQUENCE.forEach((b) => {
    massCounts[b.mass] = (massCounts[b.mass] || 0) + 1;
  });

  const pools = {};
  const cursors = {};
  VALID_MASSES.forEach((m) => {
    const catList =
      Array.isArray(source[m]) && source[m].length > 0
        ? source[m]
        : defaults[m] || [];
    const needed = massCounts[m] || 1;
    const fresh = pickFreshQuestions(
      `kutle:${m}`,
      catList,
      needed,
      (q) => q?.id,
      { markSeen: false }
    );
    pools[m] = fresh.length > 0 ? fresh : shuffleArray(catList);
    cursors[m] = 0;
  });

  return BALL_SEQUENCE.map((ball) => {
    const list = pools[ball.mass];
    const picked = list[cursors[ball.mass] % list.length];
    cursors[ball.mass] += 1;
    return {
      ...picked,
      options: Array.isArray(picked.options)
        ? shuffleArray(picked.options)
        : null,
      ballIndex: ball.index,
      metal: ball.metal,
      mass: ball.mass,
    };
  });
}

/**
 * Öğrencinin verdiği cevabı kontrol eder (tek kelimelik sorularda yazım toleranslı).
 */
export function checkKutleAnswer(question, rawAnswer) {
  if (!question || rawAnswer == null) return false;
  const userFolded = foldTurkish(String(rawAnswer));
  const targetFolded = foldTurkish(String(question.answer));
  if (!userFolded || !targetFolded) return false;
  if (userFolded === targetFolded) return true;

  if (question.type === 'text') {
    const allowed =
      targetFolded.length >= 8 ? 2 : targetFolded.length >= 4 ? 1 : 0;
    if (allowed > 0 && damerauLevenshtein(userFolded, targetFolded) <= allowed) {
      return true;
    }
  }
  return false;
}

/**
 * Kefedeki topların toplam kütlesini hesaplar.
 */
export function sumPanMass(balls = []) {
  return balls.reduce((acc, b) => acc + (Number(b?.mass) || 0), 0);
}

/**
 * Tek kişilik modda her top sonrasında oyunun erken sona erip ermeyeceğini hesaplar.
 * Başarı şartı kesin olarak: toplam kütle > targetScore (ör. > 33, en az 34).
 */
export function evaluateSinglePlayerContinuation(
  currentBalls = [],
  remainingDeck = [],
  targetScore = 33
) {
  const currentMass = sumPanMass(currentBalls);
  const slotsUsed = currentBalls.length;
  const slotsLeft = Math.max(0, PAN_CAPACITY - slotsUsed);

  // 1) Kefe tamamen dolduysa (6/6) ve kütle <= 33 kaldıysa anında bitir
  if (slotsLeft === 0 && currentMass <= targetScore) {
    return {
      shouldEnd: true,
      reason: 'pan-full',
      currentMass,
      maxPossibleMass: currentMass,
    };
  }

  // 2) Piramitteki 15 topun tamamı oynandıysa normal oyun sonu
  if (!Array.isArray(remainingDeck) || remainingDeck.length === 0) {
    return {
      shouldEnd: true,
      reason: currentMass > targetScore ? 'completed-win' : 'completed-fail',
      currentMass,
      maxPossibleMass: currentMass,
    };
  }

  // 3) Kefede hala boş yer olsa bile kalan toplardan en yüksek kütleliler alındığında
  //    dahi 33'ün üzerine çıkılamıyorsa (maxPossibleMass <= 33) anında bitir
  const canTake = Math.min(slotsLeft, remainingDeck.length);
  const bestRemainingMass = remainingDeck
    .map((q) => Number(q?.mass) || 0)
    .sort((a, b) => b - a)
    .slice(0, canTake)
    .reduce((acc, m) => acc + m, 0);

  const maxPossibleMass = currentMass + bestRemainingMass;
  if (maxPossibleMass <= targetScore) {
    return {
      shouldEnd: true,
      reason: 'impossible',
      currentMass,
      maxPossibleMass,
    };
  }

  return {
    shouldEnd: false,
    reason: null,
    currentMass,
    maxPossibleMass,
  };
}

/**
 * 2 oyunculu modda doğru cevap ve yön seçimlerine göre topun gideceği hedefi belirler.
 */
export function resolveTwoPlayerDestination({
  p1Correct,
  p2Correct,
  p1Choice,
  p2Choice,
  p1PanCount,
  p2PanCount,
  p1Name = '1. Oyuncu',
  p2Name = '2. Oyuncu',
}) {
  if (!p1Correct && !p2Correct) {
    return {
      destination: 'out',
      reason: 'Kimse doğru cevap veremedi; top dışarı yuvarlandı!',
    };
  }

  if (p1Correct && !p2Correct) {
    const target = p1Choice || 'p1';
    const isFull =
      target === 'p1' ? p1PanCount >= PAN_CAPACITY : p2PanCount >= PAN_CAPACITY;
    if (isFull) {
      return {
        destination: 'out',
        reason: 'Seçilen kefe dolu olduğu için top dışarı yuvarlandı!',
      };
    }
    return {
      destination: target,
      reason:
        target === 'p1'
          ? `${p1Name} topu kendi kefesine aldı!`
          : `${p1Name} topu rakibinin kefesine gönderdi!`,
    };
  }

  if (!p1Correct && p2Correct) {
    const target = p2Choice || 'p2';
    const isFull =
      target === 'p1' ? p1PanCount >= PAN_CAPACITY : p2PanCount >= PAN_CAPACITY;
    if (isFull) {
      return {
        destination: 'out',
        reason: 'Seçilen kefe dolu olduğu için top dışarı yuvarlandı!',
      };
    }
    return {
      destination: target,
      reason:
        target === 'p2'
          ? `${p2Name} topu kendi kefesine aldı!`
          : `${p2Name} topu rakibinin kefesine gönderdi!`,
    };
  }

  if (!p1Choice || !p2Choice) {
    return {
      destination: 'out',
      reason: 'Süre doldu; kararsızlık nedeniyle top dışarı yuvarlandı!',
    };
  }

  if (p1Choice === 'p1' && p2Choice === 'p2') {
    return {
      destination: 'out',
      reason: 'İki oyuncu da topu kendi kefesine istedi! Top ortadan geçip gitti.',
    };
  }

  if (p1Choice === 'p2' && p2Choice === 'p1') {
    return {
      destination: 'out',
      reason: 'İki oyuncu da topu rakibine göndermek istedi! Top dışarı yuvarlandı.',
    };
  }

  const agreedTarget = p1Choice;
  const targetFull =
    agreedTarget === 'p1'
      ? p1PanCount >= PAN_CAPACITY
      : p2PanCount >= PAN_CAPACITY;

  if (targetFull) {
    return {
      destination: 'out',
      reason: 'Seçilen kefe dolu olduğu için top dışarı yuvarlandı!',
    };
  }

  const targetOwner = agreedTarget === 'p1' ? p1Name : p2Name;
  return {
    destination: agreedTarget,
    reason: `İki oyuncu da aynı yönü seçti! Top ${targetOwner} kefesine yerleşti.`,
  };
}
