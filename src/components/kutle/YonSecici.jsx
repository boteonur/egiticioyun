import { PAN_CAPACITY } from '../../data/kutleQuestions';
import { sumPanMass } from '../../utils/kutleUtils';

export default function YonSecici({
  isSingle,
  question,
  choiceTimeLeft,
  myRole, // 'p1' | 'p2'
  myCorrect,
  oppCorrect,
  myChoice,
  p1Name,
  p2Name,
  p1Balls = [],
  p2Balls = [],
  onSelectDirection, // single: 'take' | 'discard' ; multi: 'p1' | 'p2'
}) {
  if (!question) return null;

  if (isSingle) {
    const panFull = p1Balls.length >= PAN_CAPACITY;
    const currentMass = sumPanMass(p1Balls);

    return (
      <div className="kt-stage-card kt-choice-card">
        <div className="kt-choice-badge ok">✓ DOĞRU CEVAP! ({question.answer})</div>

        <div className="kt-choice-hero">
          <div className={`kt-ball kt-hero-ball metal-${question.metal}`}>
            <span className="kt-ball-num">{question.mass}</span>
          </div>
          <div className="kt-choice-info">
            <h4>Bu topu ne yapmak istiyorsun?</h4>
            <p>
              Kefendeki yer: <strong>{p1Balls.length}/{PAN_CAPACITY}</strong> •
              Mevcut kütle: <strong>{currentMass}</strong>
            </p>
          </div>
        </div>

        <div className="kt-choice-actions">
          <button
            type="button"
            disabled={panFull}
            className="kt-dir-btn take"
            onClick={() => onSelectDirection('take')}
          >
            <span className="kt-dir-ic">⚖️</span>
            <span className="kt-dir-title">AL</span>
            <small>
              {panFull ? 'Kefen Dolu (6/6)' : 'Kendi kefene yerleştir'}
            </small>
          </button>

          <button
            type="button"
            className="kt-dir-btn discard"
            onClick={() => onSelectDirection('discard')}
          >
            <span className="kt-dir-ic">↗️</span>
            <span className="kt-dir-title">AT</span>
            <small>Yuvarlayıp dışarı gönder</small>
          </button>
        </div>
      </div>
    );
  }

  // 2 Oyunculu Mod
  const myTargetKey = myRole;
  const oppTargetKey = myRole === 'p1' ? 'p2' : 'p1';
  const myBalls = myRole === 'p1' ? p1Balls : p2Balls;
  const oppBalls = myRole === 'p1' ? p2Balls : p1Balls;
  const oppName = myRole === 'p1' ? p2Name : p1Name;

  const bothCorrect = myCorrect && oppCorrect;
  const hasChosen = Boolean(myChoice);

  // Eğer sadece ben doğru bildiysem, dolu kefeye gönderme uyarısı gösterilebilir
  const myPanFull = myBalls.length >= PAN_CAPACITY;
  const oppPanFull = oppBalls.length >= PAN_CAPACITY;

  if (!myCorrect && oppCorrect) {
    return (
      <div className="kt-stage-card kt-choice-card">
        <div className="kt-choice-badge bad">
          ✕ Doğru Cevap: {question.answer}
        </div>
        <div className="kt-choice-hero">
          <div className={`kt-ball kt-hero-ball metal-${question.metal}`}>
            <span className="kt-ball-num">{question.mass}</span>
          </div>
          <div className="kt-choice-info">
            <h4>{oppName} doğru cevap verdi!</h4>
            <p>
              Rakibin şu anda bu topun hangi kefeye gideceğini seçiyor... ({choiceTimeLeft}s)
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="kt-stage-card kt-choice-card">
      <div className="kt-choice-head-row">
        <div className="kt-choice-badge ok">
          {bothCorrect
            ? '⚡ İKİNİZ DE DOĞRU BİLDİNİZ!'
            : `✓ DOĞRU BİLDİN! (${question.answer})`}
        </div>
        <span className="kt-q-timer">⏱ {choiceTimeLeft}s</span>
      </div>

      <div className="kt-choice-hero">
        <div className={`kt-ball kt-hero-ball metal-${question.metal}`}>
          <span className="kt-ball-num">{question.mass}</span>
        </div>
        <div className="kt-choice-info">
          <h4>Topun gideceği yönü seç!</h4>
          <p>
            {bothCorrect
              ? 'İkiniz de kendi kefenize veya ikiniz de rakibe isterseniz top dışarı gider; aynı kefeyi seçerseniz o kefeye yerleşir!'
              : 'Sadece sen doğru bildiğin için topun kaderi tamamen senin elinde!'}
          </p>
        </div>
      </div>

      <div className="kt-choice-actions">
        <button
          type="button"
          disabled={hasChosen || (!bothCorrect && myPanFull && !oppPanFull)}
          className={`kt-dir-btn take${
            myChoice === myTargetKey ? ' selected' : ''
          }`}
          onClick={() => onSelectDirection(myTargetKey)}
        >
          <span className="kt-dir-ic">⬇️</span>
          <span className="kt-dir-title">Kendi Kefeme Al</span>
          <small>
            Kefen: {myBalls.length}/{PAN_CAPACITY} • Kütle: {sumPanMass(myBalls)}
            {myPanFull ? ' (DOLU)' : ''}
          </small>
        </button>

        <button
          type="button"
          disabled={hasChosen || (!bothCorrect && oppPanFull && !myPanFull)}
          className={`kt-dir-btn send-opp${
            myChoice === oppTargetKey ? ' selected' : ''
          }`}
          onClick={() => onSelectDirection(oppTargetKey)}
        >
          <span className="kt-dir-ic">🎯</span>
          <span className="kt-dir-title">Rakibin Kefesine Gönder</span>
          <small>
            {oppName}: {oppBalls.length}/{PAN_CAPACITY} • Kütle: {sumPanMass(oppBalls)}
            {oppPanFull ? ' (DOLU)' : ''}
          </small>
        </button>
      </div>

      {hasChosen && bothCorrect && (
        <div className="kt-wait-note">
          ✓ Yön seçimin kilitlendi! Rakibinin kararı bekleniyor...
        </div>
      )}
    </div>
  );
}
