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
  canInspectBalls = false,
  selectedBallIndex = null,
  onBallClick = null,
}) {
  const totalMass = sumPanMass(balls);
  const isFull = balls.length >= PAN_CAPACITY;
  const targetPassed = targetScore != null && totalMass > targetScore;
  const neededForPass =
    targetScore != null ? Math.max(0, targetScore + 1 - totalMass) : 0;

  return (
    <div
      className={`kt-scale-unit${isMe ? ' is-me' : ''}${
        highlightTarget ? ' is-target' : ''
      }${isFull ? ' is-full' : ''}${canInspectBalls ? ' inspectable' : ''}`}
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
                const isSelected =
                  placedBall && selectedBallIndex === placedBall.index;
                return (
                  <div
                    key={slotIdx}
                    className={`kt-pan-slot ${placedBall ? 'filled' : 'empty'}`}
                  >
                    {placedBall ? (
                      <div
                        className={`kt-ball kt-pan-ball metal-${placedBall.metal}${
                          canInspectBalls ? ' clickable' : ''
                        }${isSelected ? ' selected' : ''}`}
                        onClick={
                          canInspectBalls && onBallClick
                            ? () => onBallClick(placedBall)
                            : undefined
                        }
                        role={canInspectBalls ? 'button' : undefined}
                        tabIndex={canInspectBalls ? 0 : undefined}
                        title={
                          canInspectBalls
                            ? `${placedBall.index + 1}. Topun sorusunu ve cevabını gör`
                            : undefined
                        }
                        onKeyDown={
                          canInspectBalls && onBallClick
                            ? (e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                  e.preventDefault();
                                  onBallClick(placedBall);
                                }
                              }
                            : undefined
                        }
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
            <span>Tur Hedefi: {targetScore} Üstü</span>
            <span className={targetPassed ? 'ok' : ''}>
              {targetPassed ? '✓ Hedef Aşıldı' : `Gereken: +${neededForPass}`}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
