import {
  BALL_SEQUENCE,
  KUTLE_QUESTION_BANK,
  PAN_CAPACITY,
} from '../data/kutleQuestions';
import { damerauLevenshtein, foldTurkish } from './kadimDilUtils';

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

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * 15 topun her biri için zorluk kademesine (tier 1, 2, 3) uygun 15 soruluk deste üretir.
 */
export function buildRoundDeck() {
  const pools = {
    1: shuffleArray(KUTLE_QUESTION_BANK.filter((q) => q.tier === 1)),
    2: shuffleArray(KUTLE_QUESTION_BANK.filter((q) => q.tier === 2)),
    3: shuffleArray(KUTLE_QUESTION_BANK.filter((q) => q.tier === 3)),
  };
  const cursors = { 1: 0, 2: 0, 3: 0 };

  return BALL_SEQUENCE.map((ball) => {
    const list = pools[ball.tier];
    const picked = list[cursors[ball.tier] % list.length];
    cursors[ball.tier] += 1;
    return {
      ...picked,
      options: picked.options ? shuffleArray(picked.options) : null,
      ballIndex: ball.index,
      metal: ball.metal,
      mass: ball.mass,
    };
  });
}

/**
 * Öğrencinin verdiği cevabı kontrol eder (tek kelimelik sorularda 1 harf yazım toleranslı).
 */
export function checkKutleAnswer(question, rawAnswer) {
  if (!question || rawAnswer == null) return false;
  const userFolded = foldTurkish(String(rawAnswer));
  const targetFolded = foldTurkish(String(question.answer));
  if (!userFolded || !targetFolded) return false;
  if (userFolded === targetFolded) return true;

  if (question.type === 'text') {
    const allowed = targetFolded.length >= 8 ? 2 : targetFolded.length >= 4 ? 1 : 0;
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
 * 2 oyunculu modda doğru cevap ve yön seçimlerine göre topun gideceği hedefi belirler.
 * Dönüş: { destination: 'p1' | 'p2' | 'out', reason: string }
 *
 * Kurallar:
 * - İkisi de bilemezse -> 'out'
 * - Sadece biri bilirse -> bilen oyuncunun seçtiği kefe ('p1' veya 'p2'; doluysa 'out')
 * - İkisi de bilirse:
 *   - İkisi de kendi kefesini istediyse (p1->'p1', p2->'p2') -> 'out' (ortadan geçer gider)
 *   - İkisi de rakip kefeyi istediyse (p1->'p2', p2->'p1') -> 'out' (dışarı gider)
 *   - İkisi de AYNI kefeyi seçtiyse (p1===p2) -> o kefeye gider (yer varsa; doluysa 'out')
 */
export function resolveTwoPlayerDestination({
  p1Correct,
  p2Correct,
  p1Choice, // 'p1' | 'p2'
  p2Choice, // 'p1' | 'p2'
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

  // Her iki oyuncu da doğru bildi!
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

  // İkisi de aynı kefede uzlaştı (p1Choice === p2Choice)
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
