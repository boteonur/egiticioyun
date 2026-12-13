import { sumPanMass } from '../../utils/kutleUtils';

export default function KutleSonucModal({
  isOpen,
  isSingle,
  roundNumber = 1,
  targetScore,
  singleEndReason = null,
  p1Name,
  p2Name,
  p1Balls = [],
  p2Balls = [],
  myRole = 'p1',
  seriesScore = null,
  rematchRequest = null,
  onNextRound,
  onReplay,
  onRequestRematch,
  onAcceptRematch,
  onDeclineRematch,
  onInspectQuestions,
  onBackToLobby,
}) {
  if (!isOpen) return null;

  const p1Mass = sumPanMass(p1Balls);
  const p2Mass = sumPanMass(p2Balls);

  if (isSingle) {
    // 33 ve aşağısı başarısız, 33'ün üzeri (en az 34) başarılı
    const passed = p1Mass > targetScore;
    const isPanFullStop = !passed && singleEndReason === 'pan-full';
    const isImpossibleStop = !passed && singleEndReason === 'impossible';

    let headingText = 'Hedef Kütleye Ulaşılamadı';
    let subText = `Sonraki tura geçmek için baskülde ${targetScore} kütlenin üzerine çıkmalısın (en az ${
      targetScore + 1
    }).`;

    if (passed) {
      headingText = `${roundNumber}. Tur Tamamlandı!`;
      subText = `Harika strateji! ${targetScore} kütle sınırının üzerine çıkarak sonraki tura geçmeye hak kazandın.`;
    } else if (isPanFullStop) {
      headingText = 'Kefe Doldu — Oyun Sona Erdi';
      subText =
        p1Mass < targetScore
          ? `Ne yazık ki kefe doldu ve ${targetScore} puanın altında kaldığın için sonraki tura geçmeye hak kazanamadın.`
          : `Ne yazık ki kefe doldu ve ${targetScore} puanın üstüne çıkamadığın için sonraki tura geçmeye hak kazanamadın.`;
    } else if (isImpossibleStop) {
      headingText = 'Oyun Sona Erdi';
      subText = `Ne yazık ki ${targetScore} puan üstüne çıkma ihtimalin kalmadı.`;
    }

    return (
      <div className="kt-modal-overlay">
        <div className="kt-modal-card">
          <div className="kt-modal-icon">
            {passed ? '🏆' : isPanFullStop || isImpossibleStop ? '⚠️' : '⚖️'}
          </div>
          <h2>{headingText}</h2>
          <p
            className={`kt-modal-sub${
              isPanFullStop || isImpossibleStop ? ' kt-early-fail-alert' : ''
            }`}
          >
            {subText}
          </p>

          <div className="kt-result-scores single">
            <div className={`kt-res-box ${passed ? 'win' : ''}`}>
              <span>Baskül Göstergesi</span>
              <strong>{p1Mass}</strong>
              <small>
                Hedef: {targetScore} Üstü • {p1Balls.length}/6 Top
              </small>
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
              className="kt-sec-btn kt-inspect-btn"
              onClick={onInspectQuestions}
            >
              🔎 Soruları & Cevapları İncele
            </button>

            <button
              type="button"
              className="kt-ghost-btn"
              onClick={onBackToLobby}
            >
              Ana Lobiye Dön
            </button>
          </div>

          <p className="kt-modal-tip">
            💡 Kefedeki toplara ve alttaki kaçan toplar simgesine tıklayarak
            doğru cevapları görebilirsiniz.
          </p>
        </div>
      </div>
    );
  }

  // 2 Oyunculu Sonuç
  const isTie = p1Mass === p2Mass;
  const winnerRole = isTie ? null : p1Mass > p2Mass ? 'p1' : 'p2';
  const iWon = winnerRole === myRole;
  const winnerName = winnerRole === 'p1' ? p1Name : p2Name;

  const p1Wins = seriesScore?.p1 || 0;
  const p2Wins = seriesScore?.p2 || 0;

  const rmStatus = rematchRequest?.status || null;
  const rmFromMe = rematchRequest?.fromRole === myRole;
  const isPendingFromMe = rmStatus === 'pending' && rmFromMe;
  const isPendingFromOpp = rmStatus === 'pending' && !rmFromMe;
  const isDeclined = rmStatus === 'declined';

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

        {/* İki Oyuncu Arası Toplam Seri Skoru */}
        <div className="kt-series-modal-box" aria-label="Toplam Skor">
          <span className="kt-series-label">TOPLAM SKOR</span>
          <div className="kt-series-row">
            <span className="kt-series-player">{p1Name}</span>
            <strong className="kt-series-nums">
              {p1Wins} <em>—</em> {p2Wins}
            </strong>
            <span className="kt-series-player">{p2Name}</span>
          </div>
        </div>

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

        {/* Tekrar Oyna Daveti / Kabul & Red Alanı */}
        {isPendingFromOpp && (
          <div className="kt-rematch-invite-box">
            <p>
              🎮 <strong>{rematchRequest?.fromName || 'Rakibin'}</strong> tekrar
              oynamak için davet gönderdi!
            </p>
            <div className="kt-rematch-decision-row">
              <button
                type="button"
                className="kt-primary-btn kt-accept-btn"
                onClick={onAcceptRematch}
              >
                ✓ Kabul Et
              </button>
              <button
                type="button"
                className="kt-sec-btn kt-decline-btn"
                onClick={onDeclineRematch}
              >
                ✕ Reddet
              </button>
            </div>
          </div>
        )}

        {isPendingFromMe && (
          <div className="kt-rematch-status-note pending">
            ⏳ Rakibine tekrar oynama daveti gönderildi, yanıt bekleniyor...
          </div>
        )}

        {isDeclined && (
          <div className="kt-rematch-status-note declined">
            {rematchRequest?.byRole === myRole
              ? 'Tekrar oynama davetini reddettin.'
              : `✕ ${
                  rematchRequest?.byName || 'Rakibin'
                } tekrar oynama davetini reddetti.`}
          </div>
        )}

        <div className="kt-modal-actions">
          {!isPendingFromOpp && (
            <button
              type="button"
              disabled={isPendingFromMe}
              className="kt-primary-btn multi"
              onClick={onRequestRematch}
            >
              {isPendingFromMe
                ? '⏳ Davet Yanıtı Bekleniyor...'
                : '🔄 Tekrar Oyna'}
            </button>
          )}

          <button
            type="button"
            className="kt-sec-btn kt-inspect-btn"
            onClick={onInspectQuestions}
          >
            🔎 Soruları & Cevapları İncele
          </button>

          <button
            type="button"
            className="kt-ghost-btn"
            onClick={onBackToLobby}
          >
            Lobiden Ayrıl
          </button>
        </div>

        <p className="kt-modal-tip">
          💡 Kefelerdeki toplara ve alttaki kaçan toplar simgesine tıklayarak
          doğru cevapları görebilirsiniz.
        </p>
      </div>
    </div>
  );
}
