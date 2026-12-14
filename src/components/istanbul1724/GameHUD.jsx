import { Link } from 'react-router-dom';
import { CHARACTERS, ITEMS, LANDMARKS } from '../../games/istanbul1724/constants.js';
import { getActiveObjective } from '../../games/istanbul1724/storyData.js';

function YasirAvatarSvg() {
  return (
    <svg viewBox="0 0 64 64" className="i24-avatar-svg" aria-hidden="true">
      <circle cx="32" cy="32" r="31" fill="#1e293b" stroke="#22c55e" strokeWidth="2" />
      {/* Haki-yeşil tişört */}
      <path d="M12 62 C14 48, 22 45, 32 45 C42 45, 50 48, 52 62 Z" fill="#2f3d29" />
      {/* Boyun & Yüz */}
      <rect x="27" y="38" width="10" height="9" rx="4" fill="#e6b894" />
      <ellipse cx="32" cy="29" rx="13.5" ry="15" fill="#e6b894" />
      {/* Kıvırcık koyu saçlar */}
      <path
        d="M18 26 C16 14, 24 9, 32 9 C41 9, 48 15, 46 26 C44 20, 40 20, 37 21 C34 18, 29 18, 26 21 C23 19, 20 21, 18 26 Z"
        fill="#1a1310"
      />
      <circle cx="23" cy="15" r="4.5" fill="#1a1310" />
      <circle cx="32" cy="12" r="5" fill="#1a1310" />
      <circle cx="41" cy="15" r="4.5" fill="#1a1310" />
      {/* Yuvarlak çerçeveli gözlük */}
      <circle cx="26" cy="29" r="5.2" fill="rgba(224,242,254,0.28)" stroke="#18181b" strokeWidth="1.9" />
      <circle cx="38" cy="29" r="5.2" fill="rgba(224,242,254,0.28)" stroke="#18181b" strokeWidth="1.9" />
      <line x1="31.2" y1="29" x2="32.8" y2="29" stroke="#18181b" strokeWidth="1.8" />
      <circle cx="26" cy="29" r="1.7" fill="#1c1410" />
      <circle cx="38" cy="29" r="1.7" fill="#1c1410" />
      {/* Gülümseme */}
      <path d="M27.5 37 Q32 40 36.5 37" fill="none" stroke="#9f5f58" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function ZeynepAvatarSvg() {
  return (
    <svg viewBox="0 0 64 64" className="i24-avatar-svg" aria-hidden="true">
      <circle cx="32" cy="32" r="31" fill="#1e293b" stroke="#38bdf8" strokeWidth="2" />
      {/* İki yandan bağlı saç kuyrukları */}
      <path d="M19 30 C13 34, 13 44, 17 47 C20 44, 21 38, 22 33 Z" fill="#161110" />
      <path d="M45 30 C51 34, 51 44, 47 47 C44 44, 43 38, 42 33 Z" fill="#161110" />
      {/* Siyah çiçekli elbise + açık mavi hırka */}
      <path d="M14 62 C16 48, 23 46, 32 46 C41 46, 48 48, 50 62 Z" fill="#15161c" />
      <path d="M13 62 C15 48, 21 46, 26 46 L25 62 Z" fill="#a3bdd2" />
      <path d="M51 62 C49 48, 43 46, 38 46 L39 62 Z" fill="#a3bdd2" />
      <circle cx="30" cy="53" r="1.5" fill="#f9a8d4" />
      <circle cx="34" cy="57" r="1.5" fill="#fda4af" />
      <circle cx="32" cy="50" r="1.2" fill="#fef08a" />
      {/* Boyun & Yüz */}
      <rect x="28" y="39" width="8" height="8" rx="3" fill="#edc19e" />
      <ellipse cx="32" cy="29.5" rx="12.5" ry="13.5" fill="#edc19e" />
      {/* Ortadan ayrılmış saç ve üst tokalar */}
      <path
        d="M19.5 27 C19.5 16, 25 13, 32 13 C39 13, 44.5 16, 44.5 27 C41 21, 36 18.5, 32 18 C28 18.5, 23 21, 19.5 27 Z"
        fill="#161110"
      />
      <circle cx="24" cy="16" r="2.6" fill="#161110" />
      <circle cx="40" cy="16" r="2.6" fill="#161110" />
      {/* Gözler & neşeli gülümseme */}
      <circle cx="27" cy="29.5" r="2" fill="#1c1410" />
      <circle cx="37" cy="29.5" r="2" fill="#1c1410" />
      <circle cx="23.5" cy="33" r="2.2" fill="rgba(244,114,182,0.32)" />
      <circle cx="40.5" cy="33" r="2.2" fill="rgba(244,114,182,0.32)" />
      <path d="M27.5 36.2 Q32 40.5 36.5 36.2" fill="none" stroke="#be6262" strokeWidth="1.9" strokeLinecap="round" />
    </svg>
  );
}

export default function GameHUD({
  hud,
  questState,
  muted,
  onToggleMute,
  onSwitchChar,
  onInteract,
  onBrainstorm,
  onToggleCrouch,
  onJump,
  onOpenMap,
  onOpenJournal,
  onLockPointer,
}) {
  const objective = getActiveObjective(questState);
  const activeId = hud.activeCharId || 'yasir';

  const toRadar = (wx, wz) => ({
    left: `${50 + (wx / 46) * 44}%`,
    top: `${50 + (wz / 42) * 44}%`,
  });

  const targetLm = LANDMARKS.find((l) => l.id === objective.targetLandmark);

  return (
    <div className="i24-hud">
      {/* ÜST SOL: Ana Sayfa + Yasir & Zeynep Karakter Değiştirme Kartları */}
      <div className="i24-top-left">
        <div className="i24-nav-row">
          <Link to="/" className="i24-pill-btn home">
            ← Ana Sayfa
          </Link>
          <span className="i24-era-badge">🏛️ 1724 İSTANBUL</span>
          {hud.nearLandmark && (
            <span className="i24-loc-badge">
              {hud.nearLandmark.icon} {hud.nearLandmark.short}
            </span>
          )}
        </div>

        <div className="i24-char-cards">
          {['yasir', 'zeynep'].map((cid) => {
            const spec = CHARACTERS[cid];
            const isActive = activeId === cid;
            return (
              <button
                key={cid}
                type="button"
                className={`i24-char-card ${cid}${isActive ? ' active' : ''}`}
                onClick={() => onSwitchChar(cid)}
                title={`${spec.name} karakterine geç (TAB / Q)`}
              >
                {cid === 'yasir' ? <YasirAvatarSvg /> : <ZeynepAvatarSvg />}
                <div className="i24-char-meta">
                  <div className="i24-char-name-row">
                    <strong>{spec.name}</strong>
                    {isActive && <span className="i24-active-tag">AKTİF</span>}
                  </div>
                  <small>{spec.title}</small>
                  {isActive && (
                    <span className="i24-posture-pill">{hud.posture}</span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* ÜST ORTA: Aktif Görev & 3 Zaman Yadigarı Göstergesi */}
      <div className="i24-top-center">
        <div className="i24-obj-card">
          <div className="i24-obj-head">
            <span className="i24-obj-chap">{objective.chapter}</span>
            <div className="i24-relic-dots" title="Toplanan Zaman Parçaları">
              <span className={questState.gotUsturlab ? 'lit' : ''}>⚙️</span>
              <span className={questState.gotCompass ? 'lit' : ''}>🧭</span>
              <span className={questState.gotTulipSeal ? 'lit' : ''}>🌷</span>
            </div>
          </div>
          <h3>{objective.title}</h3>
          <p>{objective.detail}</p>
        </div>
      </div>

      {/* ÜST SAĞ: Canlı Mini Mahalle Radarı & Araç Düğmeleri */}
      <div className="i24-top-right">
        <div className="i24-tool-row">
          <button
            type="button"
            className="i24-pill-btn"
            onClick={onOpenMap}
            title="Mahalle & Define Haritası (M)"
          >
            🗺️ Harita (M)
          </button>
          <button
            type="button"
            className="i24-pill-btn"
            onClick={onOpenJournal}
            title="Görev Defteri & İpuçları (J)"
          >
            📖 Defter (J)
          </button>
          <button
            type="button"
            className="i24-pill-btn icon"
            onClick={onLockPointer}
            title="Serbest Fare Bakışı (Tıkla, ESC ile çık)"
          >
            🖱️
          </button>
          <button
            type="button"
            className="i24-pill-btn icon"
            onClick={onToggleMute}
            aria-label="Ses Aç/Kapat"
          >
            {muted ? '🔇' : '🔊'}
          </button>
        </div>

        <button
          type="button"
          className="i24-radar"
          onClick={onOpenMap}
          title="Büyük haritayı aç (M)"
        >
          <span className="i24-radar-n">K</span>
          {LANDMARKS.map((lm) => {
            const pos = toRadar(lm.x, lm.z);
            const isTarget = targetLm?.id === lm.id;
            return (
              <span
                key={lm.id}
                className={`i24-radar-lm${isTarget ? ' target' : ''}`}
                style={pos}
                title={lm.name}
              >
                {lm.icon}
              </span>
            );
          })}
          {hud.positions?.yasir && (
            <span
              className="i24-radar-player yasir"
              style={toRadar(hud.positions.yasir.x, hud.positions.yasir.z)}
              title="Yasir"
            >
              Y
            </span>
          )}
          {hud.positions?.zeynep && (
            <span
              className="i24-radar-player zeynep"
              style={toRadar(hud.positions.zeynep.x, hud.positions.zeynep.z)}
              title="Zeynep"
            >
              Z
            </span>
          )}
        </button>
      </div>

      {/* ALT ORTA: Etkileşim & Fikir Alışverişi Düğmeleri + Envanter + Kısa Kontroller */}
      <div className="i24-bottom-dock">
        <div className="i24-action-prompts">
          {hud.prompt && (
            <button
              type="button"
              className="i24-prompt-btn interact"
              onClick={onInteract}
            >
              <kbd>F</kbd>
              <span>
                {hud.prompt.icon} {hud.prompt.label}
              </span>
            </button>
          )}

          {hud.siblingsNear ? (
            <button
              type="button"
              className="i24-prompt-btn brainstorm"
              onClick={onBrainstorm}
            >
              <kbd>B</kbd>
              <span>🤝 Yasir & Zeynep — Fikir Alışverişi Yap!</span>
            </button>
          ) : (
            <div className="i24-dist-pill">
              Kardeşler arası mesafe:{' '}
              <strong>{Math.round(hud.siblingDist || 0)} m</strong> (Buluşmak
              için TAB ile diğer kardeşi yanına getir)
            </div>
          )}
        </div>

        {/* Envanter ve Hızlı Hareket Çubuğu */}
        <div className="i24-hotbar-row">
          <div className="i24-inventory-bar">
            {questState.inventory.length === 0 ? (
              <span className="i24-inv-empty">
                🎒 Çanta boş — Mahallede eşyaları ve ipuçlarını topla
              </span>
            ) : (
              questState.inventory.map((itemId) => {
                const it = ITEMS[itemId];
                if (!it) return null;
                return (
                  <button
                    key={itemId}
                    type="button"
                    className={`i24-inv-slot${it.isRelic ? ' relic' : ''}`}
                    title={`${it.name}: ${it.desc}`}
                    onClick={() => {
                      if (itemId === 'define_haritasi') onOpenMap();
                      else onOpenJournal();
                    }}
                  >
                    <span className="i24-inv-ic">{it.icon}</span>
                    <span className="i24-inv-nm">{it.name}</span>
                  </button>
                );
              })
            )}
          </div>

          <div className="i24-quick-btns">
            <button
              type="button"
              className={`i24-act-chip${hud.isCrouching ? ' on' : ''}`}
              onClick={onToggleCrouch}
            >
              Eğil (C)
            </button>
            <button type="button" className="i24-act-chip" onClick={onJump}>
              Zıpla (Space)
            </button>
            <button
              type="button"
              className="i24-act-chip"
              onClick={() => onSwitchChar()}
            >
              Kardeş Değiştir (TAB)
            </button>
          </div>
        </div>

        <div className="i24-controls-bar">
          <span>
            <kbd>WASD</kbd> Yürü
          </span>
          <span>
            <kbd>SHIFT</kbd> Koş
          </span>
          <span>
            <kbd>SPACE</kbd> Zıpla
          </span>
          <span>
            <kbd>C</kbd> Eğil
          </span>
          <span>
            <kbd>F</kbd> Al/Ver/Konuş
          </span>
          <span>
            <kbd>TAB</kbd> Yasir ⇄ Zeynep
          </span>
          <span>
            <kbd>B</kbd> Fikir Alışverişi
          </span>
          <span>
            <kbd>Fare Sürükle</kbd> 360° Bakış
          </span>
        </div>
      </div>
    </div>
  );
}
