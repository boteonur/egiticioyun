import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  HelpCircle,
  Home,
  Pause,
  Play,
  RotateCw,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  KARMA_EXCHANGE_COST,
  TURKISH_ALPHABET,
  VOWELS,
} from '../games/kelimeKupu/constants.js';
import {
  loadTurkishDictionary,
  toTurkishUpper,
} from '../games/kelimeKupu/dictionary.js';
import {
  fetchWordMeaning,
  getCachedWordMeaning,
  prefetchWordMeaning,
} from '../games/kelimeKupu/tdkMeaning.js';
import { KelimeKupuEngine } from '../games/kelimeKupu/KelimeKupuEngine.js';
import LettrisMascot from '../components/lettris/LettrisMascot.jsx';
import LettrisRankBar from '../components/lettris/LettrisRankBar.jsx';
import './KelimeKupu.css';

const HIGH_SCORE_KEY = 'kelime_kupu_high_score';
const VALID_LETTER_SET = new Set(TURKISH_ALPHABET);

const TITLE_ROW_LETTRIS = [
  { ch: 'L', bg: '#3b82f6' },
  { ch: 'E', bg: '#fb7185' },
  { ch: 'T', bg: '#10b981' },
  { ch: 'T', bg: '#06b6d4' },
  { ch: 'R', bg: '#8b5cf6' },
  { ch: 'İ', bg: '#f43f5e' },
  { ch: 'S', bg: '#f59e0b' },
];

function readHighScore() {
  try {
    const raw = localStorage.getItem(HIGH_SCORE_KEY);
    const parsed = Number(raw);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

function writeHighScore(score) {
  try {
    localStorage.setItem(HIGH_SCORE_KEY, String(score));
  } catch {
    // depolama kapalıysa yoksay
  }
}

function MiniNextBlock({ piece }) {
  if (!piece) return null;
  let maxC = 0;
  let maxR = 0;
  piece.cells.forEach((c) => {
    if (c.dc > maxC) maxC = c.dc;
    if (c.dr > maxR) maxR = c.dr;
  });
  const cols = maxC + 1;
  const rows = maxR + 1;
  const lookup = new Map();
  piece.cells.forEach((c) => {
    lookup.set(`${c.dr},${c.dc}`, c);
  });

  return (
    <div className="kk-stage-next" title={`Sıradaki: ${piece.name}`}>
      <span className="kk-stage-next-label">Sıradaki</span>
      <div
        className="kk-mini-grid"
        style={{
          gridTemplateColumns: `repeat(${cols}, 22px)`,
          gridTemplateRows: `repeat(${rows}, 22px)`,
        }}
      >
        {Array.from({ length: rows * cols }).map((_, idx) => {
          const r = Math.floor(idx / cols);
          const c = idx % cols;
          const cell = lookup.get(`${r},${c}`);
          if (!cell) {
            return <div key={idx} style={{ width: 22, height: 22 }} />;
          }
          return (
            <div
              key={idx}
              className="kk-mini-cell"
              style={{
                background: cell.isJoker
                  ? 'linear-gradient(160deg, #fde047 0%, #f59e0b 58%, #b45309 100%)'
                  : cell.color,
                borderTop: cell.isJoker
                  ? '1px solid #fffbeb'
                  : '1px solid rgba(255, 255, 255, 0.55)',
                borderLeft: '1px solid rgba(255, 255, 255, 0.35)',
                borderRight: '1px solid rgba(255, 255, 255, 0.35)',
                borderBottom: cell.isJoker
                  ? '3px solid #92400e'
                  : '3px solid rgba(15, 23, 42, 0.28)',
              }}
            >
              {cell.isJoker ? '★' : cell.letter}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function directionLabel(dir) {
  if (dir === 'H') return 'Yatay';
  if (dir === 'V') return 'Dikey';
  return 'Çapraz';
}

export default function KelimeKupu() {
  const hostRef = useRef(null);
  const stageRef = useRef(null);
  const engineRef = useRef(null);
  const chainTimerRef = useRef(null);
  const toastTimerRef = useRef(null);
  const jokerInputRef = useRef(null);
  const rulesRef = useRef(null);
  const controlsRef = useRef(null);
  const comboAcrobatRef = useRef(0);
  const hoveredWordKeyRef = useRef('');

  const [dictState, setDictState] = useState({
    loaded: false,
    count: 0,
    source: 'loading',
  });
  const [muted, setMuted] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null); // null | 'rules' | 'controls'
  const [highScore, setHighScore] = useState(() => readHighScore());
  const [popups, setPopups] = useState([]);
  const [chainWave, setChainWave] = useState(0);
  const [jokerModal, setJokerModal] = useState(null);
  const [jokerLetter, setJokerLetter] = useState('');
  const [toastMsg, setToastMsg] = useState('');
  const [mascotReaction, setMascotReaction] = useState(null);
  const [hoveredWord, setHoveredWord] = useState(null);
  const [reloadConfirmOpen, setReloadConfirmOpen] = useState(false);

  const [snapshot, setSnapshot] = useState({
    status: 'IDLE',
    score: 0,
    level: 1,
    wordsFoundCount: 0,
    bestChain: 0,
    longestWord: '',
    wordLog: [],
    nextQueue: [],
    hasJokerAvailable: false,
    rankJokers: 0,
    shuffleJokers: 0,
  });

  const showToast = useCallback((msg) => {
    setToastMsg(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMsg(''), 2200);
  }, []);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = 'Lettris — 3B Ahşap Kelime Oyunu';
    return () => {
      document.title = prevTitle;
    };
  }, []);

  // Açılır başlıkların dışına (sahnenin herhangi bir yerine) tıklandığında kapat
  useEffect(() => {
    if (!openDropdown) return undefined;
    const handleOutsideClick = (e) => {
      const target = e.target;
      const inRules = rulesRef.current && rulesRef.current.contains(target);
      const inControls = controlsRef.current && controlsRef.current.contains(target);
      if (!inRules && !inControls) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener('pointerdown', handleOutsideClick);
    return () => document.removeEventListener('pointerdown', handleOutsideClick);
  }, [openDropdown]);

  useEffect(() => {
    let active = true;
    loadTurkishDictionary().then((res) => {
      if (!active) return;
      setDictState({ loaded: true, count: res.count, source: res.source });
      if (engineRef.current) {
        engineRef.current.setDictionary(res.words);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const handleWordsScored = useCallback((newPopups, wave) => {
    if (newPopups && newPopups.length > 0) {
      setPopups((prev) => [...prev, ...newPopups]);
      setTimeout(() => {
        const ids = new Set(newPopups.map((p) => p.id));
        setPopups((prev) => prev.filter((p) => !ids.has(p.id)));
      }, 1450);

      // Anlamlarını önceden yükle (fare üzerine gelince anında açılsın)
      newPopups.forEach((p) => prefetchWordMeaning(p.word));

      // Sevimli maskot tepkisini belirle
      const maxLen = Math.max(...newPopups.map((p) => (p.word ? p.word.length : 0)));
      const nowId = Date.now() + Math.random();
      if (newPopups.length >= 2 || wave >= 2) {
        const isFlip = comboAcrobatRef.current % 2 === 0;
        comboAcrobatRef.current += 1;
        setMascotReaction({
          id: nowId,
          mood: isFlip ? 'flip' : 'handstand',
        });
      } else if (maxLen >= 4) {
        setMascotReaction({
          id: nowId,
          mood: 'confetti',
        });
      } else {
        const moods = ['clap', 'jump', 'oleyy'];
        setMascotReaction({
          id: nowId,
          mood: moods[Math.floor(Math.random() * moods.length)],
        });
      }
    }
    if (wave >= 2) {
      setChainWave(wave);
      if (chainTimerRef.current) clearTimeout(chainTimerRef.current);
      chainTimerRef.current = setTimeout(() => setChainWave(0), 1250);
    }
  }, []);

  const handleWordMouseEnter = (e, word) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const tooltipWidth = 264;
    const clampedLeft = Math.max(12, rect.left - tooltipWidth - 12);
    const clampedTop = Math.min(Math.max(16, rect.top), window.innerHeight - 170);

    hoveredWordKeyRef.current = word;
    const cached = getCachedWordMeaning(word);
    if (cached) {
      setHoveredWord({
        word,
        left: clampedLeft,
        top: clampedTop,
        loading: false,
        type: cached.type,
        meanings: cached.meanings,
        notFound: !cached.ok,
      });
      return;
    }

    setHoveredWord({
      word,
      left: clampedLeft,
      top: clampedTop,
      loading: true,
      type: '',
      meanings: [],
      notFound: false,
    });

    fetchWordMeaning(word).then((entry) => {
      if (hoveredWordKeyRef.current !== word) return;
      setHoveredWord((prev) => {
        if (!prev || prev.word !== word) return prev;
        return {
          ...prev,
          loading: false,
          type: entry.type,
          meanings: entry.meanings,
          notFound: !entry.ok,
          networkError: Boolean(entry.networkError),
        };
      });
    });
  };

  const handleWordMouseLeave = () => {
    hoveredWordKeyRef.current = '';
    setHoveredWord(null);
  };

  useEffect(() => {
    if (!hostRef.current) return undefined;
    const engine = new KelimeKupuEngine(hostRef.current, {
      onStateChange: (nextSnap) => {
        setSnapshot(nextSnap);
        setHighScore((prev) => {
          if (nextSnap.score > prev) {
            writeHighScore(nextSnap.score);
            return nextSnap.score;
          }
          return prev;
        });
      },
      onWordsScored: handleWordsScored,
      onRankUp: ({ title, gained }) => {
        setMascotReaction({
          id: Date.now() + Math.random(),
          mood: 'rankup',
          announcement: `${title} seviyesine ulaştığın için ${gained} adet joker kazandın! İstediğin bir harfe tıklayıp değiştirebilirsin.`,
        });
      },
      onJokerRequest: (target) => {
        setJokerLetter('');
        setJokerModal(target);
      },
    });
    engineRef.current = engine;

    loadTurkishDictionary().then((res) => {
      if (engineRef.current === engine) {
        engine.setDictionary(res.words);
      }
    });

    return () => {
      if (chainTimerRef.current) clearTimeout(chainTimerRef.current);
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      engine.dispose();
      engineRef.current = null;
    };
  }, [handleWordsScored]);

  useEffect(() => {
    if (jokerModal) {
      const id = setTimeout(() => jokerInputRef.current?.focus(), 40);
      return () => clearTimeout(id);
    }
    return undefined;
  }, [jokerModal]);

  useEffect(() => {
    if (engineRef.current) {
      engineRef.current.setMuted(muted);
    }
  }, [muted]);

  // Güncellenmiş Klavye Kontrolleri:
  // ← / → (A / D): Bloğu sağa–sola taşı
  // Boşluk: Şekil sabit kalır, küpler/harfler blok içinde saat yönünde yer değiştirir
  // ↓: Hızlı aşağı indir
  // ↑ (W): Harfleri saat yönünün tersinde yer değiştir
  // J: Joker küpü harf seç
  useEffect(() => {
    const onKeyDown = (e) => {
      if (jokerModal) {
        if (e.code === 'Escape') {
          e.preventDefault();
          engineRef.current?.cancelJokerPicker();
          setJokerModal(null);
          setJokerLetter('');
        }
        return;
      }

      if (showHelp) {
        if (e.code === 'Escape') {
          e.preventDefault();
          setShowHelp(false);
        }
        return;
      }

      const engine = engineRef.current;
      if (!engine) return;

      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) {
        e.preventDefault();
      }

      if (e.code === 'KeyP' || e.code === 'Escape') {
        if (!e.repeat) {
          if (openDropdown) {
            setOpenDropdown(null);
          } else {
            engine.togglePause();
          }
        }
        return;
      }

      if (engine.state !== 'FALLING') {
        return;
      }

      switch (e.code) {
        case 'ArrowLeft':
        case 'KeyA':
          engine.moveHorizontal(-1);
          break;
        case 'ArrowRight':
        case 'KeyD':
          engine.moveHorizontal(1);
          break;
        case 'Space':
          if (!e.repeat) engine.shiftLetters(true); // Şekil sabit, küpler saat yönünde yer değiştirir
          break;
        case 'ArrowDown':
          if (!e.repeat) engine.fastDrop();
          break;
        case 'ArrowUp':
        case 'KeyW':
          if (!e.repeat) engine.shiftLetters(false);
          break;
        case 'KeyJ':
          if (!e.repeat) {
            const opened = engine.openJokerPicker();
            if (!opened) {
              if (engine.rankJokers > 0) {
                showToast('Harf değiştirme jokerin hazır! Tahtada istediğin harfe tıkla.');
              } else {
                showToast('Tahtada henüz joker küpü yok');
              }
            }
          }
          break;
        case 'KeyK':
          if (!e.repeat && engine.shuffleJokers > 0) {
            const res = engine.activateKarmaShuffle();
            if (!res.ok && res.reason === 'too_few_cubes') {
              showToast('Karıştırmak için tahtada en az 2 harf küpü olmalı');
            }
          }
          break;
        case 'KeyS':
          engine.setSoftDrop(true);
          break;
        default:
          break;
      }
    };

    const onKeyUp = (e) => {
      if (e.code === 'KeyS' && engineRef.current) {
        engineRef.current.setSoftDrop(false);
      }
    };

    window.addEventListener('keydown', onKeyDown, { passive: false });
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [showHelp, jokerModal, openDropdown, showToast]);

  const handleJokerInputChange = (e) => {
    const val = e.target.value;
    if (!val) {
      setJokerLetter('');
      return;
    }
    const lastChar = val[val.length - 1];
    const upper = toTurkishUpper(lastChar);
    if (VALID_LETTER_SET.has(upper)) {
      setJokerLetter(upper);
    }
  };

  const handleJokerConfirm = (e) => {
    if (e) e.preventDefault();
    if (!jokerModal || !VALID_LETTER_SET.has(jokerLetter)) return;
    const ok = engineRef.current?.confirmJokerLetter(
      jokerModal.uid,
      jokerLetter,
      jokerModal.mode || 'star-joker',
    );
    if (ok) {
      setJokerModal(null);
      setJokerLetter('');
    }
  };

  const handleJokerCancel = () => {
    engineRef.current?.cancelJokerPicker();
    setJokerModal(null);
    setJokerLetter('');
  };

  const handleExchangeKarma = () => {
    const ok = engineRef.current?.exchangeForKarmaJoker();
    if (ok) {
      setMascotReaction({ id: Date.now() + Math.random(), mood: 'confetti' });
      showToast('1 adet Karma Jokeri kazandın! ✨');
    }
  };

  const handleUseKarma = () => {
    const res = engineRef.current?.activateKarmaShuffle();
    if (res && !res.ok && res.reason === 'too_few_cubes') {
      showToast('Karıştırmak için tahtada en az 2 harf küpü olmalı');
    }
  };

  const handleOpenJoker = () => {
    const opened = engineRef.current?.openJokerPicker();
    if (!opened) showToast('Tahtada henüz joker küpü yok');
  };

  // Oyun devam ederken tarayıcıdan yanlışlıkla yenilemeyi (pull-to-refresh vb.) engelle
  useEffect(() => {
    const isActiveGame = snapshot.status !== 'IDLE' && snapshot.status !== 'GAME_OVER';
    if (!isActiveGame) return undefined;

    const handleBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [snapshot.status]);

  // Sayfanın en üstünden aşırı aşağı çekilirse Türkçe yenileme onay penceresi göster
  useEffect(() => {
    let pullStartY = null;
    let pullStartX = null;
    let triggered = false;

    const onDocTouchStart = (e) => {
      if (e.touches.length !== 1) return;
      if (hostRef.current && hostRef.current.contains(e.target)) {
        pullStartY = null;
        return;
      }
      if (window.scrollY <= 2) {
        pullStartY = e.touches[0].clientY;
        pullStartX = e.touches[0].clientX;
        triggered = false;
      } else {
        pullStartY = null;
      }
    };

    const onDocTouchMove = (e) => {
      if (pullStartY === null || triggered || e.touches.length !== 1) return;
      const engine = engineRef.current;
      if (!engine || engine.state === 'IDLE' || engine.state === 'GAME_OVER') return;
      if (window.scrollY > 2) return;

      const dy = e.touches[0].clientY - pullStartY;
      const dx = Math.abs(e.touches[0].clientX - pullStartX);
      if (dy > 130 && dy > dx * 1.6) {
        e.preventDefault();
        triggered = true;
        if (engine.state === 'FALLING' || engine.state === 'FAST_DROPPING') {
          engine.togglePause();
        }
        setReloadConfirmOpen(true);
      }
    };

    const onDocTouchEnd = () => {
      pullStartY = null;
      pullStartX = null;
      triggered = false;
    };

    document.addEventListener('touchstart', onDocTouchStart, { passive: true });
    document.addEventListener('touchmove', onDocTouchMove, { passive: false });
    document.addEventListener('touchend', onDocTouchEnd);
    document.addEventListener('touchcancel', onDocTouchEnd);
    return () => {
      document.removeEventListener('touchstart', onDocTouchStart);
      document.removeEventListener('touchmove', onDocTouchMove);
      document.removeEventListener('touchend', onDocTouchEnd);
      document.removeEventListener('touchcancel', onDocTouchEnd);
    };
  }, []);

  // Oyun alanı dokunmatik hareketleri: sağa/sola kaydır, aşağı çek, tıkla (küp değiştir / döndür)
  useEffect(() => {
    const el = hostRef.current;
    if (!el) return undefined;

    let startX = 0;
    let startY = 0;
    let lastStepX = 0;
    let didMove = false;
    let didDrop = false;
    let tracking = false;
    let gestureLock = null; // null | 'scroll' | 'horizontal' | 'down'
    const LOCK_PX = 10;
    const STEP_PX = 28;
    const DROP_PX = 42;
    const TAP_SLOP = 14;

    const onTouchStart = (e) => {
      const engine = engineRef.current;
      if (!engine || engine.state !== 'FALLING' || e.touches.length !== 1) {
        tracking = false;
        gestureLock = null;
        return;
      }
      const t = e.touches[0];
      startX = t.clientX;
      startY = t.clientY;
      lastStepX = t.clientX;
      didMove = false;
      didDrop = false;
      gestureLock = null;
      tracking = true;
    };

    const onTouchMove = (e) => {
      if (!tracking || e.touches.length !== 1) return;
      const engine = engineRef.current;
      if (!engine || engine.state !== 'FALLING') return;

      const t = e.touches[0];
      const totalDx = t.clientX - startX;
      const totalDy = t.clientY - startY;

      // Yukarı kaydırma zaten sayfa kaydırması olarak kilitlendiyse tarayıcıya bırak
      if (gestureLock === 'scroll') return;

      if (gestureLock === null) {
        if (Math.hypot(totalDx, totalDy) < LOCK_PX) return;
        if (totalDy < -LOCK_PX && Math.abs(totalDy) > Math.abs(totalDx) * 1.15) {
          // Yukarı kaydırma -> sayfanın alt kısımlarını görmek için doğal kaydırma
          gestureLock = 'scroll';
          return;
        }
        if (totalDy > LOCK_PX && totalDy > Math.abs(totalDx) * 1.15) {
          gestureLock = 'down';
        } else {
          gestureLock = 'horizontal';
        }
      }

      // Yatay veya aşağı oyun hareketinde tarayıcı kaydırmasını / yenilemesini engelle
      e.preventDefault();

      if (gestureLock === 'down') {
        if (!didDrop && totalDy >= DROP_PX) {
          didDrop = true;
          engine.fastDrop();
        }
        return;
      }

      if (gestureLock === 'horizontal' && !didDrop) {
        const deltaX = t.clientX - lastStepX;
        if (Math.abs(deltaX) >= STEP_PX) {
          const steps = Math.trunc(deltaX / STEP_PX);
          const dir = steps > 0 ? 1 : -1;
          for (let i = 0; i < Math.abs(steps); i += 1) {
            engine.moveHorizontal(dir);
          }
          lastStepX += steps * STEP_PX;
          didMove = true;
        }
      }
    };

    const onTouchEnd = (e) => {
      if (!tracking) return;
      const wasUnlocked = gestureLock === null;
      tracking = false;
      gestureLock = null;
      if (wasUnlocked && !didMove && !didDrop && e.changedTouches.length > 0) {
        const t = e.changedTouches[0];
        const dist = Math.hypot(t.clientX - startX, t.clientY - startY);
        if (dist < TAP_SLOP) {
          engineRef.current?.handleTouchTap(t.clientX, t.clientY);
        }
      }
    };

    const onTouchCancel = () => {
      tracking = false;
      gestureLock = null;
    };

    el.addEventListener('touchstart', onTouchStart, { passive: true });
    el.addEventListener('touchmove', onTouchMove, { passive: false });
    el.addEventListener('touchend', onTouchEnd);
    el.addEventListener('touchcancel', onTouchCancel);
    return () => {
      el.removeEventListener('touchstart', onTouchStart);
      el.removeEventListener('touchmove', onTouchMove);
      el.removeEventListener('touchend', onTouchEnd);
      el.removeEventListener('touchcancel', onTouchCancel);
    };
  }, []);

  const handleCancelReload = () => {
    setReloadConfirmOpen(false);
    if (engineRef.current?.state === 'PAUSED') {
      engineRef.current.togglePause();
    }
  };

  const handleConfirmReload = () => {
    window.location.reload();
  };

  const handleStageMouseMove = (e) => {
    if (!stageRef.current || !engineRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    engineRef.current.setPointerParallax(nx, ny);
  };

  const handleStageMouseLeave = () => {
    engineRef.current?.setPointerParallax(0, 0);
  };

  const handleStart = () => {
    setPopups([]);
    setChainWave(0);
    setJokerModal(null);
    setJokerLetter('');
    setOpenDropdown(null);
    engineRef.current?.startNewGame();
  };

  const handlePauseToggle = () => {
    setOpenDropdown(null);
    engineRef.current?.togglePause();
  };

  const isIdle = snapshot.status === 'IDLE';
  const isPaused = snapshot.status === 'PAUSED';
  const isGameOver = snapshot.status === 'GAME_OVER';
  const isFalling = snapshot.status === 'FALLING';
  const nextPiece = snapshot.nextQueue.length > 0 ? snapshot.nextQueue[0] : null;

  return (
    <div className="kk-page">
      <header className="kk-header">
        <div className="kk-brand">
          <Link to="/" className="kk-icon-btn" title="Ana Sayfa">
            <Home size={16} />
            <span>Ana Sayfa</span>
          </Link>
          <h1 className="kk-title">LETTRIS</h1>
          <div className={`kk-dict-badge ${dictState.loaded ? '' : 'loading'}`}>
            {dictState.loaded
              ? `${dictState.count.toLocaleString('tr-TR')} ${dictState.source === 'tdk' ? 'TDK' : 'Yerel'} Kelime`
              : 'Sözlük yükleniyor...'}
          </div>
        </div>

        <div className="kk-header-actions">
          <button
            type="button"
            className="kk-icon-btn"
            onClick={() => {
              setOpenDropdown(null);
              setShowHelp(true);
            }}
            title="Nasıl Oynanır?"
          >
            <HelpCircle size={16} />
            <span>Yardım</span>
          </button>
          <button
            type="button"
            className="kk-icon-btn"
            onClick={handlePauseToggle}
            disabled={isIdle || isGameOver}
            title="Duraklat (P)"
          >
            {isPaused ? <Play size={16} /> : <Pause size={16} />}
            <span>{isPaused ? 'Devam' : 'Duraklat'}</span>
          </button>
          <button
            type="button"
            className="kk-icon-btn"
            onClick={() => setMuted((m) => !m)}
            title={muted ? 'Sesi Aç' : 'Sesi Kapat'}
          >
            {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
          </button>
        </div>
      </header>

      <main className="kk-main">
        {/* Sol Panel: Oyun Özeti + Açılır Başlıklar */}
        <aside className="kk-side">
          <section className="kk-card">
            <div className="kk-card-title">Oyun Özeti</div>
            <div className="kk-stats-grid">
              <div className="kk-stat">
                <div className="kk-stat-label">Puan</div>
                <div className="kk-stat-value accent">{snapshot.score}</div>
              </div>
              <div className="kk-stat">
                <div className="kk-stat-label">En Yüksek</div>
                <div className="kk-stat-value">{highScore}</div>
              </div>
              <div className="kk-stat">
                <div className="kk-stat-label">Seviye</div>
                <div className="kk-stat-value sage">{snapshot.level}</div>
              </div>
              <div className="kk-stat">
                <div className="kk-stat-label">Kelime</div>
                <div className="kk-stat-value">{snapshot.wordsFoundCount}</div>
              </div>
            </div>
          </section>

          {/* Açılır / Kapanır Puanlama Kuralları */}
          <div className="kk-dropdown-wrap" ref={rulesRef}>
            <button
              type="button"
              className={`kk-dropdown-trigger ${openDropdown === 'rules' ? 'open' : ''}`}
              onClick={() => setOpenDropdown((cur) => (cur === 'rules' ? null : 'rules'))}
              aria-expanded={openDropdown === 'rules'}
            >
              <span>Puanlama Kuralları</span>
              <ChevronDown size={16} className="kk-dropdown-chevron" />
            </button>
            {openDropdown === 'rules' && (
              <div className="kk-dropdown-panel">
                <div className="kk-rule-list">
                  <div className="kk-rule-row">
                    <span>3 – 4 harfli kelime</span>
                    <strong>Harf sayısı kadar</strong>
                  </div>
                  <div className="kk-rule-row">
                    <span>5 harfli kelime</span>
                    <strong>5 + 1 = 6 puan</strong>
                  </div>
                  <div className="kk-rule-row">
                    <span>6 harfli kelime</span>
                    <strong>6 + 2 = 8 puan</strong>
                  </div>
                  <div className="kk-rule-row">
                    <span>7 harfli kelime</span>
                    <strong>7 + 3 = 10 puan</strong>
                  </div>
                  <div className="kk-rule-row">
                    <span>8+ harfli kelime</span>
                    <strong>Her harf +1 ekstra</strong>
                  </div>
                </div>
                <p className="kk-rule-note">
                  Yatay (→), dikey (↓) ve çapraz (↘ / ↗) kelimeler geçerlidir. Sağdan sola veya alttan üste ters kelimeler sayılmaz.
                </p>
              </div>
            )}
          </div>

          {/* Açılır / Kapanır Kontroller */}
          <div className="kk-dropdown-wrap" ref={controlsRef}>
            <button
              type="button"
              className={`kk-dropdown-trigger ${openDropdown === 'controls' ? 'open' : ''}`}
              onClick={() => setOpenDropdown((cur) => (cur === 'controls' ? null : 'controls'))}
              aria-expanded={openDropdown === 'controls'}
            >
              <span>Kontroller</span>
              <ChevronDown size={16} className="kk-dropdown-chevron" />
            </button>
            {openDropdown === 'controls' && (
              <div className="kk-dropdown-panel">
                <div className="kk-controls-list">
                  <div className="kk-control-row">
                    <span>Sağa / Sola taşı</span>
                    <span className="kk-kbd-group">
                      <kbd className="kk-kbd">←</kbd>
                      <kbd className="kk-kbd">→</kbd>
                    </span>
                  </div>
                  <div className="kk-control-row">
                    <span>Küpleri saat yönünde kaydır</span>
                    <kbd className="kk-kbd">Boşluk</kbd>
                  </div>
                  <div className="kk-control-row">
                    <span>Hızlı aşağı indir</span>
                    <kbd className="kk-kbd">↓</kbd>
                  </div>
                  <div className="kk-control-row">
                    <span>Ters yönde kaydır</span>
                    <kbd className="kk-kbd">↑</kbd>
                  </div>
                  <div className="kk-control-row">
                    <span>Joker harf seç</span>
                    <span className="kk-kbd-group">
                      <kbd className="kk-kbd">J</kbd>
                      <kbd className="kk-kbd">Tıkla</kbd>
                    </span>
                  </div>
                  <div className="kk-control-row">
                    <span>Karma Jokeri (karıştır)</span>
                    <kbd className="kk-kbd">K</kbd>
                  </div>
                  <div className="kk-control-row">
                    <span>Duraklat / Devam</span>
                    <kbd className="kk-kbd">P</kbd>
                  </div>
                </div>
              </div>
            )}
          </div>
        </aside>

        {/* Orta Panel: 3B WebGL Sahnesi */}
        <section
          ref={stageRef}
          className="kk-stage-wrap"
          onMouseMove={handleStageMouseMove}
          onMouseLeave={handleStageMouseLeave}
        >
          <div ref={hostRef} className="kk-canvas-host" />

          <div className="kk-popups-layer">
            {popups.map((p) => (
              <div
                key={p.id}
                className={`kk-word-popup ${p.bonus > 0 ? 'bonus' : ''}`}
                style={{ left: `${p.xPct}%`, top: `${p.yPct}%` }}
              >
                <span className="kk-word-popup-text">{p.word}</span>
                <span className="kk-word-popup-score">
                  +{p.total} puan{p.bonus > 0 ? ` (+${p.bonus} bonus)` : ''}
                </span>
              </div>
            ))}
          </div>

          {!jokerModal && isFalling && (
            snapshot.rankJokers > 0 ||
            snapshot.shuffleJokers > 0 ||
            snapshot.hasJokerAvailable
          ) && (
            <div className="kk-joker-bar">
              {snapshot.rankJokers >= KARMA_EXCHANGE_COST && (
                <button
                  type="button"
                  className="kk-exchange-btn"
                  onClick={handleExchangeKarma}
                >
                  <span>✨</span>
                  <span>{KARMA_EXCHANGE_COST} Jokeri Takas Et → Karma Jokeri</span>
                </button>
              )}
              {snapshot.shuffleJokers > 0 && (
                <button
                  type="button"
                  className="kk-karma-btn"
                  onClick={handleUseKarma}
                >
                  <span>🪄</span>
                  <span>Karma Jokeri Kullan (×{snapshot.shuffleJokers})</span>
                </button>
              )}
              {snapshot.rankJokers > 0 && (
                <div className="kk-joker-pill-info">
                  <span>★</span>
                  <span>{snapshot.rankJokers} Harf Jokeri — Harfe tıkla</span>
                </div>
              )}
              {snapshot.rankJokers === 0 && snapshot.hasJokerAvailable && (
                <button
                  type="button"
                  className="kk-joker-pill-btn"
                  onClick={handleOpenJoker}
                >
                  <span>★</span>
                  <span>Joker Hazır — Tıkla / J</span>
                </button>
              )}
            </div>
          )}

          {/* Oyun tahtasının sol tarafındaki dikey yeşil seviye çubuğu */}
          <LettrisRankBar score={snapshot.score} />

          {!isIdle && nextPiece && <MiniNextBlock piece={nextPiece} />}

          {/* Oyun tahtasının hemen sağ altındaki sevimli destekleyici maskot */}
          <LettrisMascot reaction={mascotReaction} gameStatus={snapshot.status} />

          {toastMsg && (
            <div className="kk-toast">{toastMsg}</div>
          )}

          <div className="kk-mobile-gesture-hint">
            ← → Kaydır · ↓ İndir · Tıkla: Döndür / Harf Değiştir
          </div>

          {chainWave >= 2 && (
            <div key={`chain-${chainWave}-${snapshot.wordsFoundCount}`} className="kk-chain-banner">
              ZİNCİR ×{chainWave}!
            </div>
          )}

          {/* Sade Başlangıç Ekranı (yalnızca 3B başlık küpleri + Oyuna Başla düğmesi) */}
          {isIdle && (
            <div className="kk-overlay">
              <div className="kk-modal">
                <div className="kk-title-cubes" aria-label="Lettris">
                  <div className="kk-title-cube-row">
                    {TITLE_ROW_LETTRIS.map((t, i) => (
                      <div
                        key={`lt-${i}`}
                        className="kk-title-cube"
                        style={{
                          background: `linear-gradient(160deg, ${t.bg}, rgba(15, 23, 42, 0.25) 180%)`,
                        }}
                      >
                        {t.ch}
                      </div>
                    ))}
                  </div>
                </div>
                <button
                  type="button"
                  className="kk-primary-btn"
                  onClick={handleStart}
                >
                  <Play size={19} />
                  Oyuna Başla
                </button>
              </div>
            </div>
          )}

          {/* Joker Harf Seçim Penceresi */}
          {jokerModal && (
            <div className="kk-overlay" onClick={handleJokerCancel}>
              <form
                className="kk-modal kk-joker-modal"
                onClick={(e) => e.stopPropagation()}
                onSubmit={handleJokerConfirm}
              >
                <h2>
                  {jokerModal.mode === 'replace-letter'
                    ? '★ Harf Değiştir'
                    : '★ Joker Küpü — Harf Seç'}
                </h2>
                <p style={{ marginBottom: '0.4rem' }}>
                  {jokerModal.mode === 'replace-letter'
                    ? `Seçtiğin "${jokerModal.currentLetter}" harfinin yerine yeni bir Türkçe harf seç veya yaz.`
                    : 'Düşüş duraklatıldı. Küpe yerleştirmek istediğiniz Türkçe harfi seçin veya yazın.'}
                </p>

                <div className="kk-joker-preview-row">
                  <div className="kk-joker-cube-preview">
                    {jokerLetter || '★'}
                  </div>
                  <input
                    ref={jokerInputRef}
                    type="text"
                    className="kk-joker-input"
                    value={jokerLetter}
                    onChange={handleJokerInputChange}
                    placeholder="?"
                    aria-label="Joker harfi"
                    autoComplete="off"
                    spellCheck="false"
                  />
                </div>

                <div className="kk-joker-alpha-grid">
                  {TURKISH_ALPHABET.map((ch) => {
                    const isVowel = VOWELS.has(ch);
                    const isSelected = jokerLetter === ch;
                    return (
                      <button
                        key={ch}
                        type="button"
                        className={`kk-joker-key ${isVowel ? 'vowel' : ''} ${isSelected ? 'selected' : ''}`}
                        onClick={() => {
                          setJokerLetter(ch);
                          jokerInputRef.current?.focus();
                        }}
                      >
                        {ch}
                      </button>
                    );
                  })}
                </div>

                <div className="kk-joker-actions">
                  <button
                    type="button"
                    className="kk-secondary-btn"
                    onClick={handleJokerCancel}
                  >
                    Vazgeç (Esc)
                  </button>
                  <button
                    type="submit"
                    className="kk-primary-btn"
                    disabled={!VALID_LETTER_SET.has(jokerLetter)}
                    style={{ opacity: VALID_LETTER_SET.has(jokerLetter) ? 1 : 0.5 }}
                  >
                    Onayla (Enter)
                  </button>
                </div>
              </form>
            </div>
          )}

          {isPaused && !reloadConfirmOpen && (
            <div className="kk-overlay">
              <div className="kk-modal">
                <h2>Oyun Duraklatıldı</h2>
                <p>Hazır olduğunuzda kaldığınız yerden devam edebilirsiniz.</p>
                <button
                  type="button"
                  className="kk-primary-btn"
                  onClick={handlePauseToggle}
                >
                  <Play size={18} />
                  Devam Et
                </button>
              </div>
            </div>
          )}

          {reloadConfirmOpen && (
            <div className="kk-overlay">
              <div className="kk-modal">
                <h2>Sayfayı yenilemek istiyor musunuz?</h2>
                <p>Devam eden oyununuz sıfırlanacaktır.</p>
                <div className="kk-joker-actions">
                  <button
                    type="button"
                    className="kk-secondary-btn"
                    onClick={handleCancelReload}
                  >
                    Hayır, Devam Et
                  </button>
                  <button
                    type="button"
                    className="kk-primary-btn"
                    onClick={handleConfirmReload}
                  >
                    Evet, Yenile
                  </button>
                </div>
              </div>
            </div>
          )}

          {isGameOver && (
            <div className="kk-overlay">
              <div className="kk-modal">
                <h2>Oyun Bitti!</h2>
                <div className="kk-summary-grid" style={{ marginTop: '0.8rem' }}>
                  <div className="kk-summary-box">
                    <small>Toplam Puan</small>
                    <strong>{snapshot.score}</strong>
                  </div>
                  <div className="kk-summary-box">
                    <small>En Yüksek</small>
                    <strong>{highScore}</strong>
                  </div>
                  <div className="kk-summary-box">
                    <small>Bulunan Kelime</small>
                    <strong>{snapshot.wordsFoundCount}</strong>
                  </div>
                  <div className="kk-summary-box">
                    <small>En Uzun Kelime</small>
                    <strong>{snapshot.longestWord || '—'}</strong>
                  </div>
                </div>
                <button
                  type="button"
                  className="kk-primary-btn"
                  onClick={handleStart}
                >
                  <Play size={18} />
                  Tekrar Oyna
                </button>
              </div>
            </div>
          )}

          {showHelp && (
            <div className="kk-overlay" onClick={() => setShowHelp(false)}>
              <div className="kk-modal" onClick={(e) => e.stopPropagation()}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h2 style={{ marginBottom: 0 }}>Nasıl Oynanır?</h2>
                  <button
                    type="button"
                    className="kk-icon-btn"
                    onClick={() => setShowHelp(false)}
                    aria-label="Kapat"
                  >
                    <X size={16} />
                  </button>
                </div>
                <p style={{ textAlign: 'left', marginTop: '0.85rem' }}>
                  • <strong>← / →</strong> ile bloğu sütunlar arasında taşıyın.<br />
                  • <strong>Boşluk</strong> tuşu bloğun şeklini bozmadan küplerin harflerini{' '}
                  <strong>saat yönünde</strong> birbirleriyle yer değiştirir.<br />
                  • <strong>↓</strong> tuşu bloğu hızla aşağı indirir; altı boş kalan küpler
                  en alt yüzeye kadar kopup inmeye devam eder.<br />
                  • <strong>★ Joker Küpü:</strong> Küpe tıklayarak veya <strong>J</strong> tuşuyla
                  istediğiniz harfi seçebilirsiniz.<br />
                  • <strong>Mobil Hareketler:</strong> Parmağınızı sağa/sola kaydırarak hareket
                  ettirin, aşağı çekerek hızlı indirin; küpe dokunarak harf değiştirin veya
                  boş alana dokunarak küpleri kaydırın.<br />
                  • <strong>🪄 Karma Jokeri:</strong> Kullanılmayan <strong>5 harf jokeri</strong>{' '}
                  biriktiğinde 1 adet Karma Jokeri ile takas edip (<strong>K</strong> veya üstteki
                  düğme) tahtadaki tüm harfleri sihirli şekilde karıştırabilirsiniz.<br />
                  • Yatay (→), dikey (↓) ve çapraz (↘ / ↗) <strong>en az 3 harfli</strong> kelimeler
                  puan kazandırarak yok olur. (Sağdan sola veya alttan üste ters kelimeler sayılmaz.)
                </p>
                <button
                  type="button"
                  className="kk-primary-btn"
                  onClick={() => setShowHelp(false)}
                >
                  Anladım
                </button>
              </div>
            </div>
          )}
        </section>

        {/* Sağ Panel: Bulunan Kelimeler */}
        <aside className="kk-side">
          <section className="kk-card kk-word-log-card">
            <div className="kk-card-title">
              <span>Bulunan Kelimeler</span>
              <span>{snapshot.wordsFoundCount}</span>
            </div>
            <div className="kk-word-log" onScroll={handleWordMouseLeave}>
              {snapshot.wordLog.length === 0 ? (
                <div className="kk-empty-log">
                  Henüz kelime yok.<br />
                  Yatay, dikey veya çapraz 3+ harfli kelime oluştur!
                </div>
              ) : (
                snapshot.wordLog.map((entry) => {
                  const isDiag = entry.direction === 'D1' || entry.direction === 'D2';
                  return (
                    <div
                      key={entry.id}
                      className="kk-word-entry"
                      onMouseEnter={(e) => handleWordMouseEnter(e, entry.word)}
                      onMouseLeave={handleWordMouseLeave}
                    >
                      <div className="kk-word-entry-left">
                        <span className="kk-word-text">{entry.word}</span>
                        <span className={`kk-dir-chip ${isDiag ? 'diag' : ''}`}>
                          {directionLabel(entry.direction)}
                        </span>
                        {entry.wave >= 2 && (
                          <span className="kk-wave-chip">×{entry.wave}</span>
                        )}
                      </div>
                      <span className="kk-score-pill">
                        +{entry.total}
                        {entry.bonus > 0 ? ` (${entry.base}+${entry.bonus})` : ''}
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          </section>
        </aside>
      </main>

      {/* Mobil / Dokunmatik Kontroller */}
      <div className="kk-touch-controls">
        <button
          type="button"
          className="kk-touch-btn"
          onClick={() => engineRef.current?.moveHorizontal(-1)}
          aria-label="Sola"
        >
          <ArrowLeft size={18} />
        </button>
        <button
          type="button"
          className="kk-touch-btn cycle"
          onClick={() => engineRef.current?.shiftLetters(true)}
        >
          <RotateCw size={16} />
          Kaydır
        </button>
        <button
          type="button"
          className="kk-touch-btn"
          onClick={() => engineRef.current?.moveHorizontal(1)}
          aria-label="Sağa"
        >
          <ArrowRight size={18} />
        </button>
        <button
          type="button"
          className="kk-touch-btn drop"
          style={{ gridColumn: 'span 4' }}
          onClick={() => engineRef.current?.fastDrop()}
        >
          <ArrowDown size={16} />
          Hızlı İndir
        </button>
        {snapshot.hasJokerAvailable && isFalling && (
          <button
            type="button"
            className="kk-touch-btn joker"
            onClick={handleOpenJoker}
          >
            ★ Joker Harf Seç
          </button>
        )}
      </div>
      {/* Kelime üzerine gelince açılan TDK anlam penceresi */}
      {hoveredWord && (
        <div
          className="kk-meaning-tooltip"
          style={{ left: `${hoveredWord.left}px`, top: `${hoveredWord.top}px` }}
          role="tooltip"
        >
          <div className="kk-meaning-head">
            <span className="kk-meaning-word">{hoveredWord.word}</span>
            {hoveredWord.type && (
              <span className="kk-meaning-type">{hoveredWord.type}</span>
            )}
          </div>
          {hoveredWord.loading ? (
            <div className="kk-meaning-status">TDK anlamı aranıyor...</div>
          ) : hoveredWord.meanings && hoveredWord.meanings.length > 0 ? (
            <ol className="kk-meaning-list">
              {hoveredWord.meanings.map((m, idx) => (
                <li key={idx}>{m}</li>
              ))}
            </ol>
          ) : (
            <div className="kk-meaning-status">
              {hoveredWord.networkError
                ? 'TDK sözlüğüne şu an ulaşılamıyor.'
                : 'TDK sözlüğünde açıklama bulunamadı.'}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
