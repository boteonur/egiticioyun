import { CATS, CAT_KEYS, ICON, TC } from '../../data/kadimDilData';

export default function KategoriSecici({ cat, rings, onSelectCategory }) {
  const activeIdx = CAT_KEYS.indexOf(cat);

  return (
    <div
      className="tabs"
      id="tabs"
      style={{ '--i': activeIdx, '--cc': TC[cat] }}
    >
      {CAT_KEYS.map((c) => (
        <button
          key={c}
          type="button"
          className={c === cat ? 'sel' : ''}
          style={{ '--cc': TC[c] }}
          onClick={(e) => {
            e.stopPropagation();
            onSelectCategory(c, e.currentTarget.getBoundingClientRect());
          }}
        >
          <span className="ic">{ICON[c]}</span>
          <span className="lb">{CATS[c]}</span>
          <i className="bd">{rings[c]?.length || 0}</i>
        </button>
      ))}
    </div>
  );
}
