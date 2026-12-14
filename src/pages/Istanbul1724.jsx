import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CHARACTERS,
  INITIAL_QUEST_STATE,
} from '../games/istanbul1724/constants.js';
import {
  buildNpcDialogue,
  buildSiblingBrainstorm,
} from '../games/istanbul1724/storyData.js';
import { IstanbulEngine } from '../games/istanbul1724/IstanbulEngine.js';
import GameHUD from '../components/istanbul1724/GameHUD.jsx';
import DialogueModal from '../components/istanbul1724/DialogueModal.jsx';
import PuzzleAndMapModal from '../components/istanbul1724/PuzzleAndMapModal.jsx';
import './Istanbul1724.css';

function addUnique(list, item) {
  if (!item || list.includes(item)) return list;
  return [...list, item];
}

export default function Istanbul1724() {
  const mountRef = useRef(null);
  const engineRef = useRef(null);

  const [started, setStarted] = useState(false);
  const [muted, setMuted] = useState(false);
  const [questState, setQuestState] = useState(() => ({
    ...INITIAL_QUEST_STATE,
    inventory: [],
    clues: [],
  }));
  const questRef = useRef(questState);

  const [hud, setHud] = useState({
    activeCharId: 'yasir',
    posture: 'Duruyor',
    isCrouching: false,
    prompt: null,
    siblingDist: 28,
    siblingsNear: false,
    nearLandmark: null,
    positions: {
      yasir: CHARACTERS.yasir.spawn,
      zeynep: CHARACTERS.zeynep.spawn,
    },
    camYaw: 0.55,
  });
  const hudRef = useRef(hud);

  const [dialogue, setDialogue] = useState(null);
  const [activeModal, setActiveModal] = useState(null); // null | 'map' | 'journal' | 'chest_puzzle'
  const [toast, setToast] = useState('');
  const [victoryOpen, setVictoryOpen] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);

  const toastTimerRef = useRef(null);
  const startTimeRef = useRef(null);

  useEffect(() => {
    questRef.current = questState;
    engineRef.current?.syncQuestState(questState);
  }, [questState]);

  useEffect(() => {
    hudRef.current = hud;
  }, [hud]);

  useEffect(() => {
    const prev = document.title;
    document.title = 'İstanbul 1724: Zaman Kapısı — 3B Macera';
    return () => {
      document.title = prev;
    };
  }, []);

  const showToast = useCallback((msg) => {
    setToast(msg);
    clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(''), 4200);
  }, []);

  const handleQuestAction = useCallback(
    (action) => {
      if (!action) return;
      if (action.type === 'OPEN_MAP') {
        setDialogue(null);
        setActiveModal('map');
        return;
      }
      if (action.type === 'OPEN_CHEST_PUZZLE') {
        setDialogue(null);
        setActiveModal('chest_puzzle');
        return;
      }

      setQuestState((prev) => {
        const next = {
          ...prev,
          inventory: [...prev.inventory],
          clues: [...prev.clues],
        };

        switch (action.type) {
          case 'SET_FLAG':
            if (action.flag) next[action.flag] = true;
            if (action.clue) next.clues = addUnique(next.clues, action.clue);
            engineRef.current?.playSound('pickup');
            break;

          case 'GET_SHERBET':
            next.gotSherbet = true;
            next.inventory = addUnique(next.inventory, 'gul_serbeti');
            next.clues = addUnique(
              next.clues,
              'Şerbetçi Süleyman’ın Altın Lale bilmecesini çözüp Buzlu Gül Şerbetini aldın!'
            );
            engineRef.current?.playSound('pickup');
            showToast('🥤 Buzlu Gül Şerbeti çantana eklendi!');
            break;

          case 'GIVE_SHERBET_GET_MAP':
            next.gotTreasureMap = true;
            next.inventory = addUnique(
              next.inventory.filter((id) => id !== 'gul_serbeti'),
              'define_haritasi'
            );
            next.clues = addUnique(
              next.clues,
              'Kestaneci İdris’ten 1724 Define Haritasını aldın! (M tuşu ile incele)'
            );
            engineRef.current?.playSound('relic');
            showToast('🗺️ Kestanecinin Define Haritası kazanıldı! (M ile aç)');
            break;

          case 'SOLVE_SAHAF_GET_COMPASS':
            next.gotCompass = true;
            next.inventory = addUnique(
              next.inventory.filter((id) => id !== 'bakir_durbun'),
              'zaman_pusulasi'
            );
            next.clues = addUnique(
              next.clues,
              '2. Zaman Parçası (Muvakkit Zaman Pusulası) Yasir tarafından kazanıldı!'
            );
            engineRef.current?.playSound('relic');
            showToast('🧭 2. Zaman Parçası: Muvakkit Zaman Pusulası alındı!');
            break;

          default:
            break;
        }
        return next;
      });
    },
    [showToast]
  );

  const handleWorldInteract = useCallback(
    (target, activeCharId) => {
      const q = questRef.current;

      if (target.kind === 'npc') {
        const dlg = buildNpcDialogue(target.id, activeCharId, q);
        if (dlg) setDialogue(dlg);
        return;
      }

      // Dünya objeleriyle etkileşim
      if (target.id === 'cami_kitabe') {
        if (activeCharId !== 'yasir') {
          setDialogue({
            speaker: 'Zeynep',
            role: 'Yüksek Cami Kitabesi',
            avatar: '📜',
            text: 'Bu taş kitabe çok yüksekte! 1.07 boyumla yukarıdaki rakamları tam okuyamıyorum. TAB ile Yasir abime geçip ona okutmalıyım!',
            choices: [{ label: 'Yasir’e geçip okuyalım!', action: null }],
          });
          return;
        }
        setQuestState((prev) => ({
          ...prev,
          readMosqueInscription: true,
          clues: addUnique(
            prev.clues,
            'Yasir’in Notu (Cami Kitabesi): Yıl 1724 — Lale Devri, Sultan III. Ahmed.'
          ),
        }));
        engineRef.current?.playSound('pickup');
        setDialogue({
          speaker: 'Yasir (Yüksek Kitabeyi Okudu)',
          role: 'Lale Külliyesi Camii',
          avatar: '📜',
          text: 'Boyum yetişti, rahatça okuyorum! Mermer kitabede şöyle kazılı:\n"1724 • LALE DEVRİ • SULTAN III. AHMED"\nDemek Bronz Sandığın yıl şifresi 1724! Bunu Zeynep’in öğrendiği çiçek şifresiyle birleştirmek için Büyük Çeşme’de buluşalım!',
          choices: [{ label: 'Not aldım! (1724)', action: null }],
        });
        return;
      }

      if (target.id === 'usturlab_pedestal') {
        setQuestState((prev) => ({
          ...prev,
          gotUsturlab: true,
          inventory: addUnique(prev.inventory, 'usturlab_carki'),
          clues: addUnique(
            prev.clues,
            '1. Zaman Parçası (Altın Usturlab Çarkı) Zeynep tarafından Türbe geçidinden bulundu!'
          ),
        }));
        engineRef.current?.playSound('relic');
        showToast('⚙️ 1. Zaman Parçası: Altın Usturlab Çarkı bulundu!');
        setDialogue({
          speaker: 'Zeynep (Gizli Geçit Başarısı!)',
          role: 'Kadim Türbe Gizli Bahçesi',
          avatar: '⚙️',
          text: 'Yaşasın! Eğilerek alçak taş kemerden sığdım ve gizli bahçedeki Altın Usturlab Çarkını aldım! 3 zaman parçasından ilki bizde! Şimdi tekrar C tuşuyla eğilerek dışarı çıkabilirim.',
          choices: [{ label: 'Harikasın Zeynep!', action: null }],
        });
        return;
      }

      if (target.id === 'durbun_shelf') {
        setQuestState((prev) => ({
          ...prev,
          gotSpyglass: true,
          inventory: addUnique(prev.inventory, 'bakir_durbun'),
          clues: addUnique(
            prev.clues,
            'Yasir, sandıklardan zıplayıp yüksek sundurmadaki Bakır Dürbünü aldı!'
          ),
        }));
        engineRef.current?.playSound('pickup');
        showToast('🔭 Bakır Dürbün çantana eklendi! Sahaf Nuri Efendi’ye götür.');
        setDialogue({
          speaker: 'Yasir (Tırmanış Başarılı!)',
          role: 'Cumbalı Konak Sundurması',
          avatar: '🔭',
          text: 'İşte Sahaf Nuri Efendi’nin aradığı Bakır Dürbün burada! Şimdi bunu Arasta Çarşısı’ndaki Sahaf Nuri Efendi’ye götürüp Zaman Pusulasının bilmecesini çözelim!',
          choices: [{ label: 'Sahaf Nuri Efendi’ye Gidelim!', action: null }],
        });
        return;
      }

      if (target.id === 'cesme_sandik') {
        if (q.gotTulipSeal) {
          showToast('Kadim Bronz Sandık zaten açıldı — Lale Mührü sende!');
          return;
        }
        if (q.brainstormedChest) {
          setActiveModal('chest_puzzle');
          return;
        }
        setDialogue({
          speaker: 'Kadim Bronz Sandık',
          role: 'Üç Çarklı Osmanlı Şifre Kilidi',
          avatar: '🧰',
          text: 'Sandığın üzerinde 3 döner şifre çarkı var: Yıl, Çiçek Sembolü ve Element.\nYasir Cami avlusundaki yüksek kitabeyi okuyup, Zeynep de Aktar Şifa Hatun’dan şifreyi öğrenince iki kardeş yan yana gelip fikir alışverişi (B) yapmalı!',
          choices: [
            {
              label: '🔐 Şifre Çarkını Yine de Dene',
              action: { type: 'OPEN_CHEST_PUZZLE' },
            },
            { label: 'Önce İpuçlarını Tamamlayalım', action: null },
          ],
        });
        return;
      }

      if (target.id === 'zaman_gecidi') {
        if (q.portalActivated) {
          setVictoryOpen(true);
          return;
        }
        const haveCount =
          (q.gotUsturlab ? 1 : 0) +
          (q.gotCompass ? 1 : 0) +
          (q.gotTulipSeal ? 1 : 0);
        if (haveCount < 3) {
          const missing = [];
          if (!q.gotUsturlab) missing.push('⚙️ Altın Usturlab Çarkı (Türbe Alçak Geçit)');
          if (!q.gotCompass) missing.push('🧭 Zaman Pusulası (Sundurma + Sahaf Nuri)');
          if (!q.gotTulipSeal) missing.push('🌷 Kadim Lale Mührü (Büyük Çeşme Sandığı)');
          setDialogue({
            speaker: 'Gizli Zaman Geçidi',
            role: `3 Yadigardan ${haveCount} Tanesi Hazır`,
            avatar: '🌀',
            text: `Antik taş kemerin üç yuvasından ${haveCount} tanesi parlıyor. Kapıyı açıp günümüze dönmek için eksik olan parçalar:\n${missing.join('\n')}`,
            choices: [{ label: 'Eksik parçaları bulalım!', action: null }],
          });
          return;
        }

        if (!hudRef.current.siblingsNear) {
          setDialogue({
            speaker: 'Gizli Zaman Geçidi',
            role: 'İki Kardeş Birlikte Olmalı!',
            avatar: '🤝',
            text: 'Üç zaman yadigarı da hazır! Ancak zaman geçidi yalnızca Yasir ve Zeynep yan yana durduğunda açılır. TAB tuşuyla diğer kardeşe geçip onu da buraya getir!',
            choices: [{ label: 'Kardeşimi hemen getiriyorum!', action: null }],
          });
          return;
        }

        // BÜYÜK FİNAL: ZAMAN GEÇİDİ AÇILIYOR!
        setQuestState((prev) => ({
          ...prev,
          portalActivated: true,
        }));
        engineRef.current?.playSound('portal');
        showToast('🌀 GİZLİ ZAMAN GEÇİDİ AÇILDI! 1724’ten Günümüze Dönüş!');
        if (startTimeRef.current) {
          setElapsedSec(Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000)));
        }
        setTimeout(() => {
          setVictoryOpen(true);
        }, 2300);
      }
    },
    [showToast]
  );

  const handleSiblingBrainstorm = useCallback((nearLandmarkId) => {
    const dlg = buildSiblingBrainstorm(questRef.current, nearLandmarkId);
    if (dlg) setDialogue(dlg);
  }, []);

  // Three.js Oyun Motorunu Mount Et
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return undefined;

    const engine = new IstanbulEngine(container, {
      onHudUpdate: (data) => setHud(data),
      onInteract: (target, charId) => handleWorldInteract(target, charId),
      onBrainstorm: (landmarkId) => handleSiblingBrainstorm(landmarkId),
      onToast: (msg) => showToast(msg),
      onCharacterChange: (charId) => {
        showToast(
          charId === 'yasir'
            ? '🟢 Yasir kontrolünde (1.66 m — Zıplama & Yüksek Erişim)'
            : '🔵 Zeynep kontrolünde (1.07 m — Eğilerek Geçiş & Keskin Gözlem)'
        );
      },
    });
    engine.setPaused(true);
    engineRef.current = engine;

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, [handleSiblingBrainstorm, handleWorldInteract, showToast]);

  // Modal / Intro açıkken 3B hareketi duraklat
  useEffect(() => {
    const shouldPause =
      !started || Boolean(dialogue) || Boolean(activeModal) || victoryOpen;
    engineRef.current?.setPaused(shouldPause);
  }, [activeModal, dialogue, started, victoryOpen]);

  // Global Harita (M), Görev Defteri (J) ve ESC kısayolları
  useEffect(() => {
    const onKey = (e) => {
      if (!started) return;
      if (e.code === 'Escape') {
        if (dialogue) setDialogue(null);
        else if (activeModal) setActiveModal(null);
        return;
      }
      if (dialogue || victoryOpen) return;
      if (e.code === 'KeyM' && !e.repeat) {
        setActiveModal((prev) => (prev === 'map' ? null : 'map'));
      } else if (e.code === 'KeyJ' && !e.repeat) {
        setActiveModal((prev) => (prev === 'journal' ? null : 'journal'));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeModal, dialogue, started, victoryOpen]);

  const handleStartAdventure = () => {
    setStarted(true);
    startTimeRef.current = Date.now();
    engineRef.current?.startAudio();
    engineRef.current?.playSound('switch');
    showToast(
      '1724 İstanbul’una hoş geldiniz! Önce Kahvehane’deki esnafla konuşup (F) mahalle dedikodusunu dinleyin.'
    );
  };

  const handleSolveChest = () => {
    setActiveModal(null);
    setQuestState((prev) => ({
      ...prev,
      gotTulipSeal: true,
      inventory: addUnique(prev.inventory, 'lale_muhru'),
      clues: addUnique(
        prev.clues,
        '3. Zaman Parçası (Kadim Lale Mührü) Bronz Sandıktan çıkarıldı! Şimdi ikiniz birden güneydeki Zaman Geçidine gidin!'
      ),
    }));
    engineRef.current?.playSound('relic');
    showToast('🌷 3. Zaman Parçası: Kadim Lale Mührü alındı! Üç yadigar tamam!');
  };

  const handleToggleMute = () => {
    setMuted((m) => {
      const next = !m;
      engineRef.current?.setMuted(next);
      return next;
    });
  };

  const formatTime = (sec) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m} dk ${s} sn`;
  };

  return (
    <div className="i24-page">
      {/* 3B WebGL İstanbul Sahnesi */}
      <div ref={mountRef} className="i24-canvas-host" />

      {/* Canlı HUD */}
      {started && (
        <GameHUD
          hud={hud}
          questState={questState}
          muted={muted}
          onToggleMute={handleToggleMute}
          onSwitchChar={(cid) => engineRef.current?.switchCharacter(cid)}
          onInteract={() => engineRef.current?.triggerInteract()}
          onBrainstorm={() => engineRef.current?.triggerBrainstorm()}
          onToggleCrouch={() => engineRef.current?.toggleCrouch()}
          onJump={() => engineRef.current?.triggerJump()}
          onOpenMap={() => setActiveModal('map')}
          onOpenJournal={() => setActiveModal('journal')}
          onLockPointer={() => engineRef.current?.requestPointerLock()}
        />
      )}

      {/* Dokunmatik Ekranlar için Minimal Hareket Yön Tuşları */}
      {started && !dialogue && !activeModal && !victoryOpen && (
        <div className="i24-touch-pad" aria-label="Dokunmatik Hareket Tuşları">
          <button
            type="button"
            className="up"
            onPointerDown={() => engineRef.current?.setVirtualMove(0, 1, false)}
            onPointerUp={() => engineRef.current?.setVirtualMove(0, 0, false)}
            onPointerLeave={() => engineRef.current?.setVirtualMove(0, 0, false)}
          >
            ▲
          </button>
          <div className="mid">
            <button
              type="button"
              onPointerDown={() => engineRef.current?.setVirtualMove(-1, 0, false)}
              onPointerUp={() => engineRef.current?.setVirtualMove(0, 0, false)}
              onPointerLeave={() => engineRef.current?.setVirtualMove(0, 0, false)}
            >
              ◀
            </button>
            <button
              type="button"
              onPointerDown={() => engineRef.current?.setVirtualMove(0, -1, false)}
              onPointerUp={() => engineRef.current?.setVirtualMove(0, 0, false)}
              onPointerLeave={() => engineRef.current?.setVirtualMove(0, 0, false)}
            >
              ▼
            </button>
            <button
              type="button"
              onPointerDown={() => engineRef.current?.setVirtualMove(1, 0, false)}
              onPointerUp={() => engineRef.current?.setVirtualMove(0, 0, false)}
              onPointerLeave={() => engineRef.current?.setVirtualMove(0, 0, false)}
            >
              ▶
            </button>
          </div>
        </div>
      )}

      {/* Bildirim Bandı (Toast) */}
      {toast && <div className="i24-toast">{toast}</div>}

      {/* Diyalog & Fikir Alışverişi Penceresi */}
      <DialogueModal
        key={dialogue ? `${dialogue.speaker}-${dialogue.text.slice(0, 20)}` : 'closed'}
        dialogue={dialogue}
        onSelectChoice={handleQuestAction}
        onClose={() => setDialogue(null)}
      />

      {/* Mahalle/Define Haritası, Görev Defteri & Osmanlı Şifre Çarkı */}
      <PuzzleAndMapModal
        modalType={activeModal}
        questState={questState}
        positions={hud.positions}
        onSolveChest={handleSolveChest}
        onClose={() => setActiveModal(null)}
      />

      {/* AÇILIŞ HİKAYE & KONTROL EKRANI */}
      {!started && (
        <div className="i24-intro-overlay">
          <div className="i24-intro-card">
            <img
              src="/istanbul_1724_logo.jpg"
              alt="İstanbul 1724 — Zaman Kapısı"
              className="i24-intro-logo"
            />
            <h1>İSTANBUL 1724: ZAMAN KAPISI</h1>
            <p className="i24-intro-story">
              Günümüz Türkiye’sinde yaşayan iki kardeş —{' '}
              <strong>Yasir (14 yaş, 1.66 m)</strong> ve{' '}
              <strong>Zeynep (10 yaş, 1.07 m)</strong> — gizemli bir parıltının
              ardından kendilerini <strong>1724 Lale Devri İstanbul’unda</strong>{' '}
              tarihi bir mahallede bulurlar! Cumbalı konaklar, Büyük Meydan
              Çeşmesi, cami, türbe, aktar, sahaf ve seyyar satıcılar arasında
              ipuçlarını topla, iki kardeş arasında geçiş yapıp yan yana
              buluştur ve <strong>Gizli Zaman Geçidi</strong>’ni aç!
            </p>

            <div className="i24-intro-twins">
              <div className="i24-twin-pill yasir">
                <strong>🟢 Yasir (1.66 m • 53 kg)</strong>
                <span>Yüksek sandıklara sıçrar, yüksek kitabeleri okur</span>
              </div>
              <div className="i24-twin-pill zeynep">
                <strong>🔵 Zeynep (1.07 m • 33 kg)</strong>
                <span>Alçak taş kemerlerden eğilerek geçer, çiçek şifrelerini çözer</span>
              </div>
            </div>

            <div className="i24-intro-keys">
              <span><kbd>WASD</kbd> Yürü</span>
              <span><kbd>SHIFT</kbd> Koş</span>
              <span><kbd>SPACE</kbd> Zıpla</span>
              <span><kbd>C</kbd> Eğil</span>
              <span><kbd>F</kbd> Konuş / Al / Ver</span>
              <span><kbd>TAB</kbd> Kardeş Değiştir</span>
              <span><kbd>B</kbd> Fikir Alışverişi</span>
              <span><kbd>Fare Sürükle</kbd> 360° Kamera</span>
            </div>

            <div className="i24-intro-actions">
              <button
                type="button"
                className="i24-start-btn"
                onClick={handleStartAdventure}
              >
                🌀 1724 İstanbul’una Adım At
              </button>
              <Link to="/" className="i24-back-btn">
                ← Ana Sayfaya Dön
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* BÜYÜK FİNAL: ZAMAN KAPISI AÇILDI! */}
      {victoryOpen && (
        <div className="i24-intro-overlay victory">
          <div className="i24-intro-card victory">
            <div className="i24-vic-icon">🌀✨🏆</div>
            <h1>ZAMAN KAPISI AÇILDI!</h1>
            <p className="i24-intro-story">
              <strong>Tebrikler!</strong> Yasir ve Zeynep el ele verip 1724
              İstanbul’unun tüm sırlarını, Kestaneci İdris’in Define Haritasını,
              alçak türbe geçidini, yüksek sundurma tırmanışını ve Osmanlı şifre
              sandığını çözerek <strong>Altın Usturlab Çarkı</strong>,{' '}
              <strong>Muvakkit Zaman Pusulası</strong> ve{' '}
              <strong>Kadim Lale Mührü</strong> ile günümüze dönen zaman
              geçidini açtılar!
            </p>
            <div className="i24-vic-stats">
              <div>
                <span>Macera Süresi</span>
                <strong>{formatTime(elapsedSec)}</strong>
              </div>
              <div>
                <span>Zaman Yadigarı</span>
                <strong>3 / 3</strong>
              </div>
              <div>
                <span>Toplanan İpucu</span>
                <strong>{questState.clues.length}</strong>
              </div>
            </div>
            <div className="i24-intro-actions">
              <button
                type="button"
                className="i24-start-btn"
                onClick={() => setVictoryOpen(false)}
              >
                🏛️ 1724 Mahallesini Gezmeye Devam Et
              </button>
              <Link to="/" className="i24-back-btn">
                ← Ana Sayfaya Dön
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
