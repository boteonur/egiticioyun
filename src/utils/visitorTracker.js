import { onAuthStateChanged, signInAnonymously } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  increment,
  onSnapshot,
  setDoc,
} from 'firebase/firestore';
import { auth, db, appId } from '../config/firebase.js';

const VISITOR_PERIODS_KEY = 'egiticioyun_visit_periods_v1';
const SESSION_ID_KEY = 'egiticioyun_active_session_v1';
const ONLINE_WINDOW_MS = 2 * 60 * 1000; // 2 dakika içinde aktif olanlar
const HEARTBEAT_INTERVAL_MS = 45 * 1000; // 45 saniyede bir nabız

function randomId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `v-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function getSessionId() {
  try {
    let id = sessionStorage.getItem(SESSION_ID_KEY);
    if (!id) {
      id = randomId();
      sessionStorage.setItem(SESSION_ID_KEY, id);
    }
    return id;
  } catch {
    return randomId();
  }
}

/**
 * Türkiye saat dilimine (Europe/Istanbul) göre günlük, haftalık (ISO), aylık ve yıllık anahtarlar üretir.
 */
export function getTurkeyPeriodKeys(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Istanbul',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);

  const map = {};
  parts.forEach((p) => {
    if (p.type !== 'literal') map[p.type] = p.value;
  });

  const year = Number(map.year);
  const month = Number(map.month);
  const day = Number(map.day);

  const dayKey = `${map.year}-${map.month}-${map.day}`;
  const monthKey = `${map.year}-${map.month}`;
  const yearKey = `${map.year}`;

  // ISO week calculation on UTC date constructed from Istanbul Y/M/D
  const utcDate = new Date(Date.UTC(year, month - 1, day));
  const isoDay = utcDate.getUTCDay() || 7; // Mon=1..Sun=7
  utcDate.setUTCDate(utcDate.getUTCDate() + 4 - isoDay);
  const isoYear = utcDate.getUTCFullYear();
  const yearStart = new Date(Date.UTC(isoYear, 0, 1));
  const weekNo = Math.ceil(((utcDate - yearStart) / 86400000 + 1) / 7);
  const weekKey = `${isoYear}-W${String(weekNo).padStart(2, '0')}`;

  return { dayKey, weekKey, monthKey, yearKey };
}

async function ensureAuthReady() {
  if (!auth) return false;
  try {
    if (typeof auth.authStateReady === 'function') {
      await auth.authStateReady();
    } else {
      await new Promise((resolve) => {
        const unsub = onAuthStateChanged(auth, () => {
          unsub();
          resolve();
        });
      });
    }
    if (!auth.currentUser) {
      await signInAnonymously(auth);
    }
    return Boolean(auth.currentUser);
  } catch {
    return Boolean(auth.currentUser);
  }
}

function readStoredPeriods() {
  try {
    const raw = localStorage.getItem(VISITOR_PERIODS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function writeStoredPeriods(periods) {
  try {
    localStorage.setItem(VISITOR_PERIODS_KEY, JSON.stringify(periods));
  } catch {
    // Ignore storage errors
  }
}

let hasTrackedThisLoad = false;

/**
 * Ziyaretçiyi günlük, haftalık, aylık ve yıllık tekil sayaçlara güvenli şekilde kaydeder.
 */
export async function trackSiteVisit() {
  if (hasTrackedThisLoad || !db) return;
  hasTrackedThisLoad = true;

  const { dayKey, weekKey, monthKey, yearKey } = getTurkeyPeriodKeys();
  const stored = readStoredPeriods();

  const needDay = stored.day !== dayKey;
  const needWeek = stored.week !== weekKey;
  const needMonth = stored.month !== monthKey;
  const needYear = stored.year !== yearKey;

  if (!needDay && !needWeek && !needMonth && !needYear) {
    return;
  }

  try {
    await ensureAuthReady();

    const payload = { updatedAt: Date.now() };
    if (needDay) payload.days = { [dayKey]: increment(1) };
    if (needWeek) payload.weeks = { [weekKey]: increment(1) };
    if (needMonth) payload.months = { [monthKey]: increment(1) };
    if (needYear) payload.years = { [yearKey]: increment(1) };

    const summaryRef = doc(
      db,
      'artifacts',
      appId,
      'public',
      'data',
      'site_visitor_stats',
      'summary'
    );
    await setDoc(summaryRef, payload, { merge: true });

    writeStoredPeriods({
      day: dayKey,
      week: weekKey,
      month: monthKey,
      year: yearKey,
    });
  } catch {
    hasTrackedThisLoad = false;
  }
}

/**
 * Aktif anlık ziyaretçi varlığını Firestore üzerinde güncel tutar.
 */
export function startActivePresence() {
  if (!db) return () => {};

  const sessionId = getSessionId();
  const presenceRef = doc(
    db,
    'artifacts',
    appId,
    'public',
    'data',
    'site_active_visitors',
    sessionId
  );

  let stopped = false;

  const ping = async () => {
    if (stopped) return;
    try {
      await ensureAuthReady();
      if (stopped) return;
      await setDoc(presenceRef, { lastSeen: Date.now() }, { merge: true });
    } catch {
      // Ignore transient network errors
    }
  };

  ping();
  const intervalId = setInterval(ping, HEARTBEAT_INTERVAL_MS);

  const handleVisibility = () => {
    if (document.visibilityState === 'visible') {
      ping();
    }
  };

  const handleUnload = () => {
    deleteDoc(presenceRef).catch(() => {});
  };

  document.addEventListener('visibilitychange', handleVisibility);
  window.addEventListener('pagehide', handleUnload);

  return () => {
    stopped = true;
    clearInterval(intervalId);
    document.removeEventListener('visibilitychange', handleVisibility);
    window.removeEventListener('pagehide', handleUnload);
    deleteDoc(presenceRef).catch(() => {});
  };
}

/**
 * Ziyaretçi istatistiklerini (anlık, günlük, haftalık, aylık, yıllık) canlı dinler.
 */
export function subscribeVisitorStats(onUpdate, onError) {
  if (!db) {
    onError?.(new Error('Veritabanı bağlantısı bulunamadı.'));
    return () => {};
  }

  let unsubSummary = () => {};
  let unsubActive = () => {};
  let cancelled = false;

  const state = {
    online: 1,
    daily: 0,
    weekly: 0,
    monthly: 0,
    yearly: 0,
    loading: true,
  };

  const emit = () => {
    if (!cancelled) {
      onUpdate({ ...state });
    }
  };

  (async () => {
    await ensureAuthReady();
    if (cancelled) return;

    const { dayKey, weekKey, monthKey, yearKey } = getTurkeyPeriodKeys();

    const summaryRef = doc(
      db,
      'artifacts',
      appId,
      'public',
      'data',
      'site_visitor_stats',
      'summary'
    );

    unsubSummary = onSnapshot(
      summaryRef,
      (snap) => {
        const data = snap.exists() ? snap.data() : {};
        state.daily = Number(data?.days?.[dayKey] || 0);
        state.weekly = Number(data?.weeks?.[weekKey] || 0);
        state.monthly = Number(data?.months?.[monthKey] || 0);
        state.yearly = Number(data?.years?.[yearKey] || 0);
        state.loading = false;
        emit();
      },
      (err) => {
        state.loading = false;
        onError?.(err);
      }
    );

    const activeRef = collection(
      db,
      'artifacts',
      appId,
      'public',
      'data',
      'site_active_visitors'
    );

    unsubActive = onSnapshot(
      activeRef,
      (snapshot) => {
        const now = Date.now();
        let activeCount = 0;
        snapshot.forEach((docSnap) => {
          const d = docSnap.data();
          const lastSeen = Number(d?.lastSeen || 0);
          if (now - lastSeen <= ONLINE_WINDOW_MS) {
            activeCount += 1;
          } else if (now - lastSeen > 15 * 60 * 1000) {
            // Eski oturum kayıtlarını sessizce temizle
            deleteDoc(docSnap.ref).catch(() => {});
          }
        });
        state.online = Math.max(1, activeCount);
        state.loading = false;
        emit();
      },
      (err) => {
        onError?.(err);
      }
    );
  })();

  return () => {
    cancelled = true;
    unsubSummary();
    unsubActive();
  };
}
