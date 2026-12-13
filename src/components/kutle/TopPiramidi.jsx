import { PYRAMID_ROWS } from '../../data/kutleQuestions';

export default function TopPiramidi({
  currentBallIndex,
  phase,
  canInspect = false,
  selectedBallIndex = null,
  onBallClick = null,
}) {
  return (
    <div className="kt-pyramid" aria-label="15 Metal Top Piramidi">
      {PYRAMID_ROWS.map((row, rIdx) => (
        <div key={rIdx} className="kt-pyramid-row">
          {row.map((ball) => {
            const isFinished = phase === 'finished';
            const isPast = !isFinished && ball.index < currentBallIndex;
            const isCurrent = ball.index === currentBallIndex && !isFinished;
            const isOpening = isCurrent && phase === 'opening';
            const isSelected = isFinished && selectedBallIndex === ball.index;

            let stateClass = 'pending';
            if (isFinished) stateClass = 'finished-inspect';
            else if (isPast) stateClass = 'used';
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
                <div
                  className={`kt-ball metal-${ball.metal} ${stateClass}${
                    canInspect ? ' clickable' : ''
                  }${isSelected ? ' selected' : ''}`}
                  onClick={
                    canInspect && onBallClick
                      ? () => onBallClick(ball.index)
                      : undefined
                  }
                  role={canInspect ? 'button' : undefined}
                  tabIndex={canInspect ? 0 : undefined}
                  title={
                    canInspect
                      ? `${ball.index + 1}. Topun sorusunu ve cevabını gör`
                      : undefined
                  }
                  onKeyDown={
                    canInspect && onBallClick
                      ? (e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            onBallClick(ball.index);
                          }
                        }
                      : undefined
                  }
                >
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
