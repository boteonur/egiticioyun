export default function YuvarlananTop({
  ball,
  destination, // 'p1' | 'p2' | 'out' | 'single-in' | 'single-out'
  reason,
}) {
  if (!ball || !destination) return null;

  return (
    <div className="kt-roll-stage" aria-live="polite">
      {reason && <div className="kt-roll-banner">{reason}</div>}
      <div className={`kt-rolling-orb-track dest-${destination}`}>
        <div className={`kt-ball kt-rolling-orb metal-${ball.metal}`}>
          <span className="kt-ball-num">{ball.mass}</span>
        </div>
      </div>
    </div>
  );
}
