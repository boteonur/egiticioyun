import { useEffect, useId, useRef } from 'react';
import { CATS, ICON, TL } from '../../data/kadimDilData';
import { getTimerDashoffset } from '../../utils/kadimDilUtils';

const QUESTION_RING_R = 36.7;
const QUESTION_RING_CIRC = 2 * Math.PI * QUESTION_RING_R;

function DecorativeDivider() {
  const uid = useId();
  const leftId = `kdDivL-${uid}`;
  const rightId = `kdDivR-${uid}`;

  return (
    <div className="core-divider" aria-hidden="true">
      <svg
        className="core-divider-svg"
        viewBox="0 0 260 22"
        fill="none"
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <linearGradient
            id={leftId}
            x1="0"
            y1="11"
            x2="108"
            y2="11"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="currentColor" stopOpacity="0" />
            <stop offset="35%" stopColor="currentColor" stopOpacity="0.6" />
            <stop offset="100%" stopColor="currentColor" stopOpacity="0.95" />
          </linearGradient>
          <linearGradient
            id={rightId}
            x1="152"
            y1="11"
            x2="260"
            y2="11"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="currentColor" stopOpacity="0.95" />
            <stop offset="65%" stopColor="currentColor" stopOpacity="0.6" />
            <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
          </linearGradient>
        </defs>

        <path
          d="M 6 11 Q 56 9.6 106 11 Q 56 12.4 6 11 Z"
          fill={`url(#${leftId})`}
        />
        <path
          d="M 254 11 Q 204 9.6 154 11 Q 204 12.4 254 11 Z"
          fill={`url(#${rightId})`}
        />

        <circle cx="97" cy="11" r="1.6" fill="currentColor" opacity="0.85" />
        <circle cx="163" cy="11" r="1.6" fill="currentColor" opacity="0.85" />
        <path
          d="M 111 11 L 114.5 7.5 L 118 11 L 114.5 14.5 Z"
          fill="currentColor"
          opacity="0.72"
        />
        <path
          d="M 142 11 L 145.5 7.5 L 149 11 L 145.5 14.5 Z"
          fill="currentColor"
          opacity="0.72"
        />

        <path
          d="M 130 2.5 L 132.8 8.2 L 138.5 11 L 132.8 13.8 L 130 19.5 L 127.2 13.8 L 121.5 11 L 127.2 8.2 Z"
          fill="currentColor"
        />
        <circle cx="130" cy="11" r="1.8" fill="#0d1240" />
      </svg>
    </div>
  );
}

export default function HarfHalkasi({
  items,
  statuses,
  currentIndex,
  timeLeft,
  isPlaying,
  cat,
  roundIndex,
  ringAnimKey,
  adminMode,
  reviewMode = false,
  mobileFocusMode = false,
  muted = false,
  onToggleMute,
  answerValue = '',
  currentHints = {},
  feedback = null,
  onFocusInput,
  onLetterClick,
  onReportItem,
}) {
  const n = items.length;
  const orbSize =
    n > 2
      ? Math.min(12, Number((88 * Math.sin(Math.PI / n)).toFixed(3)))
      : 12;
  const currentItem = currentIndex >= 0 ? items[currentIndex] : null;
  const dashOffset = getTimerDashoffset(isPlaying ? timeLeft : TL, TL);
  const isWarn = isPlaying && timeLeft <= 10;
  const totalProgress = isPlaying ? Math.max(0, Math.min(1, timeLeft / TL)) : 1;
  const qHue = Math.round(totalProgress * 130);
  const qColor = `hsl(${qHue}, 85%, 50%)`;

  const activeLetterRef = useRef(null);
  const activeBoxRef = useRef(null);

  const answerWords = currentItem ? currentItem.a.split(' ') : [];
  const userWords = answerValue.split(' ');
  const activeWordIdx = currentItem
    ? Math.min(Math.max(userWords.length - 1, 0), answerWords.length - 1)
    : 0;
  const questionLen = currentItem?.q?.length || 0;
  const qSizeClass =
    questionLen > 100 ? 'q-xl' : questionLen > 68 ? 'q-lg' : '';
  const boxesDensityClass =
    answerWords.length >= 7
      ? 'dense-xl'
      : answerWords.length >= 4
      ? 'dense-md'
      : '';
  const okCount = statuses.filter((s) => s === 'ok').length;

  useEffect(() => {
    if (!mobileFocusMode) return;
    activeLetterRef.current?.scrollIntoView({
      inline: 'center',
      block: 'nearest',
      behavior: 'smooth',
    });
  }, [mobileFocusMode, currentIndex]);

  useEffect(() => {
    if (!isPlaying || !currentItem || feedback?.text) return;
    activeBoxRef.current?.scrollIntoView({
      block: 'nearest',
      inline: 'nearest',
      behavior: 'smooth',
    });
  }, [isPlaying, currentItem, activeWordIdx, currentIndex, feedback]);

  const renderAnswerContent = () =>
    feedback?.text ? (
      <div
        id="msg"
        style={
          feedback.type === 'ok'
            ? { color: 'var(--ok)' }
            : feedback.type === 'bad'
            ? { color: 'var(--bd)' }
            : undefined
        }
      >
        {feedback.text}
      </div>
    ) : (
      <div
        id="boxes"
        className={boxesDensityClass}
        tabIndex={0}
        aria-label="Cevap kutuları"
        onClick={() => onFocusInput?.()}
      >
        {answerWords.map((word, idx) => {
          const typed = userWords[idx] || '';
          const hint = currentHints[idx];
          const isActive = idx === activeWordIdx;
          const showEndTail =
            Boolean(typed) &&
            hint?.pos === 'end' &&
            typed.length < word.length;

          return (
            <div
              key={idx}
              ref={isActive ? activeBoxRef : null}
              className={`bx${isActive ? ' on' : ''}${hint ? ' hinted' : ''}`}
              style={{ minWidth: `${Math.min(word.length + 1, 10)}ch` }}
            >
              {typed ? (
                <>
                  <span className="bx-typed">{typed}</span>
                  {showEndTail && (
                    <span className="bx-hint-tail" aria-hidden="true">
                      …{hint.char}
                    </span>
                  )}
                </>
              ) : hint ? (
                hint.pos === 'end' ? (
                  <span className="bx-hint bx-hint-end">
                    <span className="bx-hint-dots">···</span>
                    <span className="bx-hint-char">{hint.char}</span>
                  </span>
                ) : (
                  <span className="bx-hint bx-hint-start">
                    <span className="bx-hint-char">{hint.char}</span>
                    <span className="bx-hint-dots">···</span>
                  </span>
                )
              ) : (
                ''
              )}
            </div>
          );
        })}
      </div>
    );

  if (mobileFocusMode && isPlaying && currentItem) {
    return (
      <div className="kd-mobile-focus">
        <div className="mf-strip-wrap">
          <div className="mf-meta">
            <span className="mf-cat">
              {ICON[cat]} {CATS[cat]} • Oyun {roundIndex + 1}
            </span>
            <div className="mf-meta-right">
              <span className="mf-stat ok">✔ {okCount}</span>
              <span className={`mf-stat tm${isWarn ? ' warn' : ''}`}>
                ⏱ {timeLeft}s
              </span>
              <button
                type="button"
                className="mf-mute"
                aria-label="Ses aç/kapat"
                onMouseDown={(e) => e.preventDefault()}
                onClick={onToggleMute}
              >
                {muted ? '🔇' : '🔊'}
              </button>
            </div>
          </div>

          <div className="mf-progress-track" aria-hidden="true">
            <div
              className="mf-progress-bar"
              style={{
                width: `${totalProgress * 100}%`,
                background: qColor,
                boxShadow: `0 0 8px ${qColor}`,
              }}
            />
          </div>

          <div className="mf-letters" aria-label="Harf sırası">
            {items.map((it, i) => {
              const statusClass = statuses[i] || '';
              const isCur = i === currentIndex;
              return (
                <div
                  key={`${it.h}-${i}`}
                  ref={isCur ? activeLetterRef : null}
                  className={`mf-L ${statusClass} ${isCur ? 'cur' : ''}`.trim()}
                >
                  {it.h}
                </div>
              );
            })}
          </div>
        </div>

        <div className="mf-card" onClick={() => onFocusInput?.()}>
          <div className="mf-top">
            <div id="q" className={qSizeClass}>
              {currentItem.q}
            </div>
          </div>

          <DecorativeDivider />

          <div className="mf-bottom">{renderAnswerContent()}</div>
        </div>
      </div>
    );
  }

  const canClickLetters = reviewMode || (!isPlaying && adminMode);

  return (
    <div
      key={ringAnimKey}
      className={`kd-ring ${!isPlaying && !reviewMode ? 'in' : ''}${
        canClickLetters ? ' clickable' : ''
      }`}
      style={{ '--orb': orbSize }}
    >
      {items.map((it, i) => {
        const angle = -Math.PI / 2 + (2 * Math.PI * i) / n;
        const left = `${50 + 44 * Math.cos(angle)}%`;
        const top = `${50 + 44 * Math.sin(angle)}%`;
        const statusClass = statuses[i] || '';
        const curClass = i === currentIndex ? 'cur' : '';

        return (
          <div
            key={`${it.h}-${i}`}
            className={`L ${statusClass} ${curClass}`.trim()}
            style={{ left, top, '--i': i }}
            onClick={() => {
              if (canClickLetters && onLetterClick) {
                onLetterClick(it, i);
              }
            }}
            role={canClickLetters ? 'button' : undefined}
            tabIndex={canClickLetters ? 0 : undefined}
            onKeyDown={(e) => {
              if (canClickLetters && (e.key === 'Enter' || e.key === ' ')) {
                e.preventDefault();
                onLetterClick?.(it, i);
              }
            }}
          >
            {it.h}
          </div>
        );
      })}

      <svg className="tp" viewBox="0 0 100 100" aria-hidden="true">
        <circle className="tb" cx="50" cy="50" r="44" />
        <circle
          id="arc"
          className={`ta${isWarn ? ' warn' : ''}`}
          cx="50"
          cy="50"
          r="44"
          style={{ strokeDashoffset: dashOffset }}
        />
        <circle className="qtb" cx="50" cy="50" r={QUESTION_RING_R} />
        <circle
          className={`qta${isPlaying ? ' live' : ''}`}
          cx="50"
          cy="50"
          r={QUESTION_RING_R}
          style={{
            strokeDasharray: QUESTION_RING_CIRC,
            strokeDashoffset: QUESTION_RING_CIRC * (1 - totalProgress),
            stroke: qColor,
            filter: `drop-shadow(0 0 1.6px ${qColor})`,
          }}
        />
      </svg>

      <div
        className={`core${
          (isPlaying || reviewMode) && currentItem ? ' playing' : ''
        }`}
        id="core"
      >
        {reviewMode ? (
          currentItem ? (
            <div className="core-play core-review">
              <div className="core-top">
                <div id="q" className={qSizeClass}>
                  {currentItem.q}
                </div>
              </div>

              <DecorativeDivider />

              <div className="core-bottom core-review-bottom">
                <div id="msg" className="kd-review-ans">
                  {currentItem.a}
                </div>
                <button
                  type="button"
                  className="kd-report-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    onReportItem?.(currentItem);
                  }}
                >
                  ⚠️ Hata Bildir
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="em">{ICON[cat]}</div>
              <small>
                Cevabını görmek için
                <br />
                halkadaki bir harfe tıklayın
              </small>
            </>
          )
        ) : isPlaying && currentItem ? (
          <div className="core-play">
            <div className="core-top">
              <div id="q" className={qSizeClass}>
                {currentItem.q}
              </div>
            </div>

            <DecorativeDivider />

            <div className="core-bottom">{renderAnswerContent()}</div>
          </div>
        ) : (
          <>
            <div className="em">{ICON[cat]}</div>
            <small>
              {CATS[cat]} •{' '}
              {roundIndex >= 0 ? `Oyun ${roundIndex + 1}` : 'Akıllı Karma'}
              <br />
              {items.length} harf
            </small>
          </>
        )}
      </div>
    </div>
  );
}
