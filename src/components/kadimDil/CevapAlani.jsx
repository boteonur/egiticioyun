import { TL } from '../../data/kadimDilData';

export default function CevapAlani({
  isPlaying,
  reviewMode = false,
  itemsLength,
  answerValue,
  onAnswerChange,
  inputRef,
  hasMic,
  micOn,
  canUseHint,
  isApplePlatform,
  onStartAskMic,
  onPass,
  onHint,
  onSubmit,
  onToggleMic,
  onReplay,
  onShowSummary,
}) {
  const hintShortcutLabel = isApplePlatform ? '⌘ Cmd' : 'Ctrl';

  const keepKeyboardFocus = (e) => {
    e.preventDefault();
  };

  return (
    <>
      <form
        className="kd-inp-form"
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit?.();
        }}
      >
        <input
          ref={inputRef}
          id="inp"
          type="text"
          name="kadimdil-answer"
          value={answerValue}
          onChange={(e) => onAnswerChange(e.target.value)}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          enterKeyHint="send"
          aria-label="Cevabınız"
        />
      </form>

      <div className="row" id="ctl">
        {reviewMode ? (
          <>
            <button
              type="button"
              className="sec"
              onClick={onShowSummary}
            >
              📊 Sonuç Özeti
            </button>
            <button
              type="button"
              onClick={onReplay}
            >
              🔄 Yeni Oyun
            </button>
          </>
        ) : !isPlaying ? (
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
            <button
              className="ps"
              id="pas"
              type="button"
              onMouseDown={keepKeyboardFocus}
              onClick={onPass}
            >
              Pas
            </button>
            <button
              className="hint-btn"
              id="hint"
              type="button"
              disabled={!canUseHint}
              title={`İpucu (${hintShortcutLabel})`}
              onMouseDown={keepKeyboardFocus}
              onClick={onHint}
            >
              💡 İpucu
            </button>
            <button
              className="sec"
              id="ok"
              type="button"
              onMouseDown={keepKeyboardFocus}
              onClick={onSubmit}
            >
              Cevapla
            </button>
            {hasMic && (
              <button
                className={`mic ${micOn ? 'live' : ''}`}
                id="mc"
                type="button"
                onMouseDown={keepKeyboardFocus}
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
