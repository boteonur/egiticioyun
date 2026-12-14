import { useState } from 'react';
import { LANDMARKS } from '../../games/istanbul1724/constants.js';
import {
  getActiveObjective,
  getQuestChecklist,
} from '../../games/istanbul1724/storyData.js';

const YEARS = ['1520', '1683', '1724', '1839'];
const SYMBOLS = ['🌹 GÜL', '🌷 LALE', '🪻 SÜMBÜL', '🌺 KARANFİL'];
const ELEMENTS = ['🔥 ATEŞ', '💨 RÜZGAR', '💧 SU', '🪨 TOPRAK'];

export default function PuzzleAndMapModal({
  modalType, // null | 'map' | 'journal' | 'chest_puzzle'
  questState,
  positions,
  onSolveChest,
  onClose,
}) {
  const [yearIdx, setYearIdx] = useState(0);
  const [symIdx, setSymIdx] = useState(0);
  const [elemIdx, setElemIdx] = useState(0);
  const [puzzleError, setPuzzleError] = useState('');

  if (!modalType) return null;

  if (modalType === 'chest_puzzle') {
    const handleTryUnlock = () => {
      const okYear = YEARS[yearIdx] === '1724';
      const okSym = SYMBOLS[symIdx].includes('LALE');
      const okElem = ELEMENTS[elemIdx].includes('SU');
      if (okYear && okSym && okElem) {
        setPuzzleError('');
        onSolveChest();
      } else {
        setPuzzleError(
          'Kilit açılmadı! Yasir’in Cami kitabesinden okuduğu yıl (1724) ile Zeynep’in Aktar Şifa Hatun’dan öğrendiği sembol ve elementi hatırla.'
        );
      }
    };

    return (
      <div className="i24-modal-backdrop" onClick={onClose}>
        <div
          className="i24-parchment-modal cipher"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="i24-pm-head">
            <h2>🧰 Kadim Bronz Sandık — Osmanlı Şifre Çarkı</h2>
            <button type="button" className="i24-dlg-close" onClick={onClose}>
              ✕
            </button>
          </div>
          <p className="i24-pm-sub">
            Üç pirinç çarkı Yasir ve Zeynep’in birleştirdiği ipuçlarına göre
            çevir ve 3. Zaman Parçasını (Kadim Lale Mührü) çıkar!
          </p>

          <div className="i24-cipher-dials">
            <div className="i24-dial">
              <span>1. ÇARK • DEVİR YILI</span>
              <button
                type="button"
                onClick={() => setYearIdx((i) => (i + 1) % YEARS.length)}
              >
                ▲
              </button>
              <strong>{YEARS[yearIdx]}</strong>
              <button
                type="button"
                onClick={() =>
                  setYearIdx((i) => (i - 1 + YEARS.length) % YEARS.length)
                }
              >
                ▼
              </button>
            </div>

            <div className="i24-dial">
              <span>2. ÇARK • ÇİÇEK SEMBOLÜ</span>
              <button
                type="button"
                onClick={() => setSymIdx((i) => (i + 1) % SYMBOLS.length)}
              >
                ▲
              </button>
              <strong>{SYMBOLS[symIdx]}</strong>
              <button
                type="button"
                onClick={() =>
                  setSymIdx((i) => (i - 1 + SYMBOLS.length) % SYMBOLS.length)
                }
              >
                ▼
              </button>
            </div>

            <div className="i24-dial">
              <span>3. ÇARK • ÇEŞME ELEMENTİ</span>
              <button
                type="button"
                onClick={() => setElemIdx((i) => (i + 1) % ELEMENTS.length)}
              >
                ▲
              </button>
              <strong>{ELEMENTS[elemIdx]}</strong>
              <button
                type="button"
                onClick={() =>
                  setElemIdx((i) => (i - 1 + ELEMENTS.length) % ELEMENTS.length)
                }
              >
                ▼
              </button>
            </div>
          </div>

          {puzzleError && <div className="i24-puzzle-err">{puzzleError}</div>}

          <div className="i24-pm-actions">
            <button
              type="button"
              className="i24-dlg-btn primary"
              onClick={handleTryUnlock}
            >
              🔓 Şifreyi Dene & Sandığı Aç
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (modalType === 'journal') {
    const checklist = getQuestChecklist(questState);
    const activeObj = getActiveObjective(questState);
    return (
      <div className="i24-modal-backdrop" onClick={onClose}>
        <div
          className="i24-parchment-modal"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="i24-pm-head">
            <h2>📖 Görev Defteri & Toplanan İpuçları</h2>
            <button type="button" className="i24-dlg-close" onClick={onClose}>
              ✕
            </button>
          </div>

          <div className="i24-journal-now">
            <span>{activeObj.chapter}</span>
            <strong>{activeObj.title}</strong>
            <p>{activeObj.detail}</p>
          </div>

          <div className="i24-journal-cols">
            <div>
              <h4>🗺️ Ana Görev Aşamaları</h4>
              <ul className="i24-check-list">
                {checklist.map((c) => (
                  <li key={c.id} className={c.done ? 'done' : ''}>
                    <span>{c.done ? '✅' : '⬜'}</span>
                    <span>{c.title}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4>🔎 Kardeşlerin Notları ({questState.clues.length})</h4>
              {questState.clues.length === 0 ? (
                <p className="i24-muted-p">
                  Henüz ipucu toplanmadı. Kahvehanedeki esnafla ve seyyar
                  satıcılarla konuş!
                </p>
              ) : (
                <ul className="i24-clue-list">
                  {questState.clues.map((cl, i) => (
                    <li key={i}>• {cl}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 'map' — Mahalle Haritası + Kestanecinin Define Haritası!
  const toMapCoord = (wx, wz) => ({
    left: `${50 + (wx / 46) * 44}%`,
    top: `${50 + (wz / 42) * 44}%`,
  });

  return (
    <div className="i24-modal-backdrop" onClick={onClose}>
      <div
        className="i24-parchment-modal map"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="i24-pm-head">
          <h2>
            {questState.gotTreasureMap
              ? '🗺️ Kestaneci İdris’in 1724 Define & Geçit Haritası'
              : '🗺️ 1724 İstanbul Mahalle Haritası'}
          </h2>
          <button type="button" className="i24-dlg-close" onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="i24-map-canvas">
          <span className="i24-compass-rose">🧭 KUZEY ↑</span>
          {LANDMARKS.map((lm) => (
            <div
              key={lm.id}
              className="i24-map-pin"
              style={toMapCoord(lm.x, lm.z)}
              title={lm.desc}
            >
              <span className="i24-pin-ic">{lm.icon}</span>
              <span className="i24-pin-lbl">{lm.short}</span>
            </div>
          ))}
          {positions?.yasir && (
            <div
              className="i24-map-hero yasir"
              style={toMapCoord(positions.yasir.x, positions.yasir.z)}
            >
              🟢 Yasir
            </div>
          )}
          {positions?.zeynep && (
            <div
              className="i24-map-hero zeynep"
              style={toMapCoord(positions.zeynep.x, positions.zeynep.z)}
            >
              🔵 Zeynep
            </div>
          )}
        </div>

        {questState.gotTreasureMap ? (
          <div className="i24-treasure-riddles">
            <h4>📜 Define Haritasındaki 3 Zaman Parçası Bilmecesi:</h4>
            <div className="i24-riddle-grid">
              <div className={questState.gotUsturlab ? 'solved' : ''}>
                <strong>1. Usturlab Çarkı (Zeynep)</strong>
                <p>
                  Kuzeydoğudaki Kadim Türbe’nin güney taş duvarındaki alçak
                  kemerden yalnızca 1.07m Zeynep eğilerek (C) geçebilir!
                </p>
              </div>
              <div className={questState.gotCompass ? 'solved' : ''}>
                <strong>2. Zaman Pusulası (Yasir)</strong>
                <p>
                  Doğudaki Cumbalı Konak yanındaki sandıklardan Yasir sıçrayarak
                  (SPACE) Bakır Dürbünü alıp Sahaf Nuri Efendi’ye götürsün!
                </p>
              </div>
              <div className={questState.gotTulipSeal ? 'solved' : ''}>
                <strong>3. Kadim Lale Mührü (Birlikte)</strong>
                <p>
                  Yasir Cami kitabesini okusun, Zeynep Aktar Şifa Hatun’a
                  danışsın; Büyük Çeşme’de fikir alışverişiyle (B) Bronz Sandığı
                  açın!
                </p>
              </div>
            </div>
          </div>
        ) : (
          <p className="i24-map-note">
            💡 İpucu: Kahvehanede dedikoduyu dinle, kardeşleri Büyük Çeşme’de
            buluştur (TAB + B) ve Kestaneci İdris Amca’nın gizli Define
            Haritasını ele geçir!
          </p>
        )}
      </div>
    </div>
  );
}
