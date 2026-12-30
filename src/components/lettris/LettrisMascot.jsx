import { useEffect, useState } from 'react';

const CONFETTI_PIECES = Array.from({ length: 24 }).map((_, i) => {
  const angle = (-155 + (i / 23) * 130) * (Math.PI / 180);
  const dist = 54 + (i % 5) * 16;
  const colors = ['#f59e0b', '#fb7185', '#38bdf8', '#10b981', '#a855f7', '#facc15'];
  return {
    id: i,
    tx: `${Math.round(Math.cos(angle) * dist)}px`,
    ty: `${Math.round(Math.sin(angle) * dist - 18)}px`,
    rot: `${(i % 2 === 0 ? 1 : -1) * (180 + (i % 4) * 90)}deg`,
    color: colors[i % colors.length],
    delay: `${(i % 4) * 0.04}s`,
    isRound: i % 3 === 0,
  };
});

export default function LettrisMascot({ reaction, gameStatus }) {
  const [waveState, setWaveState] = useState(null);
  const [expiredReactionId, setExpiredReactionId] = useState(0);

  useEffect(() => {
    if (!reaction || !reaction.id) return undefined;
    const isRankUp = reaction.mood === 'rankup';
    const isBig = isRankUp || reaction.mood === 'confetti' || reaction.mood === 'flip' || reaction.mood === 'handstand';
    const duration = isRankUp ? 5500 : isBig ? 2900 : 2150;
    const timer = setTimeout(() => {
      setExpiredReactionId(reaction.id);
    }, duration);
    return () => clearTimeout(timer);
  }, [reaction]);

  const handleClick = () => {
    if (gameStatus === 'GAME_OVER') return;
    setWaveState({
      id: Date.now(),
      mood: 'wave',
    });
  };

  useEffect(() => {
    if (!waveState) return undefined;
    const timer = setTimeout(() => {
      setWaveState(null);
    }, 1800);
    return () => clearTimeout(timer);
  }, [waveState]);

  const propActive = reaction && reaction.id && reaction.id !== expiredReactionId ? reaction : null;
  const activeState = (waveState && (!propActive || waveState.id >= propActive.id))
    ? waveState
    : (propActive || { id: 0, mood: 'idle' });

  const mood = activeState.mood;
  const showConfetti = mood === 'rankup' || mood === 'confetti' || mood === 'flip' || mood === 'handstand';
  const starryEyes = showConfetti;
  const happyArcEyes = mood === 'clap' || mood === 'jump' || mood === 'oleyy' || mood === 'wave';

  return (
    <div className="kk-mascot-corner">
      {/* Yalnızca seviye atlama (unvan) kazanıldığında gösterilen konuşma balonu */}
      {activeState.announcement && (
        <div key={`ra-${activeState.id}`} className="kk-mascot-rank-bubble">
          {activeState.announcement}
        </div>
      )}

      {/* Konfeti Patlaması */}
      {showConfetti && (
        <div key={`cf-${activeState.id}`} className="kk-mascot-confetti" aria-hidden="true">
          {CONFETTI_PIECES.map((piece) => (
            <span
              key={piece.id}
              className={`kk-confetti-piece ${piece.isRound ? 'round' : ''}`}
              style={{
                backgroundColor: piece.color,
                '--tx': piece.tx,
                '--ty': piece.ty,
                '--rot': piece.rot,
                animationDelay: piece.delay,
              }}
            />
          ))}
        </div>
      )}

      {/* Tıklanabilir Sevimli 3B Ahşap Küp Maskot */}
      <button
        type="button"
        className={`kk-mascot-btn mood-${mood}`}
        onClick={handleClick}
        title="Bana tıkla!"
        aria-label="Lettris maskotu"
      >
        <div key={`body-${activeState.id}`} className="kk-mascot-anim">
          <svg
            viewBox="0 0 116 124"
            width="92"
            height="98"
            className="kk-mascot-svg"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="msFront" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#fde68a" />
                <stop offset="55%" stopColor="#fbbf24" />
                <stop offset="100%" stopColor="#f59e0b" />
              </linearGradient>
              <linearGradient id="msTop" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#fffbeb" />
                <stop offset="100%" stopColor="#fde68a" />
              </linearGradient>
              <linearGradient id="msSide" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#f59e0b" />
                <stop offset="100%" stopColor="#d97706" />
              </linearGradient>
            </defs>

            {/* Zemin gölgesi */}
            <ellipse cx="58" cy="112" rx="28" ry="6" fill="#0f172a" opacity="0.16" className="kk-ms-shadow" />

            {/* Bacaklar / Ayaklar */}
            <g className="kk-ms-feet">
              <g className="kk-ms-foot-l">
                <rect x="38" y="96" width="14" height="12" rx="6" fill="#d97706" />
                <ellipse cx="45" cy="106" rx="8" ry="4.5" fill="#92400e" />
              </g>
              <g className="kk-ms-foot-r">
                <rect x="64" y="96" width="14" height="12" rx="6" fill="#d97706" />
                <ellipse cx="71" cy="106" rx="8" ry="4.5" fill="#92400e" />
              </g>
            </g>

            {/* Sol ve Sağ Kollar */}
            <g className="kk-ms-arm-l">
              <rect x="11" y="64" width="22" height="11" rx="5.5" fill="#f59e0b" stroke="#b45309" strokeWidth="1.5" />
              <circle cx="13" cy="69.5" r="6.5" fill="#fef3c7" stroke="#d97706" strokeWidth="1.5" />
            </g>
            <g className="kk-ms-arm-r">
              <rect x="83" y="64" width="22" height="11" rx="5.5" fill="#f59e0b" stroke="#b45309" strokeWidth="1.5" />
              <circle cx="103" cy="69.5" r="6.5" fill="#fef3c7" stroke="#d97706" strokeWidth="1.5" />
            </g>

            {/* Alkış efekt çizgileri */}
            {mood === 'clap' && (
              <g className="kk-ms-clap-sparks" stroke="#f59e0b" strokeWidth="2.5" strokeLinecap="round">
                <line x1="58" y1="36" x2="58" y2="28" />
                <line x1="48" y1="40" x2="42" y2="34" />
                <line x1="68" y1="40" x2="74" y2="34" />
              </g>
            )}

            {/* Tepe yıldız filizi */}
            <g className="kk-ms-sprout">
              <path d="M58 32 Q60 22 58 16" stroke="#10b981" strokeWidth="3.2" strokeLinecap="round" fill="none" />
              <polygon
                points="58,5 61,12 68,12 62.5,16.5 64.5,23 58,19 51.5,23 53.5,16.5 48,12 55,12"
                fill="#fde047"
                stroke="#d97706"
                strokeWidth="1.2"
              />
            </g>

            {/* 3B Ahşap Küp Gövde */}
            <g className="kk-ms-cube">
              {/* Üst yüzey */}
              <polygon points="26,38 38,28 84,28 90,38" fill="url(#msTop)" stroke="#d97706" strokeWidth="1.4" strokeLinejoin="round" />
              {/* Sağ 3B yan yüzey */}
              <polygon points="84,28 90,38 90,94 84,100" fill="url(#msSide)" stroke="#b45309" strokeWidth="1.4" strokeLinejoin="round" />
              {/* Ön yüz */}
              <rect x="26" y="38" width="60" height="60" rx="14" fill="url(#msFront)" stroke="#d97706" strokeWidth="1.8" />
              {/* Üst parlak vernik */}
              <rect x="33" y="43" width="46" height="12" rx="6" fill="#ffffff" opacity="0.34" />

              {/* Allık yanaklar */}
              <ellipse cx="38" cy="76" rx="6" ry="3.8" fill="#fb7185" opacity="0.58" />
              <ellipse cx="74" cy="76" rx="6" ry="3.8" fill="#fb7185" opacity="0.58" />

              {/* Gözler */}
              {starryEyes ? (
                <g fill="#78350f">
                  <polygon points="44,57 46,61 50.5,61.5 47,64.5 48,69 44,66.5 40,69 41,64.5 37.5,61.5 42,61" />
                  <polygon points="68,57 70,61 74.5,61.5 71,64.5 72,69 68,66.5 64,69 65,64.5 61.5,61.5 66,61" />
                  <polygon points="44,58.5 45.2,61.3 48,61.8 45.8,63.5 46.5,66.2 44,64.8 41.5,66.2 42.2,63.5 40,61.8 42.8,61.3" fill="#fef08a" />
                  <polygon points="68,58.5 69.2,61.3 72,61.8 69.8,63.5 70.5,66.2 68,64.8 65.5,66.2 66.2,63.5 64,61.8 66.8,61.3" fill="#fef08a" />
                </g>
              ) : happyArcEyes ? (
                <g stroke="#451a03" strokeWidth="3.6" strokeLinecap="round" fill="none">
                  <path d="M38 66 Q44 58 50 66" />
                  <path d="M62 66 Q68 58 74 66" />
                </g>
              ) : (
                <g className="kk-ms-eyes">
                  <ellipse cx="44" cy="64" rx="5.2" ry="6" fill="#451a03" />
                  <circle cx="42.4" cy="61.8" r="2.1" fill="#ffffff" />
                  <ellipse cx="68" cy="64" rx="5.2" ry="6" fill="#451a03" />
                  <circle cx="66.4" cy="61.8" r="2.1" fill="#ffffff" />
                </g>
              )}

              {/* Ağız */}
              {showConfetti || mood === 'jump' || mood === 'oleyy' ? (
                <path d="M47 76 Q56 90 65 76 Z" fill="#9f1239" stroke="#451a03" strokeWidth="2" strokeLinejoin="round" />
              ) : (
                <path d="M48 76 Q56 84 64 76" stroke="#451a03" strokeWidth="3.2" strokeLinecap="round" fill="none" />
              )}
            </g>
          </svg>
        </div>
      </button>
    </div>
  );
}
