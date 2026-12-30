const TR_LOWER_MAP = {
  İ: 'i',
  I: 'ı',
  Ğ: 'ğ',
  Ü: 'ü',
  Ş: 'ş',
  Ö: 'ö',
  Ç: 'ç',
};

export function toTurkishLower(word) {
  if (!word) return '';
  let out = '';
  for (let i = 0; i < word.length; i += 1) {
    const ch = word[i];
    out += TR_LOWER_MAP[ch] || ch.toLowerCase();
  }
  return out;
}

const meaningCache = new Map();
const inflightMap = new Map();

export function getCachedWordMeaning(word) {
  const key = toTurkishLower(String(word || '').trim());
  if (!key) return null;
  return meaningCache.get(key) || null;
}

export async function fetchWordMeaning(word) {
  const displayWord = String(word || '').trim();
  const key = toTurkishLower(displayWord);
  if (!key) {
    return { ok: false, word: displayWord, type: '', meanings: [] };
  }

  const cached = meaningCache.get(key);
  if (cached) return cached;

  const existing = inflightMap.get(key);
  if (existing) return existing;

  const promise = (async () => {
    try {
      const url = `https://sozluk.gov.tr/gts?ara=${encodeURIComponent(key)}`;
      const res = await fetch(url);
      if (!res.ok) {
        throw new Error(`TDK HTTP ${res.status}`);
      }
      const data = await res.json();
      if (!Array.isArray(data) || data.length === 0 || !Array.isArray(data[0]?.anlamlarListe)) {
        const miss = { ok: false, word: displayWord, type: '', meanings: [] };
        meaningCache.set(key, miss);
        return miss;
      }

      const firstEntry = data[0];
      const list = firstEntry.anlamlarListe;
      const type = list[0]?.ozelliklerListe?.[0]?.tam_adi || '';
      const meanings = list
        .slice(0, 2)
        .map((item) => String(item?.anlam || '').trim())
        .filter(Boolean);

      const entry = {
        ok: meanings.length > 0,
        word: displayWord,
        type,
        meanings,
      };
      meaningCache.set(key, entry);
      return entry;
    } catch {
      const errEntry = { ok: false, word: displayWord, type: '', meanings: [], networkError: true };
      // Ağ hatasında kısa süreli belleğe alma yerine sonraki denemede tekrar denenebilsin
      return errEntry;
    } finally {
      inflightMap.delete(key);
    }
  })();

  inflightMap.set(key, promise);
  return promise;
}

export function prefetchWordMeaning(word) {
  if (!word) return;
  fetchWordMeaning(word).catch(() => {});
}
