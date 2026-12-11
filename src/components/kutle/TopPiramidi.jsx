import { PYRAMID_ROWS } from '../../data/kutleQuestions';

export default function TopPiramidi({ currentBallIndex, phase }) {
  return (
    <div className="kt-pyramid" aria-label="15 Metal Top Piramidi">
      {PYRAMID_ROWS.map((row, rIdx) => (
        <div key={rIdx} className="kt-pyramid-row">
          {row.map((ball) => {
            const isPast = ball.index < currentBallIndex;
            const isCurrent = ball.index === currentBallIndex && phase !== 'finished';
            const isOpening = isCurrent && phase === 'opening';

            let stateClass = 'pending';
            if (isPast) stateClass = 'used';
            else if (isOpening) stateClass = 'opening';
            else if (isCurrent) stateClass = 'active';

            return (
              <div
                key={ball.index}
                className={`kt-ball-wrap ${stateClass}`}
              >
                {isCurrent && (
                  <span className="kt-ball-aura" aria-hidden="true" />
                )}
                <div className={`kt-ball metal-${ball.metal} ${stateClass}`}>
                  <span className="kt-ball-num">{ball.mass}</span>
                </div>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}
