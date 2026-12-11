import { useState } from 'react';
import { QUESTION_TIME_LIMIT } from '../../data/kutleQuestions';

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export default function SoruSahnesi({
  phase, // 'opening' | 'question'
  question,
  ballNumber, // 1..15
  timeLeft,
  mySubmittedAnswer,
  opponentAnswered = false,
  isMulti = false,
  onSubmitAnswer,
}) {
  const [textVal, setTextVal] = useState('');

  if (!question) return null;

  if (phase === 'opening') {
    return (
      <div className="kt-stage-card kt-opening-stage" aria-live="polite">
        <div className="kt-magic-burst">
          <span className="kt-magic-ring r1" />
          <span className="kt-magic-ring r2" />
          <span className="kt-magic-sparks" />
          <div className={`kt-ball kt-hero-ball metal-${question.metal}`}>
            <span className="kt-ball-num">{question.mass}</span>
          </div>
        </div>
        <div className="kt-opening-caption">
          {ballNumber}. Top Açılıyor...
        </div>
      </div>
    );
  }

  const hasAnswered = mySubmittedAnswer !== null && mySubmittedAnswer !== undefined;
  const timeRatio = Math.max(0, Math.min(1, timeLeft / QUESTION_TIME_LIMIT));

  return (
    <div className="kt-stage-card kt-question-card">
      <div className="kt-q-top">
        <div className="kt-q-ball-pill">
          <div className={`kt-ball kt-mini-ball metal-${question.metal}`}>
            <span className="kt-ball-num">{question.mass}</span>
          </div>
          <span>Top {ballNumber} / 15</span>
        </div>

        <span className="kt-q-type-tag">
          {question.type === 'mcq'
            ? 'Çoktan Seçmeli'
            : question.type === 'tf'
            ? 'Doğru / Yanlış'
            : 'Kelime Cevapla'}
        </span>

        <span className={`kt-q-timer${timeLeft <= 5 ? ' warn' : ''}`}>
          ⏱ {timeLeft}s
        </span>
      </div>

      <div className="kt-q-bar-track" aria-hidden="true">
        <div
          className={`kt-q-bar-fill${timeLeft <= 5 ? ' warn' : ''}`}
          style={{ width: `${timeRatio * 100}%` }}
        />
      </div>

      <h3 className="kt-q-text">{question.q}</h3>

      {question.type === 'mcq' && Array.isArray(question.options) && (
        <div className="kt-mcq-grid">
          {question.options.map((opt, idx) => {
            const isPicked = mySubmittedAnswer === opt;
            return (
              <button
                key={opt}
                type="button"
                disabled={hasAnswered}
                className={`kt-opt-btn${isPicked ? ' picked' : ''}`}
                onClick={() => onSubmitAnswer(opt)}
              >
                <span className="kt-opt-letter">{OPTION_LETTERS[idx]}</span>
                <span className="kt-opt-label">{opt}</span>
              </button>
            );
          })}
        </div>
      )}

      {question.type === 'tf' && (
        <div className="kt-tf-grid">
          {['DOĞRU', 'YANLIŞ'].map((choice) => {
            const isPicked = mySubmittedAnswer === choice;
            const cls = choice === 'DOĞRU' ? 'true-btn' : 'false-btn';
            return (
              <button
                key={choice}
                type="button"
                disabled={hasAnswered}
                className={`kt-tf-btn ${cls}${isPicked ? ' picked' : ''}`}
                onClick={() => onSubmitAnswer(choice)}
              >
                <span>{choice === 'DOĞRU' ? '✓' : '✕'}</span>
                <span>{choice}</span>
              </button>
            );
          })}
        </div>
      )}

      {question.type === 'text' && (
        <form
          className="kt-text-form"
          onSubmit={(e) => {
            e.preventDefault();
            if (hasAnswered || !textVal.trim()) return;
            onSubmitAnswer(textVal.trim());
          }}
        >
          <input
            type="text"
            value={hasAnswered ? mySubmittedAnswer : textVal}
            disabled={hasAnswered}
            onChange={(e) => setTextVal(e.target.value)}
            placeholder="Tek kelimelik cevabı yazın..."
            autoComplete="off"
            autoFocus
          />
          <button
            type="submit"
            disabled={hasAnswered || !textVal.trim()}
            className="kt-submit-btn"
          >
            Gönder
          </button>
        </form>
      )}

      {isMulti && hasAnswered && (
        <div className="kt-wait-note">
          {opponentAnswered
            ? 'Cevaplar kontrol ediliyor...'
            : '✓ Cevabın kilitlendi! Rakibinin yanıtlaması bekleniyor...'}
        </div>
      )}
    </div>
  );
}
