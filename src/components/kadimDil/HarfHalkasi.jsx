import { CATS, ICON, TL } from '../../data/kadimDilData';
import { getTimerDashoffset } from '../../utils/kadimDilUtils';

const QUESTION_RING_R = 36.7;
const QUESTION_RING_CIRC = 2 * Math.PI * QUESTION_RING_R;

export default function HarfHalkasi({
  items,
  statuses,
  currentIndex,
  timeLeft,
  isPlaying,
  cat,
  roundIndex,
  ringAnimKey,
  adminMode,
  previewImg,
  onLetterClick,
}) {
  const n = items.length;
  const currentItem = currentIndex >= 0 ? items[currentIndex] : null;
  const dashOffset = getTimerDashoffset(isPlaying ? timeLeft : TL, TL);
  const isWarn = isPlaying && timeLeft <= 10;
  const totalProgress = isPlaying ? Math.max(0, Math.min(1, timeLeft / TL)) : 1;
  const qHue = Math.round(totalProgress * 130);
  const qColor = `hsl(${qHue}, 85%, 50%)`;

  return (
    <div
      key={ringAnimKey}
      className={`kd-ring ${!isPlaying ? 'in' : ''}`}
    >
      {items.map((it, i) => {
        const angle = -Math.PI / 2 + (2 * Math.PI * i) / n;
        const left = `${50 + 44 * Math.cos(angle)}%`;
        const top = `${50 + 44 * Math.sin(angle)}%`;
        const statusClass = statuses[i] || '';
        const curClass = i === currentIndex ? 'cur' : '';

        return (
          <div
            key={`${it.h}-${i}`}
            className={`L ${statusClass} ${curClass}`.trim()}
            style={{ left, top, '--i': i }}
            onClick={() => {
              if (!isPlaying && adminMode && onLetterClick) {
                onLetterClick(it);
              }
            }}
            role={!isPlaying && adminMode ? 'button' : undefined}
            tabIndex={!isPlaying && adminMode ? 0 : undefined}
            onKeyDown={(e) => {
              if (!isPlaying && adminMode && (e.key === 'Enter' || e.key === ' ')) {
                e.preventDefault();
                onLetterClick?.(it);
              }
            }}
          >
            {it.h}
          </div>
        );
      })}

      <svg className="tp" viewBox="0 0 100 100" aria-hidden="true">
        <circle className="tb" cx="50" cy="50" r="44" />
        <circle
          id="arc"
          className={`ta${isWarn ? ' warn' : ''}`}
          cx="50"
          cy="50"
          r="44"
          style={{ strokeDashoffset: dashOffset }}
        />
        <circle className="qtb" cx="50" cy="50" r={QUESTION_RING_R} />
        <circle
          className={`qta${isPlaying ? ' live' : ''}`}
          cx="50"
          cy="50"
          r={QUESTION_RING_R}
          style={{
            strokeDasharray: QUESTION_RING_CIRC,
            strokeDashoffset: QUESTION_RING_CIRC * (1 - totalProgress),
            stroke: qColor,
            filter: `drop-shadow(0 0 1.6px ${qColor})`,
          }}
        />
      </svg>

      <div className="core" id="core">
        {previewImg ? (
          <img src={previewImg} alt="" />
        ) : isPlaying && currentItem ? (
          currentItem.img ? (
            <img src={currentItem.img} alt="" />
          ) : (
            <>
              <div className="em">{ICON[cat]}</div>
              <small>Görsel alanı</small>
            </>
          )
        ) : (
          <>
            <div className="em">{ICON[cat]}</div>
            <small>
              {CATS[cat]} • Oyun {roundIndex + 1}
              <br />
              {items.length} harf
            </small>
          </>
        )}
      </div>
    </div>
  );
}
