import { sumPanMass } from '../../utils/kutleUtils';

export default function KutleSonucModal({
  isOpen,
  isSingle,
  roundNumber = 1,
  targetScore,
  p1Name,
  p2Name,
  p1Balls = [],
  p2Balls = [],
  myRole = 'p1',
  onNextRound,
  onReplay,
  onBackToLobby,
}) {
  if (!isOpen) return null;

  const p1Mass = sumPanMass(p1Balls);
  const p2Mass = sumPanMass(p2Balls);

  if (isSingle) {
    const passed = p1Mass >= targetScore;
    return (
      <div className="kt-modal-overlay">
        <div className="kt-modal-card">
          <div className="kt-modal-icon">{passed ? '🏆' : '⚖️'}</div>
          <h2>
            {passed
              ? `${roundNumber}. Tur Tamamlandı!`
              : 'Hedef Kütleye Ulaşılamadı'}
          </h2>
          <p className="kt-modal-sub">
            {passed
              ? `Harika strateji! En az ${targetScore} hedefini aşarak sonraki tura geçmeye hak kazandın.`
              : `Sonraki tura geçmek için baskülde en az ${targetScore} kütle toplamalısın.`}
          </p>

          <div className="kt-result-scores single">
            <div className={`kt-res-box ${passed ? 'win' : ''}`}>
              <span>Baskül Göstergesi</span>
              <strong>{p1Mass}</strong>
              <small>Hedef: {targetScore} • {p1Balls.length}/6 Top</small>
            </div>
          </div>

          <div className="kt-modal-actions">
            {passed ? (
              <button
                type="button"
                className="kt-primary-btn"
                onClick={onNextRound}
              >
                🚀 {roundNumber + 1}. Tura Geç
              </button>
            ) : (
              <button
                type="button"
                className="kt-primary-btn"
                onClick={onReplay}
              >
                🔄 Tekrar Dene
              </button>
            )}
            <button
              type="button"
              className="kt-ghost-btn"
              onClick={onBackToLobby}
            >
              Ana Lobiye Dön
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 2 Oyunculu Sonuç
  const isTie = p1Mass === p2Mass;
  const winnerRole = isTie ? null : p1Mass > p2Mass ? 'p1' : 'p2';
  const iWon = winnerRole === myRole;
  const winnerName = winnerRole === 'p1' ? p1Name : p2Name;

  return (
    <div className="kt-modal-overlay">
      <div className="kt-modal-card">
        <div className="kt-modal-icon">
          {isTie ? '🤝' : iWon ? '🏆' : '⚖️'}
        </div>
        <h2>
          {isTie
            ? 'Kütleler Eşit — Berabere!'
            : iWon
            ? 'Tebrikler, Kazandın!'
            : `${winnerName} Kazandı!`}
        </h2>
        <p className="kt-modal-sub">
          15 metal top tamamlandı. Dijital baskül sonuçları:
        </p>

        <div className="kt-result-scores">
          <div className={`kt-res-box ${winnerRole === 'p1' ? 'win' : ''}`}>
            <span>{p1Name}</span>
            <strong>{p1Mass}</strong>
            <small>{p1Balls.length}/6 Top</small>
          </div>
          <div className={`kt-res-box ${winnerRole === 'p2' ? 'win' : ''}`}>
            <span>{p2Name}</span>
            <strong>{p2Mass}</strong>
            <small>{p2Balls.length}/6 Top</small>
          </div>
        </div>

        <div className="kt-modal-actions">
          <button
            type="button"
            className="kt-primary-btn"
            onClick={onReplay}
          >
            🔄 Rövanş Oyna
          </button>
          <button
            type="button"
            className="kt-ghost-btn"
            onClick={onBackToLobby}
          >
            Lobiden Ayrıl
          </button>
        </div>
      </div>
    </div>
  );
}
