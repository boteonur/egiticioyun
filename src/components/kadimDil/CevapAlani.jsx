import { TL } from '../../data/kadimDilData';

export default function CevapAlani({
  isPlaying,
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
}) {
  const hintShortcutLabel = isApplePlatform ? '⌘ Cmd' : 'Ctrl';

  return (
    <>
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
            <button
              className="hint-btn"
              id="hint"
              type="button"
              disabled={!canUseHint}
              title={`İpucu (${hintShortcutLabel})`}
              onClick={onHint}
            >
              💡 İpucu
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
