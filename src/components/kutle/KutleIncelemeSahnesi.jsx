import { foldTurkish } from '../../utils/kadimDilUtils';

const LETTERS = ['A', 'B', 'C', 'D'];

export default function KutleIncelemeSahnesi({
  isSingle,
  question = null,
  historyEntry = null,
  p1Name = '1. Oyuncu',
  p2Name = '2. Oyuncu',
  myRole = 'p1',
  rematchRequest = null,
  onAcceptRematch = null,
  onDeclineRematch = null,
  onOpenResultModal,
  onOpenEscapedTray,
  escapedCount = 0,
}) {
  const incomingRematch =
    !isSingle &&
    rematchRequest?.status === 'pending' &&
    rematchRequest.fromRole &&
    rematchRequest.fromRole !== myRole;

  const renderRematchBanner = () => {
    if (!incomingRematch) return null;
    return (
      <div className="kt-rematch-live-bar">
        <span>
          🎮 <strong>{rematchRequest.fromName || 'Rakibin'}</strong> tekrar
          oynamak için davet gönderdi!
        </span>
        <div className="kt-rematch-live-btns">
          <button
            type="button"
            className="kt-rm-accept"
            onClick={onAcceptRematch}
          >
            ✓ Kabul Et
          </button>
          <button
            type="button"
            className="kt-rm-decline"
            onClick={onDeclineRematch}
          >
            ✕ Reddet
          </button>
        </div>
      </div>
    );
  };

  if (!question) {
    return (
      <div className="kt-stage-card kt-review-card empty">
        {renderRematchBanner()}
        <div className="kt-review-empty-icon">🔎</div>
        <h3>Soru & Doğru Cevap İnceleme Modu</h3>
        <p>
          Sorulan soruyu ve doğru cevabını görmek için{' '}
          <strong>kefelerdeki toplara</strong>
          {escapedCount > 0
            ? ' veya alt kısımdaki kaçan toplar simgesine'
            : ''}{' '}
          tıklayın.
        </p>
        <div className="kt-review-footer-btns">
          {escapedCount > 0 && (
            <button
              type="button"
              className="kt-sec-btn"
              onClick={onOpenEscapedTray}
            >
              🕳️ Kaçan Topları Aç ({escapedCount})
            </button>
          )}
          <button
            type="button"
            className="kt-sec-btn"
            onClick={onOpenResultModal}
          >
            📊 Sonuç Ekranına Dön
          </button>
        </div>
      </div>
    );
  }

  // Topun akıbet etiketi
  let statusBadge = { cls: 'neutral', text: 'Tamamlandı' };
  if (isSingle) {
    if (historyEntry?.destination === 'single-in') {
      statusBadge = { cls: 'ok', text: '✓ Kefeye Alındı' };
    } else if (historyEntry?.correct) {
      statusBadge = { cls: 'warn', text: '↗ Doğru Bilindi (Dışarı Atıldı)' };
    } else {
      statusBadge = { cls: 'bad', text: '✕ Başarısız / Kaçan Top' };
    }
  } else if (historyEntry) {
    if (historyEntry.destination === 'p1') {
      statusBadge = { cls: 'ok', text: `⚖️ ${p1Name} Kefesinde` };
    } else if (historyEntry.destination === 'p2') {
      statusBadge = { cls: 'ok', text: `⚖️ ${p2Name} Kefesinde` };
    } else {
      const anyCorrect =
        Boolean(historyEntry.p1Answer?.correct) ||
        Boolean(historyEntry.p2Answer?.correct);
      statusBadge = anyCorrect
        ? { cls: 'warn', text: '↗ Kaçan Top (Yön Çakışması / Dolu Kefe)' }
        : { cls: 'bad', text: '✕ Kaçan Top (Doğru Cevap Verilemedi)' };
    }
  }

  const targetFolded = foldTurkish(String(question.answer || ''));
  const spUserAns = historyEntry?.userAnswer;
  const p1Ans = historyEntry?.p1Answer;
  const p2Ans = historyEntry?.p2Answer;

  return (
    <div className="kt-stage-card kt-review-card">
      {renderRematchBanner()}

      <div className="kt-q-top kt-review-top">
        <span className="kt-q-ball-pill">
          <span className={`kt-ball kt-mini-ball metal-${question.metal}`}>
            <span className="kt-ball-num">{question.mass}</span>
          </span>
          <span>{question.ballIndex + 1}. Top</span>
        </span>

        <span className={`kt-review-outcome ${statusBadge.cls}`}>
          {statusBadge.text}
        </span>
      </div>

      <p className="kt-q-text">{question.q}</p>

      {question.type === 'mcq' && Array.isArray(question.options) && (
        <div className="kt-mcq-grid kt-review-mcq">
          {question.options.map((opt, idx) => {
            const optFolded = foldTurkish(String(opt));
            const isRight = optFolded === targetFolded;
            const pickedWrongSingle =
              isSingle &&
              !isRight &&
              spUserAns != null &&
              foldTurkish(String(spUserAns)) === optFolded;
            const pickedWrongMulti =
              !isSingle &&
              !isRight &&
              ((p1Ans?.value != null &&
                foldTurkish(String(p1Ans.value)) === optFolded) ||
                (p2Ans?.value != null &&
                  foldTurkish(String(p2Ans.value)) === optFolded));

            return (
              <div
                key={`${idx}-${opt}`}
                className={`kt-opt-btn kt-review-opt${
                  isRight ? ' is-correct' : ''
                }${pickedWrongSingle || pickedWrongMulti ? ' is-wrong' : ''}`}
              >
                <span className="kt-opt-letter">
                  {isRight ? '✓' : LETTERS[idx] || idx + 1}
                </span>
                <span className="kt-opt-text">{opt}</span>
              </div>
            );
          })}
        </div>
      )}

      <div className="kt-review-answer-box">
        <span className="kt-review-ans-label">✓ Doğru Cevap:</span>
        <strong className="kt-review-ans-val">{question.answer}</strong>
      </div>

      {isSingle && historyEntry && (
        <div className="kt-review-player-line">
          <span>
            Senin Cevabın:{' '}
            <strong className={historyEntry.correct ? 'ok' : 'bad'}>
              {spUserAns != null && String(spUserAns).trim() !== ''
                ? spUserAns
                : 'Süre Doldu / Boş'}
            </strong>
          </span>
        </div>
      )}

      {!isSingle && historyEntry && (
        <div className="kt-review-player-line multi">
          <span>
            {p1Name}:{' '}
            <strong className={p1Ans?.correct ? 'ok' : 'bad'}>
              {p1Ans?.value != null && String(p1Ans.value).trim() !== ''
                ? p1Ans.value
                : 'Boş'}
            </strong>
          </span>
          <span>
            {p2Name}:{' '}
            <strong className={p2Ans?.correct ? 'ok' : 'bad'}>
              {p2Ans?.value != null && String(p2Ans.value).trim() !== ''
                ? p2Ans.value
                : 'Boş'}
            </strong>
          </span>
        </div>
      )}

      <div className="kt-review-footer-btns">
        <button
          type="button"
          className="kt-sec-btn"
          onClick={onOpenResultModal}
        >
          📊 Sonuç Ekranı
        </button>
      </div>
    </div>
  );
}
