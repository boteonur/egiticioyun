import { PAN_CAPACITY } from '../../data/kutleQuestions';
import { sumPanMass } from '../../utils/kutleUtils';

// Kefe üzerinde 6 yuva: yerleşim sol alttan (0) başlayıp sağa (1, 2),
// sonra orta sıra soldan sağa (3, 4), en son tepe (5) olacak şekilde dizilir.
const PAN_SLOT_ROWS = [
  [5],
  [3, 4],
  [0, 1, 2],
];

export default function DijitalBaskul({
  title,
  isMe = false,
  isSingle = false,
  targetScore = null,
  balls = [],
  impactKey = 0,
  highlightTarget = false,
}) {
  const totalMass = sumPanMass(balls);
  const isFull = balls.length >= PAN_CAPACITY;

  return (
    <div
      className={`kt-scale-unit${isMe ? ' is-me' : ''}${
        highlightTarget ? ' is-target' : ''
      }${isFull ? ' is-full' : ''}`}
    >
      {/* Kefe Üzerindeki 6 Top Yuvası (3 - 2 - 1 Piramit) */}
      <div
        key={impactKey}
        className={`kt-pan-assembly${impactKey > 0 ? ' impact' : ''}`}
      >
        <div className="kt-pan-slots" aria-label="Kefe top yuvaları (maksimum 6 top)">
          {PAN_SLOT_ROWS.map((row, rIdx) => (
            <div key={rIdx} className="kt-pan-slot-row">
              {row.map((slotIdx) => {
                const placedBall = balls[slotIdx];
                return (
                  <div
                    key={slotIdx}
                    className={`kt-pan-slot ${placedBall ? 'filled' : 'empty'}`}
                  >
                    {placedBall ? (
                      <div
                        className={`kt-ball kt-pan-ball metal-${placedBall.metal}`}
                      >
                        <span className="kt-ball-num">{placedBall.mass}</span>
                      </div>
                    ) : (
                      <span className="kt-slot-ghost-dot" aria-hidden="true" />
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>

        {/* Metal Kefe Tablası ve Boyun */}
        <div className="kt-pan-tray">
          <div className="kt-pan-dish" />
          <div className="kt-pan-stem" />
        </div>
      </div>

      {/* Dijital Baskül Gövdesi */}
      <div className="kt-scale-body">
        <div className="kt-scale-header">
          <span className="kt-scale-owner">
            {title}
            {isMe && !isSingle && <em className="kt-me-pill">SEN</em>}
          </span>
          <span className={`kt-cap-badge${isFull ? ' full' : ''}`}>
            {isFull ? 'DOLU 6/6' : `${balls.length}/${PAN_CAPACITY} TOP`}
          </span>
        </div>

        <div className="kt-lcd-frame">
          <div className="kt-lcd-glare" aria-hidden="true" />
          <span className="kt-lcd-digits">
            {String(totalMass).padStart(2, '0')}
          </span>
        </div>

        {isSingle && targetScore != null && (
          <div className="kt-scale-target">
            <span>Tur Hedefi: {targetScore}</span>
            <span className={totalMass >= targetScore ? 'ok' : ''}>
              {totalMass >= targetScore ? '✓ Hedef Aşıldı' : `Kalan: ${targetScore - totalMass}`}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
