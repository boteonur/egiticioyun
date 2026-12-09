export default function OyunSonuModal({
  isOpen,
  statuses,
  onReplay,
  onReview,
}) {
  if (!isOpen) return null;

  const okCount = statuses.filter((v) => v === 'ok').length;
  const badCount = statuses.filter((v) => v === 'bad').length;
  const emptyCount = statuses.length - okCount - badCount;

  return (
    <div id="ov" style={{ display: 'flex' }} onClick={onReview}>
      <div id="ovc" onClick={(e) => e.stopPropagation()}>
        <h2>Oyun bitti</h2>
        <p>
          ✔ {okCount} doğru &nbsp; ✖ {badCount} yanlış &nbsp; ● {emptyCount} boş
        </p>

        <div className="ov-actions">
          <button id="ovReview" type="button" className="sec" onClick={onReview}>
            🔍 Cevapları Gör
          </button>
          <button id="again" type="button" onClick={onReplay}>
            Tekrar oyna
          </button>
        </div>

        <p className="ov-note">
          💡 Halkadaki harflere tıklayarak soruların doğru cevaplarını
          inceleyebilir ve hatalı gördüğünüz soruları bildirebilirsiniz.
        </p>
      </div>
    </div>
  );
}
