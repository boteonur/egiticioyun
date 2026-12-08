import { TL } from '../../data/kadimDilData';

export default function CevapAlani({
  isPlaying,
  currentItem,
  itemsLength,
  answerValue,
  onAnswerChange,
  inputRef,
  feedback,
  hasMic,
  micOn,
  onStartAskMic,
  onPass,
  onSubmit,
  onToggleMic,
}) {
  const answerWords = currentItem ? currentItem.a.split(' ') : [];
  const userWords = answerValue.split(' ');
  const activeWordIdx = currentItem
    ? Math.min(Math.max(userWords.length - 1, 0), answerWords.length - 1)
    : 0;

  return (
    <>
      <div id="q">
        {isPlaying && currentItem ? currentItem.q : null}
      </div>

      <div className="kd-answer-slot">
        {feedback?.text ? (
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
            tabIndex={0}
            aria-label="Cevap kutuları"
            onClick={() => inputRef.current?.focus()}
          >
            {isPlaying && currentItem
              ? answerWords.map((word, idx) => (
                  <div
                    key={idx}
                    className={`bx ${idx === activeWordIdx ? 'on' : ''}`}
                    style={{ minWidth: `${Math.min(word.length + 1, 12)}ch` }}
                  >
                    {userWords[idx] || ''}
                  </div>
                ))
              : null}
          </div>
        )}
      </div>

      <input
        ref={inputRef}
        id="inp"
        value={answerValue}
        onChange={(e) => onAnswerChange(e.target.value)}
        autoComplete="off"
        autoCapitalize="off"
        spellCheck={false}
        aria-label="Cevabınız"
      />

      <div className="row" id="ctl">
        {!isPlaying ? (
          <>
            <button id="go" type="button" onClick={onStartAskMic}>
              <span className="pl">▶</span>BAŞLA
            </button>
            <div className="sub">
              {itemsLength} harf • {TL} saniye • 🎤 mikrofon izni istenecek
            </div>
          </>
        ) : (
          <>
            <button className="ps" id="pas" type="button" onClick={onPass}>
              Pas
            </button>
            <button className="sec" id="ok" type="button" onClick={onSubmit}>
              Cevapla
            </button>
            {hasMic && (
              <button
                className={`mic ${micOn ? 'live' : ''}`}
                id="mc"
                type="button"
                onClick={onToggleMic}
              >
                {micOn ? '🎤 Dinliyor' : '🎤 Kapalı'}
              </button>
            )}
          </>
        )}
      </div>
    </>
  );
}
