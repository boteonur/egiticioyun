export default function OyunSonuModal({ isOpen, statuses, onReplay }) {
  if (!isOpen) return null;

  const okCount = statuses.filter((v) => v === 'ok').length;
  const badCount = statuses.filter((v) => v === 'bad').length;
  const emptyCount = statuses.length - okCount - badCount;

  return (
    <div id="ov" style={{ display: 'flex' }}>
      <div id="ovc">
        <h2>Oyun bitti</h2>
        <p>
          ✔ {okCount} doğru &nbsp; ✖ {badCount} yanlış &nbsp; ● {emptyCount} boş
        </p>
        <button id="again" type="button" onClick={onReplay}>
          Tekrar oyna
        </button>
      </div>
    </div>
  );
}
