import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { onAuthStateChanged, signInAnonymously } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  setDoc,
} from 'firebase/firestore';
import { auth, db, appId } from '../config/firebase.js';
import { ADMIN_EMAILS } from '../utils/gameUtils.js';
import { TC, TL } from '../data/kadimDilData.js';
import {
  buildAllRings,
  buildSmartFreshRing,
  createQuestionId,
  foldTurkish,
  getDefaultCatalog,
  getNextQuestionIndex,
  matchKadimDilAnswer,
  sortCatalogItems,
  toTurkishTitleCase,
} from '../utils/kadimDilUtils.js';
import { playSfx } from '../utils/kadimDilSound.js';
import { markQuestionsSeen } from '../utils/questionHistory.js';
import HarfHalkasi from '../components/kadimDil/HarfHalkasi.jsx';
import CevapAlani from '../components/kadimDil/CevapAlani.jsx';
import KategoriSecici from '../components/kadimDil/KategoriSecici.jsx';
import TurSeciciSheet from '../components/kadimDil/TurSeciciSheet.jsx';
import MikrofonOnayModal from '../components/kadimDil/MikrofonOnayModal.jsx';
import OyunSonuModal from '../components/kadimDil/OyunSonuModal.jsx';
import HataBildirModal from '../components/kadimDil/HataBildirModal.jsx';
import SoruDuzenleModal from '../components/kadimDil/SoruDuzenleModal.jsx';
import YoneticiPanelModal from '../components/kadimDil/YoneticiPanelModal.jsx';
import KisayolRehberi from '../components/kadimDil/KisayolRehberi.jsx';
import './KadimDil.css';

const KADIM_DIL_ADMIN_EMAILS = ADMIN_EMAILS.map((email) =>
  email.toLowerCase()
);

const LOCAL_CATALOG_KEY = 'kadim_dil_catalog_v4';
const LOCAL_IMAGES_KEY = 'kadim_dil_images_v1';
const LOCAL_REPORTS_KEY = 'kadim_dil_reports_v1';
const QUESTION_INPUT_TIMEOUT_MS = 10000;
const IS_APPLE_PLATFORM =
  typeof navigator !== 'undefined' &&
  /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent || '');

function extractHintChar(word, position) {
  const cleaned =
    String(word || '').replace(
      /^[^a-zA-Z0-9çÇğĞıİöÖşŞüÜâîû]+|[^a-zA-Z0-9çÇğĞıİöÖşŞüÜâîû]+$/g,
      ''
    ) || String(word || '');
  const ch = position === 'end' ? cleaned.slice(-1) : cleaned.charAt(0);
  return ch.toLocaleUpperCase('tr');
}

function readLocalJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeLocalJson(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors
  }
}

export default function KadimDil() {
  const [cat, setCat] = useState('atasozu');
  const [roundIndex, setRoundIndex] = useState(-1);
  const [smartSeed, setSmartSeed] = useState(0);

  const [catalog, setCatalog] = useState(() =>
    readLocalJson(LOCAL_CATALOG_KEY, getDefaultCatalog())
  );
  const [imageMap, setImageMap] = useState(() =>
    readLocalJson(LOCAL_IMAGES_KEY, {})
  );

  const rings = useMemo(
    () => buildAllRings(catalog, imageMap),
    [catalog, imageMap]
  );
  const smartItems = useMemo(
    () => buildSmartFreshRing(cat, catalog, imageMap, smartSeed),
    [cat, catalog, imageMap, smartSeed]
  );
  const catRounds = useMemo(() => rings[cat] || [], [cat, rings]);
  const safeRoundIndex =
    roundIndex < 0
      ? -1
      : Math.min(roundIndex, Math.max(0, catRounds.length - 1));
  const items = useMemo(
    () => (safeRoundIndex < 0 ? smartItems : catRounds[safeRoundIndex] || []),
    [catRounds, safeRoundIndex, smartItems]
  );

  const [game, setGame] = useState(null);
  const [busy, setBusy] = useState(false);
  const [answerValue, setAnswerValue] = useState('');
  const [hintsByQuestion, setHintsByQuestion] = useState({});
  const [feedback, setFeedback] = useState(null);
  const [gameOver, setGameOver] = useState(false);
  const [reviewIndex, setReviewIndex] = useState(-1);
  const [reportingItem, setReportingItem] = useState(null);
  const [reports, setReports] = useState(() =>
    readLocalJson(LOCAL_REPORTS_KEY, [])
  );
  const [ringAnimKey, setRingAnimKey] = useState(0);

  const [muted, setMuted] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [sheetOriginX, setSheetOriginX] = useState(135);
  const [micModalOpen, setMicModalOpen] = useState(false);
  const [hasMic, setHasMic] = useState(false);
  const [micOn, setMicOn] = useState(false);
  const [hitKey, setHitKey] = useState('');
  const [viewportMetrics, setViewportMetrics] = useState(() => ({
    width: typeof window !== 'undefined' ? window.innerWidth : 1024,
    height:
      typeof window !== 'undefined'
        ? Math.round(window.visualViewport?.height || window.innerHeight)
        : 768,
    offsetTop:
      typeof window !== 'undefined'
        ? Math.round(window.visualViewport?.offsetTop || 0)
        : 0,
    keyboardOpen: false,
  }));

  const [toastMsg, setToastMsg] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminUserEmail, setAdminUserEmail] = useState('');
  const [adminPanelOpen, setAdminPanelOpen] = useState(false);
  const [adminMode, setAdminMode] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [editError, setEditError] = useState('');
  const [editSaving, setEditSaving] = useState(false);

  const inputRef = useRef(null);
  const gameRef = useRef(game);
  const busyRef = useRef(busy);
  const mutedRef = useRef(muted);
  const micOnRef = useRef(micOn);
  const answerRef = useRef(answerValue);
  const hintsRef = useRef(hintsByQuestion);
  const recRef = useRef(null);
  const vtRef = useRef(null);
  const timerRef = useRef(null);
  const advanceTimerRef = useRef(null);
  const toastTimerRef = useRef(null);
  const questionTimerRef = useRef(null);
  const hasStartedAnswerRef = useRef(false);
  const submitRef = useRef(null);
  const finishRef = useRef(null);
  const hintRef = useRef(null);
  const catRef = useRef(cat);
  const catalogRef = useRef(catalog);
  const seenInRunRef = useRef(new Set());

  useEffect(() => {
    gameRef.current = game;
    busyRef.current = busy;
    mutedRef.current = muted;
    micOnRef.current = micOn;
    answerRef.current = answerValue;
    hintsRef.current = hintsByQuestion;
    catRef.current = cat;
    catalogRef.current = catalog;
  }, [game, busy, muted, micOn, answerValue, hintsByQuestion, cat, catalog]);

  const sfx = useCallback((name) => {
    playSfx(name, mutedRef.current);
  }, []);

  const showToast = useCallback((msg) => {
    setToastMsg(msg);
    clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMsg(''), 3800);
  }, []);

  const stopSpeech = useCallback(() => {
    micOnRef.current = false;
    setMicOn(false);
    setHasMic(false);
    clearTimeout(vtRef.current);
    if (recRef.current) {
      try {
        recRef.current.onend = null;
        recRef.current.onresult = null;
        recRef.current.abort();
      } catch {
        // Ignore speech recognition abort errors
      }
      recRef.current = null;
    }
  }, []);

  const stopQuestionCountdown = useCallback(() => {
    if (questionTimerRef.current) {
      clearTimeout(questionTimerRef.current);
      questionTimerRef.current = null;
    }
  }, []);

  const markAnswerStarted = useCallback(() => {
    if (!hasStartedAnswerRef.current) {
      hasStartedAnswerRef.current = true;
      stopQuestionCountdown();
    }
  }, [stopQuestionCountdown]);

  const startQuestionCountdown = useCallback(() => {
    stopQuestionCountdown();
    hasStartedAnswerRef.current = false;

    questionTimerRef.current = setTimeout(() => {
      questionTimerRef.current = null;
      const curGame = gameRef.current;
      if (
        !curGame ||
        busyRef.current ||
        curGame.currentIndex < 0 ||
        hasStartedAnswerRef.current
      ) {
        return;
      }
      finishRef.current?.('pass');
    }, QUESTION_INPUT_TIMEOUT_MS);
  }, [stopQuestionCountdown]);

  const stopAll = useCallback(() => {
    clearInterval(timerRef.current);
    clearTimeout(advanceTimerRef.current);
    stopQuestionCountdown();
    stopSpeech();
    setGame(null);
    gameRef.current = null;
    setBusy(false);
    busyRef.current = false;
    setGameOver(false);
    setReviewIndex(-1);
    setReportingItem(null);
    setFeedback(null);
    setAnswerValue('');
    setHintsByQuestion({});
    hintsRef.current = {};
    hasStartedAnswerRef.current = false;
    seenInRunRef.current = new Set();
  }, [stopQuestionCountdown, stopSpeech]);

  const goHome = useCallback(
    (keepSheet = false) => {
      stopAll();
      if (!keepSheet) {
        setSheetOpen(false);
        setRoundIndex(-1);
        setSmartSeed((s) => s + 1);
      }
      setRingAnimKey((k) => k + 1);
    },
    [stopAll]
  );

  // Track visual viewport on mobile so virtual keyboard never hides boxes or buttons
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;

    let lastWidth = window.innerWidth;
    let maxHeightForWidth = Math.round(
      window.visualViewport?.height || window.innerHeight
    );

    const syncViewport = () => {
      const vv = window.visualViewport;
      const width = Math.round(vv?.width || window.innerWidth);
      const height = Math.round(vv?.height || window.innerHeight);
      const offsetTop = Math.round(vv?.offsetTop || 0);

      if (Math.abs(width - lastWidth) > 40) {
        lastWidth = width;
        maxHeightForWidth = height;
      } else if (height > maxHeightForWidth) {
        maxHeightForWidth = height;
      }

      const isMobileWidth = width <= 799;
      const heightDropped = maxHeightForWidth - height > 110;
      const keyboardOpen = isMobileWidth && (heightDropped || height < 560);

      setViewportMetrics((prev) => {
        if (
          prev.width === width &&
          prev.height === height &&
          prev.offsetTop === offsetTop &&
          prev.keyboardOpen === keyboardOpen
        ) {
          return prev;
        }
        return { width, height, offsetTop, keyboardOpen };
      });
    };

    syncViewport();

    const vv = window.visualViewport;
    window.addEventListener('resize', syncViewport);
    window.addEventListener('orientationchange', syncViewport);
    vv?.addEventListener('resize', syncViewport);
    vv?.addEventListener('scroll', syncViewport);

    return () => {
      window.removeEventListener('resize', syncViewport);
      window.removeEventListener('orientationchange', syncViewport);
      vv?.removeEventListener('resize', syncViewport);
      vv?.removeEventListener('scroll', syncViewport);
    };
  }, []);

  // Sync page title
  useEffect(() => {
    const prev = document.title;
    document.title = 'Kadim Dil — Eğitici Oyunlar';
    return () => {
      document.title = prev;
    };
  }, []);

  // Firebase Auth & Firestore real-time catalog/images listeners
  useEffect(() => {
    let unsubAuth = () => {};
    let unsubCats = () => {};
    let unsubImgs = () => {};

    try {
      if (auth) {
        unsubAuth = onAuthStateChanged(auth, (user) => {
          const email = user?.email?.toLowerCase() || '';
          const allowed = Boolean(email && KADIM_DIL_ADMIN_EMAILS.includes(email));
          setIsAdmin(allowed);
          setAdminUserEmail(allowed ? email : '');
          if (!allowed) {
            setAdminMode(false);
          }
        });
      }
    } catch {
      // Auth unavailable
    }

    try {
      if (db) {
        const catsRef = collection(
          db,
          'artifacts',
          appId,
          'public',
          'data',
          'kadim_dil_categories'
        );
        unsubCats = onSnapshot(
          catsRef,
          (snapshot) => {
            if (snapshot.empty) return;
            setCatalog((prev) => {
              const next = { ...prev };
              snapshot.forEach((docSnap) => {
                const data = docSnap.data();
                if (Array.isArray(data?.items)) {
                  next[docSnap.id] = sortCatalogItems(
                    data.items.map((it) => ({
                      ...it,
                      a: toTurkishTitleCase(it.a),
                    }))
                  );
                }
              });
              writeLocalJson(LOCAL_CATALOG_KEY, next);
              return next;
            });
          },
          () => {
            // Firestore read error; localStorage/default catalog stays active
          }
        );

        const imgsRef = collection(
          db,
          'artifacts',
          appId,
          'public',
          'data',
          'kadim_dil_images'
        );
        unsubImgs = onSnapshot(
          imgsRef,
          (snapshot) => {
            if (snapshot.empty) return;
            const nextImgs = {};
            snapshot.forEach((docSnap) => {
              const data = docSnap.data();
              if (data?.img) {
                nextImgs[docSnap.id] = data.img;
              }
            });
            setImageMap(nextImgs);
            writeLocalJson(LOCAL_IMAGES_KEY, nextImgs);
          },
          () => {
            // Firestore read error; localStorage images stay active
          }
        );
      }
    } catch {
      // Firestore unavailable
    }

    return () => {
      unsubAuth();
      unsubCats();
      unsubImgs();
    };
  }, []);

  // Subscribe to error reports when signed in as admin
  useEffect(() => {
    if (!isAdmin || !db) return undefined;

    const reportsRef = collection(
      db,
      'artifacts',
      appId,
      'public',
      'data',
      'kadim_dil_reports'
    );
    const unsub = onSnapshot(
      reportsRef,
      (snapshot) => {
        const list = [];
        snapshot.forEach((docSnap) => {
          list.push({ id: docSnap.id, ...docSnap.data() });
        });
        list.sort((x, y) => (y.createdAt || 0) - (x.createdAt || 0));
        setReports(list);
        writeLocalJson(LOCAL_REPORTS_KEY, list);
      },
      () => {
        // Keep local reports fallback on read error
      }
    );
    return () => unsub();
  }, [isAdmin]);

  useEffect(() => {
    return () => {
      clearInterval(timerRef.current);
      clearTimeout(advanceTimerRef.current);
      clearTimeout(toastTimerRef.current);
      stopQuestionCountdown();
      stopSpeech();
    };
  }, [stopQuestionCountdown, stopSpeech]);

  const endGame = useCallback(() => {
    clearInterval(timerRef.current);
    clearTimeout(advanceTimerRef.current);
    stopQuestionCountdown();
    stopSpeech();
    sfx('end');
    setBusy(true);
    busyRef.current = true;
    setReviewIndex(-1);
    setGame((prev) =>
      prev ? { ...prev, currentIndex: -1, ended: true } : prev
    );
    setGameOver(true);
  }, [sfx, stopQuestionCountdown, stopSpeech]);

  const moveToNextQuestion = useCallback(
    (nextGameState) => {
      const targetGame = nextGameState || gameRef.current;
      if (!targetGame) return;
      const nextIdx = getNextQuestionIndex(
        targetGame.statuses,
        targetGame.currentIndex
      );
      if (nextIdx < 0) {
        endGame();
        return;
      }

      const shownItem = targetGame.items[nextIdx];
      if (
        shownItem?.id &&
        shownItem?.h &&
        !seenInRunRef.current.has(shownItem.id)
      ) {
        seenInRunRef.current.add(shownItem.id);
        const activeCat = catRef.current;
        const poolIds = (catalogRef.current?.[activeCat] || [])
          .filter((it) => it?.h === shownItem.h && it?.id)
          .map((it) => it.id);
        markQuestionsSeen(
          `kadimdil:${activeCat}:${shownItem.h}`,
          shownItem.id,
          { poolIds }
        );
      }

      const updated = { ...targetGame, currentIndex: nextIdx };
      gameRef.current = updated;
      setGame(updated);
      setBusy(false);
      busyRef.current = false;
      setAnswerValue('');
      answerRef.current = '';
      setFeedback(null);

      if (targetGame.currentIndex >= 0 && micOnRef.current && recRef.current) {
        try {
          recRef.current.abort();
        } catch {
          // Restart handled by onend
        }
      }
      startQuestionCountdown();
      setTimeout(() => inputRef.current?.focus(), 0);
    },
    [endGame, startQuestionCountdown]
  );

  const finishQuestion = useCallback(
    (status) => {
      const curGame = gameRef.current;
      if (!curGame || busyRef.current || curGame.currentIndex < 0) return;

      stopQuestionCountdown();
      const updatedStatuses = [...curGame.statuses];
      updatedStatuses[curGame.currentIndex] = status;
      const updatedGame = { ...curGame, statuses: updatedStatuses };

      gameRef.current = updatedGame;
      setGame(updatedGame);
      setBusy(true);
      busyRef.current = true;

      sfx(status === 'ok' ? 'ok' : status === 'bad' ? 'bad' : 'pass');

      clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = setTimeout(
        () => moveToNextQuestion(updatedGame),
        status === 'bad' ? 2000 : status === 'ok' ? 800 : 350
      );
    },
    [moveToNextQuestion, sfx, stopQuestionCountdown]
  );

  const submitAnswer = useCallback(
    (overrideVal) => {
      const curGame = gameRef.current;
      if (!curGame || busyRef.current || curGame.currentIndex < 0) return;
      const item = curGame.items[curGame.currentIndex];
      const raw = typeof overrideVal === 'string' ? overrideVal : answerRef.current;
      if (!foldTurkish(raw)) return;

      const { matched, corrected } = matchKadimDilAnswer(raw, item.a);
      if (matched) {
        if (corrected) {
          setAnswerValue(item.a);
          answerRef.current = item.a;
          setFeedback({ type: 'ok', text: `Doğru! (${item.a})` });
        } else {
          setFeedback({ type: 'ok', text: 'Doğru!' });
        }
        finishQuestion('ok');
      } else {
        setFeedback({ type: 'bad', text: `Cevap: ${item.a}` });
        finishQuestion('bad');
      }
    },
    [finishQuestion]
  );

  const triggerHint = useCallback(() => {
    const curGame = gameRef.current;
    if (!curGame || busyRef.current || curGame.currentIndex < 0) return false;

    const qIdx = curGame.currentIndex;
    const item = curGame.items[qIdx];
    if (!item?.a) return false;

    const answerWords = item.a.split(' ');
    const currentHints = hintsRef.current[qIdx] || {};
    let nextQuestionHints;

    if (answerWords.length === 1) {
      if (currentHints[0]) return false;
      const char = extractHintChar(answerWords[0], 'end');
      if (!char) return false;
      nextQuestionHints = { ...currentHints, 0: { pos: 'end', char } };
    } else {
      const eligible = [];
      for (let idx = 1; idx < answerWords.length; idx += 1) {
        if (!currentHints[idx]) {
          eligible.push(idx);
        }
      }
      if (!eligible.length) return false;

      const userWords = answerRef.current.split(' ');
      const emptyEligible = eligible.filter(
        (idx) => !(userWords[idx] || '').trim()
      );
      const pool = emptyEligible.length ? emptyEligible : eligible;
      const chosenIdx = pool[Math.floor(Math.random() * pool.length)];
      const char = extractHintChar(answerWords[chosenIdx], 'start');
      if (!char) return false;
      nextQuestionHints = {
        ...currentHints,
        [chosenIdx]: { pos: 'start', char },
      };
    }

    const updatedHints = {
      ...hintsRef.current,
      [qIdx]: nextQuestionHints,
    };
    hintsRef.current = updatedHints;
    setHintsByQuestion(updatedHints);
    sfx('hint');

    if (!hasStartedAnswerRef.current) {
      startQuestionCountdown();
    }
    inputRef.current?.focus();
    return true;
  }, [sfx, startQuestionCountdown]);

  useEffect(() => {
    submitRef.current = submitAnswer;
    finishRef.current = finishQuestion;
    hintRef.current = triggerHint;
  }, [submitAnswer, finishQuestion, triggerHint]);

  const initSpeechRecognition = useCallback(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      setHasMic(false);
      setMicOn(false);
      micOnRef.current = false;
      return;
    }

    const rec = new SR();
    rec.lang = 'tr-TR';
    rec.continuous = true;
    rec.interimResults = true;

    rec.onresult = (e) => {
      const curGame = gameRef.current;
      if (!curGame || busyRef.current || curGame.currentIndex < 0) return;

      let transcript = '';
      for (let i = 0; i < e.results.length; i += 1) {
        transcript += `${e.results[i][0].transcript} `;
      }

      const item = curGame.items[curGame.currentIndex];
      const expectedWordsCount = item.a.split(' ').length;
      const clipped = transcript.trim().split(/\s+/).slice(0, expectedWordsCount).join(' ');
      if (clipped.trim().length > 0) {
        markAnswerStarted();
      }
      setAnswerValue(clipped);
      answerRef.current = clipped;

      clearTimeout(vtRef.current);
      const isFinal = Boolean(e.results[e.results.length - 1]?.isFinal);
      const canSubmitByCount =
        Boolean(clipped) && clipped.split(' ').length >= expectedWordsCount;
      const canSubmitByMatch =
        Boolean(clipped) && isFinal && matchKadimDilAnswer(clipped, item.a).matched;
      if (canSubmitByCount || canSubmitByMatch) {
        vtRef.current = setTimeout(() => {
          submitRef.current(clipped);
        }, isFinal ? 150 : 700);
      }
    };

    rec.onend = () => {
      if (micOnRef.current && gameRef.current) {
        try {
          rec.start();
        } catch {
          // Ignore already started error
        }
      }
    };

    try {
      rec.start();
      recRef.current = rec;
      micOnRef.current = true;
      setMicOn(true);
      setHasMic(true);
    } catch {
      recRef.current = null;
      micOnRef.current = false;
      setMicOn(false);
      setHasMic(false);
    }
  }, [markAnswerStarted]);

  const startGame = useCallback(
    async (withVoice) => {
      stopAll();
      setSheetOpen(false);

      if (withVoice && navigator.mediaDevices?.getUserMedia) {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          stream.getTracks().forEach((t) => t.stop());
          initSpeechRecognition();
        } catch {
          setMicOn(false);
          setHasMic(false);
          micOnRef.current = false;
        }
      }

      const roundItems = items;
      if (!roundItems.length) {
        showToast('Bu turda oynanacak soru bulunmuyor.');
        return;
      }

      const initialGame = {
        items: roundItems,
        statuses: roundItems.map(() => ''),
        currentIndex: -1,
        timeLeft: TL,
        ended: false,
      };

      sfx('start');
      gameRef.current = initialGame;
      setGame(initialGame);

      clearInterval(timerRef.current);
      timerRef.current = setInterval(() => {
        setGame((prev) => {
          if (!prev) return prev;
          const nextLeft = prev.timeLeft - 1;
          const nextState = { ...prev, timeLeft: nextLeft };
          gameRef.current = nextState;

          if (nextLeft <= 10 && nextLeft > 0) {
            sfx('tick');
          }
          if (nextLeft <= 0) {
            setTimeout(() => endGame(), 0);
          }
          return nextState;
        });
      }, 1000);

      moveToNextQuestion(initialGame);
    },
    [
      endGame,
      initSpeechRecognition,
      items,
      moveToNextQuestion,
      sfx,
      showToast,
      stopAll,
    ]
  );

  const toggleMic = useCallback(() => {
    const next = !micOnRef.current;
    micOnRef.current = next;
    setMicOn(next);
    if (recRef.current) {
      try {
        if (next) recRef.current.start();
        else recRef.current.abort();
      } catch {
        // Ignore recognition state transition errors
      }
    }
  }, []);

  // Keyboard shortcuts during gameplay
  useEffect(() => {
    const flashKey = (k) => {
      setHitKey(k);
      setTimeout(() => setHitKey((prev) => (prev === k ? '' : prev)), 160);
    };

    const hintKeyName = IS_APPLE_PLATFORM ? 'Meta' : 'Control';
    let hintModifierPending = false;

    const handleKeyDown = (e) => {
      const curGame = gameRef.current;
      if (!curGame || busyRef.current || curGame.currentIndex < 0) {
        hintModifierPending = false;
        return;
      }

      if (e.key === hintKeyName) {
        if (!e.repeat && !e.altKey && !e.shiftKey) {
          hintModifierPending = true;
        }
        return;
      }

      hintModifierPending = false;
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      const inp = inputRef.current;
      if (inp && document.activeElement !== inp) {
        inp.focus();
      }

      if (e.key === 'Enter') {
        e.preventDefault();
        flashKey('Enter');
        submitRef.current();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        flashKey('Escape');
        const words = answerRef.current.split(' ');
        if (words[words.length - 1] === '' && words.length > 1) {
          words.pop();
        }
        words[words.length - 1] = '';
        const nextVal = words.join(' ');
        setAnswerValue(nextVal);
        answerRef.current = nextVal;
      } else if (e.key === ' ') {
        e.preventDefault();
        flashKey(' ');
        const words = answerRef.current.split(' ');
        const expectedLen = curGame.items[curGame.currentIndex].a.split(' ').length;
        if (words[words.length - 1] !== '' && words.length < expectedLen) {
          const nextVal = `${answerRef.current} `;
          setAnswerValue(nextVal);
          answerRef.current = nextVal;
        }
      } else if (e.key === 'Tab') {
        e.preventDefault();
        flashKey('Tab');
        finishRef.current('pass');
      }
    };

    const handleKeyUp = (e) => {
      if (e.key === hintKeyName && hintModifierPending) {
        hintModifierPending = false;
        const curGame = gameRef.current;
        if (!curGame || busyRef.current || curGame.currentIndex < 0) return;
        flashKey('Hint');
        hintRef.current?.();
      }
    };

    const handleBlur = () => {
      hintModifierPending = false;
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleBlur);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleBlur);
    };
  }, []);

  const handleSelectCategory = (nextCat, rect) => {
    if (nextCat === cat && sheetOpen) {
      sfx('tab');
      setSheetOpen(false);
      return;
    }

    sfx('tab');
    if (nextCat !== cat) {
      setCat(nextCat);
      setRoundIndex(-1);
      setSmartSeed((s) => s + 1);
      stopAll();
      setRingAnimKey((k) => k + 1);
    }

    const sheetWidth = Math.min(window.innerWidth * 0.86, 270);
    const ox = rect.left + rect.width / 2 - (window.innerWidth - sheetWidth) / 2;
    setSheetOriginX(ox);
    setSheetOpen(true);
    sfx('open');
  };

  const handleSelectRound = (idx) => {
    setRoundIndex(idx);
    if (idx < 0) {
      setSmartSeed((s) => s + 1);
    }
    sfx('num');
    goHome(true);
    setTimeout(() => setSheetOpen(false), 600);
  };

  // --- ADMIN CRUD OPERATIONS ---
  const saveCatalogItem = useCallback(
    async (targetCat, payload) => {
      const itemId = payload.id || createQuestionId(targetCat);
      const currentList = Array.isArray(catalog[targetCat])
        ? catalog[targetCat]
        : [];

      const sanitizedItem = {
        id: itemId,
        h: payload.h,
        a: toTurkishTitleCase(payload.a),
        q: payload.q.trim(),
        a0: payload.a0 || toTurkishTitleCase(payload.a),
      };

      const exists = currentList.some((it) => it.id === itemId);
      const updatedList = sortCatalogItems(
        exists
          ? currentList.map((it) => (it.id === itemId ? sanitizedItem : it))
          : [...currentList, sanitizedItem]
      );

      const nextCatalog = { ...catalog, [targetCat]: updatedList };
      const nextImages = { ...imageMap };
      if (payload.img) {
        nextImages[itemId] = payload.img;
      } else {
        delete nextImages[itemId];
      }

      setCatalog(nextCatalog);
      setImageMap(nextImages);
      writeLocalJson(LOCAL_CATALOG_KEY, nextCatalog);
      writeLocalJson(LOCAL_IMAGES_KEY, nextImages);

      let cloudOk = false;
      if (db) {
        try {
          const catRef = doc(
            db,
            'artifacts',
            appId,
            'public',
            'data',
            'kadim_dil_categories',
            targetCat
          );
          await setDoc(catRef, {
            items: updatedList,
            updatedAt: Date.now(),
          });

          const imgRef = doc(
            db,
            'artifacts',
            appId,
            'public',
            'data',
            'kadim_dil_images',
            itemId
          );
          if (payload.img) {
            await setDoc(imgRef, { img: payload.img, updatedAt: Date.now() });
          } else {
            await deleteDoc(imgRef).catch(() => {});
          }
          cloudOk = true;
        } catch {
          cloudOk = false;
        }
      }

      return { ok: true, cloud: cloudOk };
    },
    [catalog, imageMap]
  );

  const deleteCatalogItem = useCallback(
    async (targetCat, itemId) => {
      const currentList = Array.isArray(catalog[targetCat])
        ? catalog[targetCat]
        : [];
      const updatedList = currentList.filter((it) => it.id !== itemId);
      const nextCatalog = { ...catalog, [targetCat]: updatedList };
      const nextImages = { ...imageMap };
      delete nextImages[itemId];

      setCatalog(nextCatalog);
      setImageMap(nextImages);
      writeLocalJson(LOCAL_CATALOG_KEY, nextCatalog);
      writeLocalJson(LOCAL_IMAGES_KEY, nextImages);

      let cloudOk = false;
      if (db) {
        try {
          const catRef = doc(
            db,
            'artifacts',
            appId,
            'public',
            'data',
            'kadim_dil_categories',
            targetCat
          );
          await setDoc(catRef, {
            items: updatedList,
            updatedAt: Date.now(),
          });
          await deleteDoc(
            doc(
              db,
              'artifacts',
              appId,
              'public',
              'data',
              'kadim_dil_images',
              itemId
            )
          ).catch(() => {});
          cloudOk = true;
        } catch {
          cloudOk = false;
        }
      }

      return { ok: true, cloud: cloudOk };
    },
    [catalog, imageMap]
  );

  const resetCatalogCategory = useCallback(
    async (targetCat) => {
      const defaults = getDefaultCatalog()[targetCat] || [];
      const nextCatalog = { ...catalog, [targetCat]: defaults };
      setCatalog(nextCatalog);
      writeLocalJson(LOCAL_CATALOG_KEY, nextCatalog);

      let cloudOk = false;
      if (db) {
        try {
          await setDoc(
            doc(
              db,
              'artifacts',
              appId,
              'public',
              'data',
              'kadim_dil_categories',
              targetCat
            ),
            { items: defaults, updatedAt: Date.now() }
          );
          cloudOk = true;
        } catch {
          cloudOk = false;
        }
      }

      return { ok: true, cloud: cloudOk };
    },
    [catalog]
  );

  const handleSaveRingQuickEdit = async ({ q, a, img }) => {
    if (!editingItem) return;
    const cleanQ = q.trim();
    const cleanA = a.trim();

    if (!cleanQ || !cleanA) {
      setEditError('Soru ve cevap boş olamaz.');
      return;
    }
    if (foldTurkish(cleanA).charAt(0) !== foldTurkish(editingItem.h)) {
      setEditError(`Cevap ${editingItem.h} harfiyle başlamalı.`);
      return;
    }

    setEditSaving(true);
    setEditError('');

    const res = await saveCatalogItem(cat, {
      id: editingItem.id,
      h: editingItem.h,
      q: cleanQ,
      a: cleanA,
      a0: editingItem.a0,
      img: img || '',
    });

    setEditSaving(false);
    setEditingItem(null);
    goHome(true);
    showToast(
      res.cloud
        ? 'Kaydedildi'
        : 'Yerel olarak kaydedildi (veritabanı yazma izni yok)'
    );
  };

  const submitQuestionReport = useCallback(
    async (item, message) => {
      const reportId = `rep-${Date.now().toString(36)}-${Math.random()
        .toString(36)
        .slice(2, 6)}`;
      const reportDoc = {
        id: reportId,
        cat,
        itemId: item.id,
        h: item.h,
        a: item.a,
        q: item.q,
        message: String(message || '').trim().slice(0, 300),
        createdAt: Date.now(),
      };

      setReports((prev) => {
        const next = [reportDoc, ...prev];
        writeLocalJson(LOCAL_REPORTS_KEY, next);
        return next;
      });

      if (db) {
        try {
          if (auth) {
            if (typeof auth.authStateReady === 'function') {
              await auth.authStateReady();
            }
            if (!auth.currentUser) {
              await signInAnonymously(auth);
            }
          }
          await setDoc(
            doc(
              db,
              'artifacts',
              appId,
              'public',
              'data',
              'kadim_dil_reports',
              reportId
            ),
            reportDoc
          );
        } catch {
          // Local storage report remains saved
        }
      }
    },
    [cat]
  );

  const dismissReport = useCallback(async (reportId) => {
    setReports((prev) => {
      const next = prev.filter((r) => r.id !== reportId);
      writeLocalJson(LOCAL_REPORTS_KEY, next);
      return next;
    });

    if (db) {
      try {
        await deleteDoc(
          doc(
            db,
            'artifacts',
            appId,
            'public',
            'data',
            'kadim_dil_reports',
            reportId
          )
        );
      } catch {
        // Local dismissal stays applied
      }
    }
  }, []);

  const isPlaying = Boolean(game && !game.ended);
  const reviewMode = Boolean(game && game.ended && !gameOver);
  const activeItems = game ? game.items : items;
  const activeStatuses = game ? game.statuses : [];
  const activeIndex = isPlaying
    ? game.currentIndex
    : reviewMode
    ? reviewIndex
    : -1;
  const currentItem =
    activeIndex >= 0 && game ? game.items[activeIndex] || null : null;
  const currentHints = useMemo(
    () => (activeIndex >= 0 ? hintsByQuestion[activeIndex] || {} : {}),
    [activeIndex, hintsByQuestion]
  );
  const canUseHint = useMemo(() => {
    if (!isPlaying || busy || !currentItem?.a) return false;
    const words = currentItem.a.split(' ');
    if (words.length === 1) {
      return !currentHints[0];
    }
    for (let idx = 1; idx < words.length; idx += 1) {
      if (!currentHints[idx]) return true;
    }
    return false;
  }, [busy, currentHints, currentItem, isPlaying]);

  const mobileFocusMode = Boolean(
    isPlaying && currentItem && viewportMetrics.keyboardOpen
  );
  const pageStyle = mobileFocusMode
    ? {
        '--th': TC[cat],
        '--kd-vvh': `${viewportMetrics.height}px`,
        '--kd-vvt': `${viewportMetrics.offsetTop}px`,
      }
    : { '--th': TC[cat] };

  return (
    <div
      className={`kadim-dil-page ${adminMode ? 'adm' : ''} ${
        mobileFocusMode ? 'mf-active' : ''
      }`.trim()}
      style={pageStyle}
      onClick={(e) => {
        if (!e.target.closest('#sheet, #tabs')) {
          setSheetOpen(false);
        }
        if (isPlaying && !e.target.closest('button, input, textarea, select, a')) {
          inputRef.current?.focus();
        }
      }}
    >
      <h1>Kadim Dil</h1>

      <Link to="/" className="kd-home-btn" aria-label="Ana Sayfaya Dön">
        ← Ana Sayfa
      </Link>

      <div className="top">
        <span id="tm">{game ? game.timeLeft : TL}</span>
        <span id="sc">
          {game ? `✔ ${game.statuses.filter((s) => s === 'ok').length}` : ''}
        </span>
        <button
          className="sec"
          id="mu"
          type="button"
          aria-label="Ses aç/kapat"
          onClick={() => setMuted((m) => !m)}
        >
          {muted ? '🔇' : '🔊'}
        </button>
      </div>

      <HarfHalkasi
        items={activeItems}
        statuses={activeStatuses}
        currentIndex={activeIndex}
        timeLeft={game ? game.timeLeft : TL}
        isPlaying={isPlaying}
        cat={cat}
        roundIndex={safeRoundIndex}
        ringAnimKey={ringAnimKey}
        adminMode={adminMode && isAdmin}
        reviewMode={reviewMode}
        mobileFocusMode={mobileFocusMode}
        muted={muted}
        onToggleMute={() => setMuted((m) => !m)}
        answerValue={answerValue}
        currentHints={currentHints}
        feedback={feedback}
        onFocusInput={() => inputRef.current?.focus()}
        onLetterClick={(it, idx) => {
          if (reviewMode) {
            setReviewIndex(idx);
            return;
          }
          setEditError('');
          setEditingItem(it);
        }}
        onReportItem={(it) => setReportingItem(it)}
      />

      <CevapAlani
        isPlaying={isPlaying}
        reviewMode={reviewMode}
        itemsLength={items.length}
        answerValue={answerValue}
        onAnswerChange={(val) => {
          setAnswerValue(val);
          if (val.trim().length > 0) {
            markAnswerStarted();
          }
        }}
        inputRef={inputRef}
        hasMic={hasMic}
        micOn={micOn}
        canUseHint={canUseHint}
        isApplePlatform={IS_APPLE_PLATFORM}
        onStartAskMic={() => {
          sfx('open');
          setMicModalOpen(true);
        }}
        onPass={() => finishQuestion('pass')}
        onHint={() => triggerHint()}
        onSubmit={() => submitAnswer()}
        onToggleMic={toggleMic}
        onReplay={() => goHome(false)}
        onShowSummary={() => setGameOver(true)}
      />

      <TurSeciciSheet
        isOpen={sheetOpen}
        cat={cat}
        roundCount={catRounds.length}
        selectedRound={safeRoundIndex}
        originX={sheetOriginX}
        onSelectRound={handleSelectRound}
      />

      <KategoriSecici
        cat={cat}
        rings={rings}
        onSelectCategory={handleSelectCategory}
      />

      <div id="toast" className={toastMsg ? 'show' : ''}>
        {toastMsg}
      </div>

      <button
        id="lk"
        type="button"
        aria-label="Yönetici Paneli"
        title={isAdmin ? 'Yönetici Paneli' : 'Yönetici Girişi'}
        onClick={() => setAdminPanelOpen(true)}
      >
        {isAdmin ? '🔓' : '🔒'}
        {isAdmin && reports.length > 0 && (
          <span className="kd-lk-dot" aria-label={`${reports.length} hata bildirimi`}>
            !
          </span>
        )}
      </button>

      <YoneticiPanelModal
        isOpen={adminPanelOpen}
        isAdmin={isAdmin}
        adminUserEmail={adminUserEmail}
        adminEmails={KADIM_DIL_ADMIN_EMAILS}
        catalog={catalog}
        imageMap={imageMap}
        reports={reports}
        activeCat={cat}
        ringEditMode={adminMode}
        onToggleRingEditMode={() => {
          const next = !adminMode;
          setAdminMode(next);
          if (next) {
            setAdminPanelOpen(false);
            showToast('Halka düzenleme açık: bir harfe tıklayıp düzenleyebilirsin');
          }
        }}
        onClose={() => setAdminPanelOpen(false)}
        onSaveItem={saveCatalogItem}
        onDeleteItem={deleteCatalogItem}
        onResetCategory={resetCatalogCategory}
        onDismissReport={dismissReport}
      />

      <SoruDuzenleModal
        key={editingItem ? `${cat}-${editingItem.id}` : 'closed'}
        item={editingItem}
        errorMsg={editError}
        saving={editSaving}
        onClose={() => {
          setEditingItem(null);
        }}
        onSave={handleSaveRingQuickEdit}
      />

      <MikrofonOnayModal
        isOpen={micModalOpen}
        onAccept={() => {
          sfx('num');
          setMicModalOpen(false);
          startGame(true);
        }}
        onDecline={() => {
          sfx('num');
          setMicModalOpen(false);
          startGame(false);
        }}
      />

      <KisayolRehberi hitKey={hitKey} isApplePlatform={IS_APPLE_PLATFORM} />

      <OyunSonuModal
        isOpen={gameOver}
        statuses={activeStatuses}
        onReplay={() => goHome(false)}
        onReview={() => setGameOver(false)}
      />

      <HataBildirModal
        key={reportingItem ? reportingItem.id : 'no-report'}
        item={reportingItem}
        onClose={() => setReportingItem(null)}
        onSubmit={submitQuestionReport}
      />
    </div>
  );
}
