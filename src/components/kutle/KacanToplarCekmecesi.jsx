export default function KacanToplarCekmecesi({
  isSingle = false,
  escapedBalls = [],
  ballHistory = {},
  isOpen = false,
  selectedBallIndex = null,
  onToggleOpen,
  onSelectBall,
}) {
  if (!Array.isArray(escapedBalls) || escapedBalls.length === 0) {
    return null;
  }

  return (
    <div className={`kt-escaped-dock${isOpen ? ' open' : ''}`}>
      {isOpen && (
        <div
          className="kt-escaped-popover"
          role="dialog"
          aria-label="Kaçan ve Başarısız Toplar"
        >
          <div className="kt-escaped-head">
            <span>
              {isSingle
                ? `Başarısız & Dışarı Giden Toplar (${escapedBalls.length})`
                : `Kaçan Toplar (${escapedBalls.length})`}
            </span>
            <button
              type="button"
              className="kt-escaped-close"
              aria-label="Kapat"
              onClick={onToggleOpen}
            >
              ✕
            </button>
          </div>
          <p className="kt-escaped-hint">
            Soruyu ve doğru cevabını görmek için bir topa tıklayın:
          </p>
          <div className="kt-escaped-grid">
            {escapedBalls.map((q) => {
              const entry = ballHistory?.[q.ballIndex];
              const isMissed = isSingle
                ? !entry?.correct
                : !entry?.p1Answer?.correct && !entry?.p2Answer?.correct;
              const isSelected = selectedBallIndex === q.ballIndex;

              return (
                <button
                  key={q.ballIndex}
                  type="button"
                  className={`kt-escaped-item${isSelected ? ' selected' : ''}${
                    isMissed ? ' missed' : ' out'
                  }`}
                  onClick={() => onSelectBall(q.ballIndex)}
                  title={`${q.ballIndex + 1}. Top (Kütle: ${q.mass})`}
                >
                  <span className={`kt-ball kt-escaped-ball metal-${q.metal}`}>
                    <span className="kt-ball-num">{q.mass}</span>
                  </span>
                  <small className="kt-escaped-idx">
                    #{q.ballIndex + 1} {isMissed ? '✕' : '↗'}
                  </small>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <button
        type="button"
        className={`kt-escaped-trigger${isOpen ? ' active' : ''}`}
        onClick={onToggleOpen}
        title="Kaçan ve başarısız olunan topların sorularını incele"
      >
        <span className="kt-escaped-ic" aria-hidden="true">
          🕳️
        </span>
        <span>{isSingle ? 'Başarısız / Kaçan Toplar' : 'Kaçan Toplar'}</span>
        <strong className="kt-escaped-badge">{escapedBalls.length}</strong>
      </button>
    </div>
  );
}
