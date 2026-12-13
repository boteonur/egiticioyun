const HISTORY_STORAGE_KEY = 'egiticioyun_seen_history_v1';

function readHistoryStore() {
  try {
    if (typeof localStorage === 'undefined') return {};
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeHistoryStore(store) {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

function fisherYatesShuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Verilen havuz anahtarı (bucketKey) için daha önce sorulmuş soru kimliklerini
 * en eskiden en yeniye doğru sıralı dizi olarak döndürür.
 */
export function getSeenIds(bucketKey) {
  if (!bucketKey) return [];
  const store = readHistoryStore();
  const list = store[bucketKey];
  return Array.isArray(list) ? list : [];
}

/**
 * Bir veya birden fazla soruyu ilgili havuzda "görüldü" olarak kalıcı hafızaya kaydeder.
 * - options.poolIds verilirse: silinmiş eski ID'leri temizler ve havuzdaki tüm sorular
 *   daha önce görülmüşse (torba %100 dolmuşsa) yeni döngü için torbayı sıfırlayarak
 *   (options.keepIds içindeki mevcut maç sorularını koruyup) yeni soruyu kaydeder.
 */
export function markQuestionsSeen(bucketKey, ids, options = {}) {
  if (!bucketKey || ids == null) return;
  const { poolIds = null, keepIds = [] } = options;

  const incoming = (Array.isArray(ids) ? ids : [ids])
    .map((x) => (x == null ? '' : String(x).trim()))
    .filter(Boolean);
  if (incoming.length === 0) return;

  const validPoolSet =
    Array.isArray(poolIds) && poolIds.length > 0
      ? new Set(
          poolIds
            .filter((x) => x != null && String(x).trim() !== '')
            .map((x) => String(x).trim())
        )
      : null;

  const keepList = Array.from(
    new Set(
      (Array.isArray(keepIds) ? keepIds : [])
        .map((x) => (x == null ? '' : String(x).trim()))
        .filter((x) => Boolean(x) && (!validPoolSet || validPoolSet.has(x)))
    )
  );

  const store = readHistoryStore();
  let current = Array.isArray(store[bucketKey])
    ? store[bucketKey].map((x) => String(x))
    : [];

  if (validPoolSet && validPoolSet.size > 0) {
    current = current.filter((id) => validPoolSet.has(id));
  }

  const dedupIncoming = Array.from(new Set(incoming));

  for (const id of dedupIncoming) {
    if (current.length > 0 && current[current.length - 1] === id) {
      continue;
    }
    if (validPoolSet && validPoolSet.size > 0) {
      const seenSet = new Set(current);
      let allSeen = true;
      for (const pid of validPoolSet) {
        if (!seenSet.has(pid)) {
          allSeen = false;
          break;
        }
      }
      if (allSeen) {
        // Torba tamamen dolmuştu; yeni döngüyü başlat (bu maçta görülen keepIds korunur)
        current = [...keepList.filter((k) => k !== id), id];
        continue;
      }
    }
    current = [...current.filter((existingId) => existingId !== id), id];
  }

  store[bucketKey] = current;
  writeHistoryStore(store);
}

/**
 * Belirli bir havuzu (veya önek eşleşen havuzları) sıfırlar.
 */
export function clearQuestionHistory(bucketKeyOrPrefix = '') {
  if (!bucketKeyOrPrefix) {
    writeHistoryStore({});
    return;
  }
  const store = readHistoryStore();
  Object.keys(store).forEach((k) => {
    if (k === bucketKeyOrPrefix || k.startsWith(bucketKeyOrPrefix)) {
      delete store[k];
    }
  });
  writeHistoryStore(store);
}

/**
 * Akıllı Torba (Shuffle-Bag) Seçici:
 * 1. Önce kullanıcının bu tarayıcıda daha önce HİÇ görmediği soruları rastgele karıştırarak seçer.
 * 2. Görülmemiş sorular istenen adet (count) için yetmezse:
 *    - Önce kalan tüm görülmemiş soruları alır,
 *    - Torbayı sıfırlar ve eksik kalan adedi daha önce görülmüş sorular arasından
 *      EN ESKİ tarihte görülmüş olanlara öncelik vererek (son görülenlerle çakıştırmadan) tamamlar.
 * 3. options.markSeen === true ise seçilenleri anında kalıcı hafızaya işler;
 *    false ise soru ekrana gerçekten geldiğinde markQuestionsSeen çağrılabilir.
 */
export function pickFreshQuestions(
  bucketKey,
  items,
  count = 1,
  getId = (item) => item?.id,
  options = {}
) {
  const { markSeen = true, excludeIds = [] } = options;
  if (!Array.isArray(items) || items.length === 0 || count <= 0) {
    return [];
  }

  const excludeSet = new Set(
    (Array.isArray(excludeIds) ? excludeIds : []).map((x) => String(x))
  );

  // Geçerli kimliği olan adayları ayıkla (excludeIds çıkarılmış havuz)
  let pool = items.filter((item) => {
    const id = getId(item);
    return id != null && String(id).trim() !== '' && !excludeSet.has(String(id));
  });

  // Eğer excludeIds tüm havuzu boşalttıysa (ör. tek elemanlı havuz), tam havuza geri dön
  if (pool.length === 0) {
    pool = items.filter((item) => {
      const id = getId(item);
      return id != null && String(id).trim() !== '';
    });
  }
  if (pool.length === 0) return [];

  // Tam katalogdaki geçerli ID kümesi (silinmiş eski soru kayıtlarını temizlemek için)
  const allValidIds = new Set(
    items
      .map((it) => getId(it))
      .filter((id) => id != null && String(id).trim() !== '')
      .map((id) => String(id))
  );

  const store = readHistoryStore();
  const rawSeen = Array.isArray(store[bucketKey]) ? store[bucketKey] : [];
  const cleanSeen = rawSeen.filter((id) => allValidIds.has(String(id)));
  const seenSet = new Set(cleanSeen);

  // Havuzdaki elemanları tekil ID bazında grupla
  const unseen = fisherYatesShuffle(
    pool.filter((item) => !seenSet.has(String(getId(item))))
  );

  let chosen;
  let didWrapAround = false;

  if (unseen.length >= count) {
    chosen = unseen.slice(0, count);
  } else {
    // Önce kalan tüm görülmemişleri al
    chosen = [...unseen];
    didWrapAround = true;

    const chosenIdSet = new Set(chosen.map((it) => String(getId(it))));
    const needed = count - chosen.length;

    // Görülmüş adayları en eskiden en yeniye doğru sırala
    const seenRank = new Map();
    cleanSeen.forEach((id, idx) => seenRank.set(String(id), idx));

    const seenCandidates = pool
      .filter((it) => !chosenIdSet.has(String(getId(it))))
      .sort((a, b) => {
        const ra = seenRank.get(String(getId(a))) ?? 0;
        const rb = seenRank.get(String(getId(b))) ?? 0;
        return ra - rb;
      });

    if (seenCandidates.length > 0 && needed > 0) {
      // Son sorulan soruların hemen başa dönünce tekrar gelmemesi için,
      // havuz yeterince büyükse en son görülen kuyruk kısmını dışarıda bırakıp eski dilimi karıştır
      const avoidTail = Math.min(
        Math.max(1, count),
        Math.max(0, seenCandidates.length - needed)
      );
      const oldestWindow = seenCandidates.slice(
        0,
        seenCandidates.length - avoidTail
      );
      const pickedFromOldest = fisherYatesShuffle(oldestWindow).slice(0, needed);
      chosen.push(...pickedFromOldest);

      // Eğer havuz toplamda istenen count'tan bile küçükse döngüsel tamamla
      while (chosen.length < count && pool.length > 0) {
        const extra = fisherYatesShuffle(pool);
        for (let i = 0; i < extra.length && chosen.length < count; i += 1) {
          chosen.push(extra[i]);
        }
      }
    }
  }

  const chosenIds = chosen.map((it) => String(getId(it)));

  if (bucketKey && markSeen) {
    if (didWrapAround) {
      // Görülmemiş soru kalmadığı için yeni döngü torbasını başlat:
      // mevcut turda dışlanan aktif sorular (excludeIds) + yeni seçilenler
      const validExcluded = Array.from(excludeSet).filter((id) =>
        allValidIds.has(id)
      );
      store[bucketKey] = Array.from(
        new Set([...validExcluded, ...chosenIds])
      );
      writeHistoryStore(store);
    } else {
      const chosenIdSet = new Set(chosenIds);
      store[bucketKey] = [
        ...cleanSeen.filter((id) => !chosenIdSet.has(id)),
        ...Array.from(chosenIdSet),
      ];
      writeHistoryStore(store);
    }
  }

  return chosen;
}
