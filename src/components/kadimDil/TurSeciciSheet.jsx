import { CATS, TC } from '../../data/kadimDilData';

export default function TurSeciciSheet({
  isOpen,
  cat,
  roundCount,
  selectedRound,
  originX,
  onSelectRound,
}) {
  return (
    <div
      id="sheet"
      className={isOpen ? 'open' : ''}
      style={{
        '--cc': TC[cat],
        '--ox': `${originX}px`,
        transformOrigin: `${originX}px 100%`,
      }}
      onClick={(e) => e.stopPropagation()}
    >
      <h3 id="sh">
        {CATS[cat]} oyunları ({roundCount})
      </h3>
      <div className="nums" id="nums">
        {Array.from({ length: roundCount }, (_, i) => (
          <button
            key={i}
            type="button"
            className={i === selectedRound ? 'sel' : ''}
            style={{ '--i': Math.min(i, 10) }}
            onClick={() => onSelectRound(i)}
          >
            {i + 1}
          </button>
        ))}
      </div>
    </div>
  );
}
