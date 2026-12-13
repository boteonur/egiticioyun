import { PYRAMID_ROWS } from '../../data/kutleQuestions';

export default function TopPiramidi({
  currentBallIndex,
  phase,
  canInspect = false,
  inspectableMaxIndex = 14,
  selectedBallIndex = null,
  onBallClick = null,
}) {
  return (
    <div className="kt-pyramid" aria-label="15 Metal Top Piramidi">
      {PYRAMID_ROWS.map((row, rIdx) => (
        <div key={rIdx} className="kt-pyramid-row">
          {row.map((ball) => {
            const isFinished = phase === 'finished';
            const isBallInspectable =
              canInspect && ball.index <= inspectableMaxIndex;
            const isPast = !isFinished && ball.index < currentBallIndex;
            const isCurrent = ball.index === currentBallIndex && !isFinished;
            const isOpening = isCurrent && phase === 'opening';
            const isSelected =
              isFinished && isBallInspectable && selectedBallIndex === ball.index;

            let stateClass = 'pending';
            if (isFinished) {
              stateClass = isBallInspectable ? 'finished-inspect' : 'used';
            } else if (isPast) stateClass = 'used';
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
                    isBallInspectable ? ' clickable' : ''
                  }${isSelected ? ' selected' : ''}`}
                  onClick={
                    isBallInspectable && onBallClick
                      ? () => onBallClick(ball.index)
                      : undefined
                  }
                  role={isBallInspectable ? 'button' : undefined}
                  tabIndex={isBallInspectable ? 0 : undefined}
                  title={
                    isBallInspectable
                      ? `${ball.index + 1}. Topun sorusunu ve cevabını gör`
                      : undefined
                  }
                  onKeyDown={
                    isBallInspectable && onBallClick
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
