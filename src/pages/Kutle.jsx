import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { onAuthStateChanged, signInAnonymously } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { auth, db, appId } from '../config/firebase.js';
import { ADMIN_EMAILS } from '../utils/gameUtils.js';
import {
  CHOICE_TIME_LIMIT,
  QUESTION_TIME_LIMIT,
  SINGLE_PLAYER_TARGET,
  VALID_MASSES,
} from '../data/kutleQuestions.js';
import {
  buildRoundDeck,
  checkKutleAnswer,
  createKutleQuestionId,
  generateKutleRoomCode,
  getDefaultKutleCatalog,
  getSavedPlayerName,
  getTabPlayerId,
  resolveTwoPlayerDestination,
  savePlayerName,
  sumPanMass,
} from '../utils/kutleUtils.js';
import { playKutleSfx } from '../utils/kutleSound.js';
import { markQuestionsSeen } from '../utils/questionHistory.js';
import TopPiramidi from '../components/kutle/TopPiramidi.jsx';
import DijitalBaskul from '../components/kutle/DijitalBaskul.jsx';
import SoruSahnesi from '../components/kutle/SoruSahnesi.jsx';
import YonSecici from '../components/kutle/YonSecici.jsx';
import YuvarlananTop from '../components/kutle/YuvarlananTop.jsx';
import KutleLobi from '../components/kutle/KutleLobi.jsx';
import KutleSonucModal from '../components/kutle/KutleSonucModal.jsx';
import KutleYoneticiModal from '../components/kutle/KutleYoneticiModal.jsx';
import KutleHizliSohbet from '../components/kutle/KutleHizliSohbet.jsx';
import './Kutle.css';

const KUTLE_ADMIN_EMAILS = ADMIN_EMAILS.map((e) => e.toLowerCase());
const LOCAL_KUTLE_CATALOG_KEY = 'kutle_catalog_v1';

function readLocalCatalog() {
  try {
    const raw = localStorage.getItem(LOCAL_KUTLE_CATALOG_KEY);
    if (!raw) return getDefaultKutleCatalog();
    const parsed = JSON.parse(raw);
    const defaults = getDefaultKutleCatalog();
    const merged = {};
    VALID_MASSES.forEach((m) => {
      merged[m] = Array.isArray(parsed?.[m]) ? parsed[m] : defaults[m];
    });
    return merged;
  } catch {
    return getDefaultKutleCatalog();
  }
}

function writeLocalCatalog(cat) {
  try {
    localStorage.setItem(LOCAL_KUTLE_CATALOG_KEY, JSON.stringify(cat));
  } catch {
    // Ignore quota errors
  }
}

async function ensureFirebaseAuth() {
  if (!auth) return;
  try {
    if (typeof auth.authStateReady === 'function') {
      await auth.authStateReady();
    }
    if (!auth.currentUser) {
      await signInAnonymously(auth);
    }
  } catch {
    // Continue even if anonymous auth is disabled
  }
}

export default function Kutle() {
  const [searchParams] = useSearchParams();
  const initialRoomParam = (searchParams.get('oda') || '').toUpperCase().slice(0, 6);

  const myTabId = useMemo(() => getTabPlayerId(), []);
  const [playerName, setPlayerName] = useState(
    () => getSavedPlayerName() || 'Oyuncu'
  );
  const [muted, setMuted] = useState(false);
  const mutedRef = useRef(muted);
  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

  // Mode: 'lobby' | 'single' | 'multi'
  const [mode, setMode] = useState('lobby');
  const [lobbyError, setLobbyError] = useState('');
  const [lobbyLoading, setLobbyLoading] = useState(false);

  // --- ADMIN & QUESTION CATALOG STATE ---
  const [catalog, setCatalog] = useState(() => readLocalCatalog());
  const catalogRef = useRef(catalog);
  useEffect(() => {
    catalogRef.current = catalog;
  }, [catalog]);

  const [isAdmin, setIsAdmin] = useState(false);
  const [adminUserEmail, setAdminUserEmail] = useState('');
  const [adminOpen, setAdminOpen] = useState(false);

  // --- SINGLE PLAYER STATE ---
  const [spRound, setSpRound] = useState(1);
  const [spDeck, setSpDeck] = useState([]);
  const [spBallIdx, setSpBallIdx] = useState(0);
  const [spPhase, setSpPhase] = useState('opening'); // 'opening' | 'question' | 'choosing' | 'rolling' | 'finished'
  const [spTimeLeft, setSpTimeLeft] = useState(QUESTION_TIME_LIMIT);
  const [spAnswer, setSpAnswer] = useState(null);
  const [spBalls, setSpBalls] = useState([]);
  const [spRoll, setSpRoll] = useState(null); // { destination, reason }

  // --- MULTIPLAYER ROOM STATE ---
  const [roomCode, setRoomCode] = useState('');
  const [myRole, setMyRole] = useState('p1'); // 'p1' | 'p2'
  const [room, setRoom] = useState(null);
  const [mpClockLeft, setMpClockLeft] = useState(QUESTION_TIME_LIMIT);

  // Impact animation counters for scale pans
  const [p1ImpactKey, setP1ImpactKey] = useState(0);
  const [p2ImpactKey, setP2ImpactKey] = useState(0);
  const prevCountsRef = useRef({ p1: 0, p2: 0, sp: 0 });

  useEffect(() => {
    const prevTitle = document.title;
    document.title = 'KÜTLE — Eğitici Oyunlar';
    return () => {
      document.title = prevTitle;
    };
  }, []);

  // Firebase Auth & Firestore Question Catalog listener
  useEffect(() => {
    let unsubAuth = () => {};
    let unsubCats = () => {};

    try {
      if (auth) {
        unsubAuth = onAuthStateChanged(auth, (user) => {
          const email = user?.email?.toLowerCase() || '';
          const allowed = Boolean(email && KUTLE_ADMIN_EMAILS.includes(email));
          setIsAdmin(allowed);
          setAdminUserEmail(allowed ? email : '');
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
          'kutle_categories'
        );
        unsubCats = onSnapshot(
          catsRef,
          (snapshot) => {
            if (snapshot.empty) return;
            setCatalog((prev) => {
              const next = { ...prev };
              snapshot.forEach((docSnap) => {
                const m = Number(docSnap.id);
                const data = docSnap.data();
                if (VALID_MASSES.includes(m) && Array.isArray(data?.items)) {
                  next[m] = data.items;
                }
              });
              writeLocalCatalog(next);
              return next;
            });
          },
          () => {}
        );
      }
    } catch {
      // Firestore unavailable
    }

    return () => {
      unsubAuth();
      unsubCats();
    };
  }, []);

  const handleNameChange = (val) => {
    setPlayerName(val);
    savePlayerName(val.trim());
  };

  // =========================================================================
  // 1. SINGLE-PLAYER ENGINE
  // =========================================================================
  const startSinglePlayer = useCallback(
    (nextRoundNum = 1) => {
      const deck = buildRoundDeck(catalogRef.current);
      setMode('single');
      setSpRound(nextRoundNum);
      setSpDeck(deck);
      setSpBallIdx(0);
      setSpBalls([]);
      setSpAnswer(null);
      setSpRoll(null);
      setSpTimeLeft(QUESTION_TIME_LIMIT);
      setSpPhase('opening');
      prevCountsRef.current.sp = 0;
      playKutleSfx('magicOpen', mutedRef.current);
    },
    []
  );

  // Opening -> Question timer in Single Player
  useEffect(() => {
    if (mode !== 'single' || spPhase !== 'opening') return undefined;
    const t = setTimeout(() => {
      setSpAnswer(null);
      setSpTimeLeft(QUESTION_TIME_LIMIT);
      setSpPhase('question');
    }, 1150);
    return () => clearTimeout(t);
  }, [mode, spPhase, spBallIdx]);

  const triggerSingleRoll = useCallback(
    (destination, reason) => {
      const currentQ = spDeck[spBallIdx];
      if (!currentQ) return;

      setSpRoll({ destination, reason });
      setSpPhase('rolling');
      playKutleSfx('roll', mutedRef.current, currentQ.mass);
    },
    [spBallIdx, spDeck]
  );

  // Question countdown in Single Player
  useEffect(() => {
    if (mode !== 'single' || spPhase !== 'question') return undefined;
    const interval = setInterval(() => {
      setSpTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          const currentQ = spDeck[spBallIdx];
          playKutleSfx('wrong', mutedRef.current);
          triggerSingleRoll(
            'single-out',
            `Süre doldu! Doğru cevap: ${currentQ?.answer || ''}`
          );
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [mode, spPhase, spBallIdx, spDeck, triggerSingleRoll]);

  // Rolling completion in Single Player
  useEffect(() => {
    if (mode !== 'single' || spPhase !== 'rolling' || !spRoll) return undefined;
    const currentQ = spDeck[spBallIdx];
    const t = setTimeout(() => {
      let nextBalls = spBalls;
      if (spRoll.destination === 'single-in' && currentQ) {
        nextBalls = [
          ...spBalls,
          {
            index: currentQ.ballIndex,
            metal: currentQ.metal,
            mass: currentQ.mass,
          },
        ];
        setSpBalls(nextBalls);
        setP1ImpactKey((k) => k + 1);
        playKutleSfx('land', mutedRef.current, currentQ.mass);
      } else {
        playKutleSfx('out', mutedRef.current);
      }

      const nextIdx = spBallIdx + 1;
      setSpRoll(null);
      if (nextIdx >= 15) {
        setSpPhase('finished');
        const finalMass = sumPanMass(nextBalls);
        playKutleSfx(
          finalMass >= SINGLE_PLAYER_TARGET ? 'win' : 'lose',
          mutedRef.current
        );
      } else {
        setSpBallIdx(nextIdx);
        setSpPhase('opening');
        playKutleSfx('magicOpen', mutedRef.current);
      }
    }, 1350);
    return () => clearTimeout(t);
  }, [mode, spPhase, spRoll, spBallIdx, spBalls, spDeck]);

  const handleSingleSubmitAnswer = (ans) => {
    if (spPhase !== 'question' || spAnswer !== null) return;
    const currentQ = spDeck[spBallIdx];
    if (!currentQ) return;

    setSpAnswer(ans);
    const isCorrect = checkKutleAnswer(currentQ, ans);
    if (isCorrect) {
      playKutleSfx('correct', mutedRef.current);
      setSpPhase('choosing');
    } else {
      playKutleSfx('wrong', mutedRef.current);
      triggerSingleRoll(
        'single-out',
        `Yanlış cevap! Doğru cevap: ${currentQ.answer}`
      );
    }
  };

  const handleSingleDirection = (dir) => {
    if (spPhase !== 'choosing') return;
    if (dir === 'take') {
      triggerSingleRoll('single-in', 'Top kefeye yerleşiyor!');
    } else {
      triggerSingleRoll('single-out', 'Top dışarı gönderildi!');
    }
  };

  // =========================================================================
  // 2. TWO-PLAYER ONLINE ENGINE (Firestore Real-Time Sync)
  // =========================================================================
  const handleCreateRoom = async () => {
    if (!db) {
      setLobbyError('Veritabanı bağlantısı kurulamadı.');
      return;
    }
    const cleanName = (playerName || '1. Oyuncu').trim() || '1. Oyuncu';
    setLobbyLoading(true);
    setLobbyError('');
    try {
      await ensureFirebaseAuth();
      const code = generateKutleRoomCode();
      const roomRef = doc(
        db,
        'artifacts',
        appId,
        'public',
        'data',
        'kutle_rooms',
        code
      );
      const roomDoc = {
        code,
        status: 'waiting',
        players: {
          p1: { id: myTabId, name: cleanName },
          p2: null,
        },
        deck: buildRoundDeck(catalogRef.current),
        ballIdx: 0,
        phase: 'opening',
        phaseStartedAt: Date.now(),
        answers: { p1: null, p2: null },
        choices: { p1: null, p2: null },
        rollResult: null,
        p1Balls: [],
        p2Balls: [],
        chatMessages: [],
        updatedAt: Date.now(),
      };
      await setDoc(roomRef, roomDoc);
      setMyRole('p1');
      setRoomCode(code);
      setRoom(roomDoc);
    } catch {
      setLobbyError('Lobi oluşturulamadı. İnternet bağlantınızı kontrol edin.');
    } finally {
      setLobbyLoading(false);
    }
  };

  const handleJoinRoom = async (rawCode) => {
    if (!db) {
      setLobbyError('Veritabanı bağlantısı kurulamadı.');
      return;
    }
    const code = rawCode.trim().toUpperCase();
    if (code.length < 4) {
      setLobbyError('Geçerli bir davet kodu girin.');
      return;
    }
    const cleanName = (playerName || '2. Oyuncu').trim() || '2. Oyuncu';
    setLobbyLoading(true);
    setLobbyError('');
    try {
      await ensureFirebaseAuth();
      const roomRef = doc(
        db,
        'artifacts',
        appId,
        'public',
        'data',
        'kutle_rooms',
        code
      );
      const snap = await getDoc(roomRef);
      if (!snap.exists()) {
        setLobbyError('Bu davet koduna ait aktif bir lobi bulunamadı.');
        setLobbyLoading(false);
        return;
      }
      const data = snap.data();
      if (data?.players?.p1?.id === myTabId) {
        setMyRole('p1');
        setRoomCode(code);
        setRoom(data);
        if (data.status === 'playing' || data.status === 'finished') {
          setMode('multi');
        }
        setLobbyLoading(false);
        return;
      }
      if (data?.players?.p2 && data.players.p2.id !== myTabId) {
        setLobbyError('Bu lobi şu anda dolu (2/2 oyuncu).');
        setLobbyLoading(false);
        return;
      }

      await updateDoc(roomRef, {
        'players.p2': { id: myTabId, name: cleanName },
        updatedAt: Date.now(),
      });
      setMyRole('p2');
      setRoomCode(code);
      if (data.status === 'playing' || data.status === 'finished') {
        setMode('multi');
      }
    } catch {
      setLobbyError('Lobiye katılırken hata oluştu.');
    } finally {
      setLobbyLoading(false);
    }
  };

  // Subscribe to active roomCode
  useEffect(() => {
    if (!roomCode || !db) return undefined;
    const roomRef = doc(
      db,
      'artifacts',
      appId,
      'public',
      'data',
      'kutle_rooms',
      roomCode
    );
    const unsub = onSnapshot(
      roomRef,
      (snap) => {
        if (!snap.exists()) return;
        const data = snap.data();
        setRoom(data);
        if (data.status === 'playing' || data.status === 'finished') {
          setMode('multi');
        } else if (data.status === 'waiting') {
          setMode('lobby');
        }
      },
      () => {}
    );
    return () => unsub();
  }, [roomCode]);

  // Sound & scale impact reaction on multiplayer room state changes
  const prevMpStateRef = useRef({ phase: '', ballIdx: -1 });
  useEffect(() => {
    if (mode !== 'multi' || !room) return;
    const prev = prevMpStateRef.current;
    const p1Len = room.p1Balls?.length || 0;
    const p2Len = room.p2Balls?.length || 0;

    if (p1Len > prevCountsRef.current.p1) {
      const last = room.p1Balls[p1Len - 1];
      setP1ImpactKey((k) => k + 1);
      playKutleSfx('land', mutedRef.current, last?.mass || 4);
    }
    if (p2Len > prevCountsRef.current.p2) {
      const last = room.p2Balls[p2Len - 1];
      setP2ImpactKey((k) => k + 1);
      playKutleSfx('land', mutedRef.current, last?.mass || 4);
    }
    prevCountsRef.current.p1 = p1Len;
    prevCountsRef.current.p2 = p2Len;

    if (room.phase !== prev.phase || room.ballIdx !== prev.ballIdx) {
      if (room.phase === 'opening') {
        playKutleSfx('magicOpen', mutedRef.current);
      } else if (room.phase === 'rolling') {
        const curQ = room.deck?.[room.ballIdx];
        playKutleSfx(
          room.rollResult?.destination === 'out' ? 'out' : 'roll',
          mutedRef.current,
          curQ?.mass || 3
        );
      } else if (room.phase === 'finished') {
        const m1 = sumPanMass(room.p1Balls || []);
        const m2 = sumPanMass(room.p2Balls || []);
        const myMass = myRole === 'p1' ? m1 : m2;
        const oppMass = myRole === 'p1' ? m2 : m1;
        playKutleSfx(myMass >= oppMass ? 'win' : 'lose', mutedRef.current);
      }
      prevMpStateRef.current = { phase: room.phase, ballIdx: room.ballIdx };
    }
  }, [mode, myRole, room]);

  // Local 1-second clock for multiplayer question / choice countdown display
  useEffect(() => {
    if (mode !== 'multi' || !room) return undefined;
    if (room.phase !== 'question' && room.phase !== 'choosing') {
      return undefined;
    }
    const limit =
      room.phase === 'question' ? QUESTION_TIME_LIMIT : CHOICE_TIME_LIMIT;
    const tick = () => {
      const elapsedSec = Math.floor(
        (Date.now() - (room.phaseStartedAt || Date.now())) / 1000
      );
      setMpClockLeft(Math.max(0, limit - elapsedSec));
    };
    tick();
    const id = setInterval(tick, 300);
    return () => clearInterval(id);
  }, [mode, room]);

  // Host (p1) authoritative phase transitions in Multiplayer
  useEffect(() => {
    if (mode !== 'multi' || !room || myRole !== 'p1' || !db || !roomCode) {
      return undefined;
    }
    const roomRef = doc(
      db,
      'artifacts',
      appId,
      'public',
      'data',
      'kutle_rooms',
      roomCode
    );
    const currentQ = room.deck?.[room.ballIdx];

    if (room.phase === 'opening') {
      const elapsed = Date.now() - (room.phaseStartedAt || Date.now());
      const wait = Math.max(80, 1150 - elapsed);
      const t = setTimeout(() => {
        updateDoc(roomRef, {
          phase: 'question',
          phaseStartedAt: Date.now(),
          updatedAt: Date.now(),
        }).catch(() => {});
      }, wait);
      return () => clearTimeout(t);
    }

    if (room.phase === 'question') {
      const bothAnswered =
        room.answers?.p1 !== null &&
        room.answers?.p1 !== undefined &&
        room.answers?.p2 !== null &&
        room.answers?.p2 !== undefined;

      const advanceFromQuestion = () => {
        const p1Ok = Boolean(room.answers?.p1?.correct);
        const p2Ok = Boolean(room.answers?.p2?.correct);
        if (!p1Ok && !p2Ok) {
          updateDoc(roomRef, {
            phase: 'rolling',
            rollResult: {
              destination: 'out',
              reason: `Kimse doğru bilemedi! (Cevap: ${currentQ?.answer || ''})`,
            },
            phaseStartedAt: Date.now(),
            updatedAt: Date.now(),
          }).catch(() => {});
        } else {
          updateDoc(roomRef, {
            phase: 'choosing',
            choices: { p1: null, p2: null },
            phaseStartedAt: Date.now(),
            updatedAt: Date.now(),
          }).catch(() => {});
        }
      };

      if (bothAnswered) {
        const t = setTimeout(advanceFromQuestion, 400);
        return () => clearTimeout(t);
      }

      const elapsed = Date.now() - (room.phaseStartedAt || Date.now());
      const remain = Math.max(100, QUESTION_TIME_LIMIT * 1000 - elapsed);
      const t = setTimeout(advanceFromQuestion, remain);
      return () => clearTimeout(t);
    }

    if (room.phase === 'choosing') {
      const p1Ok = Boolean(room.answers?.p1?.correct);
      const p2Ok = Boolean(room.answers?.p2?.correct);
      const p1Done = !p1Ok || Boolean(room.choices?.p1);
      const p2Done = !p2Ok || Boolean(room.choices?.p2);

      const advanceFromChoosing = () => {
        const resolution = resolveTwoPlayerDestination({
          p1Correct: p1Ok,
          p2Correct: p2Ok,
          p1Choice: room.choices?.p1 || null,
          p2Choice: room.choices?.p2 || null,
          p1PanCount: room.p1Balls?.length || 0,
          p2PanCount: room.p2Balls?.length || 0,
          p1Name: room.players?.p1?.name || '1. Oyuncu',
          p2Name: room.players?.p2?.name || '2. Oyuncu',
        });
        updateDoc(roomRef, {
          phase: 'rolling',
          rollResult: resolution,
          phaseStartedAt: Date.now(),
          updatedAt: Date.now(),
        }).catch(() => {});
      };

      if (p1Done && p2Done) {
        const t = setTimeout(advanceFromChoosing, 300);
        return () => clearTimeout(t);
      }

      const elapsed = Date.now() - (room.phaseStartedAt || Date.now());
      const remain = Math.max(100, CHOICE_TIME_LIMIT * 1000 - elapsed);
      const t = setTimeout(advanceFromChoosing, remain);
      return () => clearTimeout(t);
    }

    if (room.phase === 'rolling') {
      const elapsed = Date.now() - (room.phaseStartedAt || Date.now());
      const wait = Math.max(120, 1450 - elapsed);
      const t = setTimeout(() => {
        const dest = room.rollResult?.destination || 'out';
        const ballObj = currentQ
          ? {
              index: currentQ.ballIndex,
              metal: currentQ.metal,
              mass: currentQ.mass,
            }
          : null;

        const nextP1 =
          dest === 'p1' && ballObj
            ? [...(room.p1Balls || []), ballObj]
            : room.p1Balls || [];
        const nextP2 =
          dest === 'p2' && ballObj
            ? [...(room.p2Balls || []), ballObj]
            : room.p2Balls || [];

        const nextIdx = (room.ballIdx || 0) + 1;
        if (nextIdx >= 15) {
          updateDoc(roomRef, {
            p1Balls: nextP1,
            p2Balls: nextP2,
            phase: 'finished',
            status: 'finished',
            updatedAt: Date.now(),
          }).catch(() => {});
        } else {
          updateDoc(roomRef, {
            p1Balls: nextP1,
            p2Balls: nextP2,
            ballIdx: nextIdx,
            phase: 'opening',
            answers: { p1: null, p2: null },
            choices: { p1: null, p2: null },
            rollResult: null,
            phaseStartedAt: Date.now(),
            updatedAt: Date.now(),
          }).catch(() => {});
        }
      }, wait);
      return () => clearTimeout(t);
    }

    return undefined;
  }, [mode, myRole, room, roomCode]);

  const handleStartMultiGame = async () => {
    if (!db || !roomCode || myRole !== 'p1') return;
    prevCountsRef.current = { p1: 0, p2: 0, sp: 0 };
    const roomRef = doc(
      db,
      'artifacts',
      appId,
      'public',
      'data',
      'kutle_rooms',
      roomCode
    );
    await updateDoc(roomRef, {
      status: 'playing',
      deck: buildRoundDeck(catalogRef.current),
      ballIdx: 0,
      phase: 'opening',
      phaseStartedAt: Date.now(),
      answers: { p1: null, p2: null },
      choices: { p1: null, p2: null },
      rollResult: null,
      p1Balls: [],
      p2Balls: [],
      updatedAt: Date.now(),
    }).catch(() => {});
  };

  const handleMultiSubmitAnswer = async (ans) => {
    if (!db || !roomCode || !room || room.phase !== 'question') return;
    if (room.answers?.[myRole] !== null && room.answers?.[myRole] !== undefined) {
      return;
    }
    const curQ = room.deck?.[room.ballIdx];
    const correct = checkKutleAnswer(curQ, ans);
    playKutleSfx(correct ? 'correct' : 'wrong', mutedRef.current);

    const roomRef = doc(
      db,
      'artifacts',
      appId,
      'public',
      'data',
      'kutle_rooms',
      roomCode
    );
    await updateDoc(roomRef, {
      [`answers.${myRole}`]: { value: ans, correct },
      updatedAt: Date.now(),
    }).catch(() => {});
  };

  const handleMultiSelectDirection = async (targetKey) => {
    if (!db || !roomCode || !room || room.phase !== 'choosing') return;
    if (room.choices?.[myRole]) return;
    const roomRef = doc(
      db,
      'artifacts',
      appId,
      'public',
      'data',
      'kutle_rooms',
      roomCode
    );
    await updateDoc(roomRef, {
      [`choices.${myRole}`]: targetKey,
      updatedAt: Date.now(),
    }).catch(() => {});
  };

  const handleMultiRematch = async () => {
    if (!db || !roomCode) return;
    prevCountsRef.current = { p1: 0, p2: 0, sp: 0 };
    const roomRef = doc(
      db,
      'artifacts',
      appId,
      'public',
      'data',
      'kutle_rooms',
      roomCode
    );
    await updateDoc(roomRef, {
      status: 'playing',
      deck: buildRoundDeck(catalogRef.current),
      ballIdx: 0,
      phase: 'opening',
      phaseStartedAt: Date.now(),
      answers: { p1: null, p2: null },
      choices: { p1: null, p2: null },
      rollResult: null,
      p1Balls: [],
      p2Balls: [],
      updatedAt: Date.now(),
    }).catch(() => {});
  };

  const handleSendQuickMessage = async (text, isEmoji = false) => {
    if (!db || !roomCode || !room) return;
    const senderName =
      room.players?.[myRole]?.name ||
      (myRole === 'p1' ? '1. Oyuncu' : '2. Oyuncu');
    const newMsg = {
      id: `m-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
      senderRole: myRole,
      senderName,
      text,
      isEmoji,
      ts: Date.now(),
    };
    const nextChat = [...(room.chatMessages || []).slice(-11), newMsg];
    playKutleSfx('default', mutedRef.current);

    const roomRef = doc(
      db,
      'artifacts',
      appId,
      'public',
      'data',
      'kutle_rooms',
      roomCode
    );
    await updateDoc(roomRef, {
      chatMessages: nextChat,
      updatedAt: Date.now(),
    }).catch(() => {});
  };

  // =========================================================================
  // 3. ADMIN QUESTION DATABASE CRUD & BULK IMPORT
  // =========================================================================
  const persistCatalogMasses = useCallback(async (nextCatalog, touchedMasses) => {
    setCatalog(nextCatalog);
    catalogRef.current = nextCatalog;
    writeLocalCatalog(nextCatalog);

    let cloudOk = false;
    if (db) {
      try {
        await Promise.all(
          touchedMasses.map((m) =>
            setDoc(
              doc(
                db,
                'artifacts',
                appId,
                'public',
                'data',
                'kutle_categories',
                String(m)
              ),
              { items: nextCatalog[m] || [], updatedAt: Date.now() }
            )
          )
        );
        cloudOk = true;
      } catch {
        cloudOk = false;
      }
    }
    return { ok: true, cloud: cloudOk };
  }, []);

  const handleAdminSaveQuestion = useCallback(
    async ({ id, fromMass, toMass, type, q, options, answer }) => {
      const cur = catalogRef.current;
      const itemId = id || createKutleQuestionId(toMass);
      const questionObj = {
        id: itemId,
        mass: toMass,
        type,
        q,
        options: type === 'mcq' ? options : null,
        answer,
      };

      const nextCatalog = { ...cur };
      const touched = new Set([toMass]);

      if (id && fromMass !== toMass) {
        nextCatalog[fromMass] = (cur[fromMass] || []).filter(
          (x) => x.id !== id
        );
        nextCatalog[toMass] = [...(cur[toMass] || []), questionObj];
        touched.add(fromMass);
      } else {
        const list = cur[toMass] || [];
        const exists = list.some((x) => x.id === itemId);
        nextCatalog[toMass] = exists
          ? list.map((x) => (x.id === itemId ? questionObj : x))
          : [...list, questionObj];
      }

      return persistCatalogMasses(nextCatalog, Array.from(touched));
    },
    [persistCatalogMasses]
  );

  const handleAdminDeleteQuestions = useCallback(
    async (mass, idsToDelete) => {
      const idSet = new Set(idsToDelete);
      const cur = catalogRef.current;
      const nextCatalog = {
        ...cur,
        [mass]: (cur[mass] || []).filter((x) => !idSet.has(x.id)),
      };
      return persistCatalogMasses(nextCatalog, [mass]);
    },
    [persistCatalogMasses]
  );

  const handleAdminMoveQuestions = useCallback(
    async (idsToMove, fromMass, toMass) => {
      if (fromMass === toMass) return { ok: true };
      const idSet = new Set(idsToMove);
      const cur = catalogRef.current;
      const moving = (cur[fromMass] || [])
        .filter((x) => idSet.has(x.id))
        .map((x) => ({ ...x, mass: toMass }));
      const remaining = (cur[fromMass] || []).filter((x) => !idSet.has(x.id));

      const nextCatalog = {
        ...cur,
        [fromMass]: remaining,
        [toMass]: [...(cur[toMass] || []), ...moving],
      };
      return persistCatalogMasses(nextCatalog, [fromMass, toMass]);
    },
    [persistCatalogMasses]
  );

  const handleAdminBulkImport = useCallback(
    async (importedList) => {
      const cur = catalogRef.current;
      const nextCatalog = { ...cur };
      const touched = new Set();

      importedList.forEach((item) => {
        const m = item.mass;
        if (!VALID_MASSES.includes(m)) return;
        nextCatalog[m] = [...(nextCatalog[m] || []), item];
        touched.add(m);
      });

      return persistCatalogMasses(nextCatalog, Array.from(touched));
    },
    [persistCatalogMasses]
  );

  const handleAdminResetMass = useCallback(
    async (mass) => {
      const defaults = getDefaultKutleCatalog();
      const nextCatalog = {
        ...catalogRef.current,
        [mass]: defaults[mass] || [],
      };
      return persistCatalogMasses(nextCatalog, [mass]);
    },
    [persistCatalogMasses]
  );

  const handleLeaveToLobby = () => {
    setMode('lobby');
    setRoomCode('');
    setRoom(null);
    setLobbyError('');
  };

  // =========================================================================
  // RENDER
  // =========================================================================
  const isSingle = mode === 'single';
  const isMulti = mode === 'multi';

  const activeBallIdx = isSingle ? spBallIdx : room?.ballIdx || 0;
  const activePhase = isSingle ? spPhase : room?.phase || 'opening';
  const activeQuestion = isSingle
    ? spDeck[spBallIdx]
    : room?.deck?.[activeBallIdx];

  const p1Name = isSingle
    ? playerName || 'Oyuncu'
    : room?.players?.p1?.name || '1. Oyuncu';
  const p2Name = room?.players?.p2?.name || '2. Oyuncu';
  const p1Balls = isSingle ? spBalls : room?.p1Balls || [];
  const p2Balls = room?.p2Balls || [];

  const oppRole = myRole === 'p1' ? 'p2' : 'p1';
  const mySubmittedAnswer = isSingle
    ? spAnswer
    : room?.answers?.[myRole]?.value ?? null;
  const oppAnswered = isMulti
    ? room?.answers?.[oppRole] !== null && room?.answers?.[oppRole] !== undefined
    : false;

  const activeRoll = isSingle ? spRoll : room?.rollResult || null;

  // Ekrana gerçekten açılan soruları kalıcı soru geçmişine kaydet
  useEffect(() => {
    if (mode !== 'single' && mode !== 'multi') return;
    if (mode === 'multi' && room?.status !== 'playing') return;
    if (activePhase !== 'opening' && activePhase !== 'question') return;
    if (!activeQuestion?.id || !activeQuestion?.mass) return;

    const m = activeQuestion.mass;
    const poolIds = (catalogRef.current?.[m] || []).map((q) => q.id);
    const currentDeck = mode === 'single' ? spDeck : room?.deck || [];
    const keepIds = currentDeck
      .slice(0, activeBallIdx)
      .filter((q) => q?.mass === m && q?.id)
      .map((q) => q.id);

    markQuestionsSeen(`kutle:${m}`, activeQuestion.id, { poolIds, keepIds });
  }, [
    activeBallIdx,
    activePhase,
    activeQuestion?.id,
    activeQuestion?.mass,
    mode,
    room?.deck,
    room?.status,
    spDeck,
  ]);

  return (
    <div className="kutle-page">
      {/* Top Navigation Bar */}
      <header className="kt-topbar">
        <div className="kt-brand">
          <Link to="/" className="kt-back-link">
            ← Ana Sayfa
          </Link>
          <span className="kt-brand-title">⚖️ KÜTLE</span>
          {isSingle && <span className="kt-round-pill">Tur {spRound}</span>}
          {isMulti && roomCode && (
            <span className="kt-round-pill">Oda: {roomCode}</span>
          )}
        </div>

        <div className="kt-top-actions">
          {(isSingle || isMulti) && (
            <button
              type="button"
              className="kt-icon-btn text"
              onClick={handleLeaveToLobby}
            >
              Çıkış
            </button>
          )}
          <button
            type="button"
            className="kt-icon-btn"
            aria-label="Ses Aç/Kapat"
            onClick={() => setMuted((m) => !m)}
          >
            {muted ? '🔇' : '🔊'}
          </button>
        </div>
      </header>

      {mode === 'lobby' ? (
        <KutleLobi
          playerName={playerName}
          onPlayerNameChange={handleNameChange}
          initialJoinCode={initialRoomParam}
          waitingRoomCode={roomCode}
          roomPlayers={room?.players || null}
          isHost={myRole === 'p1'}
          lobbyError={lobbyError}
          lobbyLoading={lobbyLoading}
          onStartSingle={() => startSinglePlayer(1)}
          onCreateRoom={handleCreateRoom}
          onJoinRoom={handleJoinRoom}
          onStartMultiGame={handleStartMultiGame}
          onLeaveRoom={handleLeaveToLobby}
        />
      ) : (
        <main className="kt-arena">
          {/* ÜST BÖLÜM: 15 Metal Top Piramidi */}
          <section className="kt-upper-zone">
            <TopPiramidi
              currentBallIndex={activeBallIdx}
              phase={activePhase}
            />
          </section>

          {/* ORTA SAHNE: Açılma Animasyonu / Soru / Yön Seçimi / Yuvarlanma */}
          <section className="kt-middle-zone">
            {(activePhase === 'opening' || activePhase === 'question') && (
              <SoruSahnesi
                key={`q-${activeBallIdx}-${activePhase}`}
                phase={activePhase}
                question={activeQuestion}
                ballNumber={activeBallIdx + 1}
                timeLeft={isSingle ? spTimeLeft : mpClockLeft}
                mySubmittedAnswer={mySubmittedAnswer}
                opponentAnswered={oppAnswered}
                isMulti={isMulti}
                onSubmitAnswer={
                  isSingle ? handleSingleSubmitAnswer : handleMultiSubmitAnswer
                }
              />
            )}

            {activePhase === 'choosing' && (
              <YonSecici
                isSingle={isSingle}
                question={activeQuestion}
                choiceTimeLeft={mpClockLeft}
                myRole={myRole}
                myCorrect={
                  isSingle ? true : Boolean(room?.answers?.[myRole]?.correct)
                }
                oppCorrect={
                  isSingle ? false : Boolean(room?.answers?.[oppRole]?.correct)
                }
                myChoice={isSingle ? null : room?.choices?.[myRole] || null}
                p1Name={p1Name}
                p2Name={p2Name}
                p1Balls={p1Balls}
                p2Balls={p2Balls}
                onSelectDirection={
                  isSingle ? handleSingleDirection : handleMultiSelectDirection
                }
              />
            )}

            {activePhase === 'rolling' && activeRoll && (
              <YuvarlananTop
                ball={activeQuestion}
                destination={activeRoll.destination}
                reason={activeRoll.reason}
              />
            )}
          </section>

          {/* ALT BÖLÜM: Dijital Basküller ve 6 Kapasiteli Kefeler */}
          <section
            className={`kt-scales-zone ${isSingle ? 'single' : 'double'}`}
          >
            <DijitalBaskul
              title={p1Name}
              isMe={isSingle || myRole === 'p1'}
              isSingle={isSingle}
              targetScore={isSingle ? SINGLE_PLAYER_TARGET : null}
              balls={p1Balls}
              impactKey={p1ImpactKey}
              highlightTarget={
                activePhase === 'rolling' &&
                (activeRoll?.destination === 'p1' ||
                  activeRoll?.destination === 'single-in')
              }
            />

            {!isSingle && (
              <>
                <div className="kt-scales-gap" aria-hidden="true">
                  <span className="kt-gap-chute" />
                </div>

                <DijitalBaskul
                  title={p2Name}
                  isMe={myRole === 'p2'}
                  isSingle={false}
                  balls={p2Balls}
                  impactKey={p2ImpactKey}
                  highlightTarget={
                    activePhase === 'rolling' &&
                    activeRoll?.destination === 'p2'
                  }
                />
              </>
            )}
          </section>

          <KutleSonucModal
            isOpen={activePhase === 'finished'}
            isSingle={isSingle}
            roundNumber={spRound}
            targetScore={SINGLE_PLAYER_TARGET}
            p1Name={p1Name}
            p2Name={p2Name}
            p1Balls={p1Balls}
            p2Balls={p2Balls}
            myRole={myRole}
            onNextRound={() => startSinglePlayer(spRound + 1)}
            onReplay={() =>
              isSingle ? startSinglePlayer(spRound) : handleMultiRematch()
            }
            onBackToLobby={handleLeaveToLobby}
          />
        </main>
      )}

      {/* Sol Alt Köşe: 2 Oyunculu Minimal Hazır İleti & Emoji Penceresi */}
      {Boolean(roomCode && room) && (
        <KutleHizliSohbet
          messages={room?.chatMessages || []}
          myRole={myRole}
          onSendMessage={handleSendQuickMessage}
        />
      )}

      {/* Sağ Alt Köşe: Yönetici Kilit Simgesi */}
      <button
        type="button"
        className="kt-corner-fab lock"
        aria-label="Yönetici Paneli"
        title={isAdmin ? 'Yönetici Paneli' : 'Yönetici Girişi'}
        onClick={() => setAdminOpen(true)}
      >
        {isAdmin ? '🔓' : '🔒'}
      </button>

      <KutleYoneticiModal
        isOpen={adminOpen}
        isAdmin={isAdmin}
        adminUserEmail={adminUserEmail}
        adminEmails={KUTLE_ADMIN_EMAILS}
        catalog={catalog}
        onClose={() => setAdminOpen(false)}
        onSaveQuestion={handleAdminSaveQuestion}
        onDeleteQuestions={handleAdminDeleteQuestions}
        onMoveQuestions={handleAdminMoveQuestions}
        onBulkImportQuestions={handleAdminBulkImport}
        onResetMassCategory={handleAdminResetMass}
      />
    </div>
  );
}
