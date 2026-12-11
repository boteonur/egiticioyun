import { useEffect, useRef, useState } from 'react';
import { QUICK_EMOJIS, QUICK_MESSAGES } from '../../data/kutleQuestions';

export default function KutleHizliSohbet({
  messages = [],
  myRole,
  onSendMessage,
}) {
  const [open, setOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [floatingMsg, setFloatingMsg] = useState(null);
  const [cooldown, setCooldown] = useState(false);

  const lastSeenIdRef = useRef(
    messages.length > 0 ? messages[messages.length - 1].id : null
  );
  const floatTimerRef = useRef(null);
  const openRef = useRef(open);

  useEffect(() => {
    openRef.current = open;
  }, [open]);

  useEffect(() => {
    if (!messages.length) return;
    const latest = messages[messages.length - 1];
    if (!latest || latest.id === lastSeenIdRef.current) return;

    lastSeenIdRef.current = latest.id;
    setFloatingMsg(latest);
    clearTimeout(floatTimerRef.current);
    floatTimerRef.current = setTimeout(() => {
      setFloatingMsg(null);
    }, 3600);

    if (!openRef.current && latest.senderRole !== myRole) {
      setUnreadCount((c) => c + 1);
    }
  }, [messages, myRole]);

  useEffect(() => {
    return () => clearTimeout(floatTimerRef.current);
  }, []);

  const triggerSend = (text, isEmoji = false) => {
    if (cooldown) return;
    setCooldown(true);
    onSendMessage?.(text, isEmoji);
    setTimeout(() => setCooldown(false), 1100);
  };

  return (
    <div className="kt-chat-corner">
      {/* Gelen/Giden Anlık Baloncuk */}
      {floatingMsg && !open && (
        <div
          key={floatingMsg.id}
          className={`kt-chat-toast ${
            floatingMsg.senderRole === myRole ? 'mine' : 'opp'
          }`}
        >
          <span className="kt-chat-toast-author">{floatingMsg.senderName}:</span>
          <span
            className={`kt-chat-toast-body ${
              floatingMsg.isEmoji ? 'emoji' : ''
            }`}
          >
            {floatingMsg.text}
          </span>
        </div>
      )}

      {/* Minimal Açılır Pencere */}
      {open && (
        <div className="kt-chat-drawer" onClick={(e) => e.stopPropagation()}>
          <div className="kt-chat-head">
            <span>💬 Hızlı İleti & Emoji</span>
            <button
              type="button"
              aria-label="Sohbeti kapat"
              onClick={() => setOpen(false)}
            >
              ✕
            </button>
          </div>

          {messages.length > 0 && (
            <div className="kt-chat-log">
              {messages.slice(-6).map((m) => (
                <div
                  key={m.id}
                  className={`kt-chat-line ${
                    m.senderRole === myRole ? 'mine' : 'opp'
                  }`}
                >
                  <strong>{m.senderName}:</strong>{' '}
                  <span>{m.text}</span>
                </div>
              ))}
            </div>
          )}

          <div className="kt-emoji-strip">
            {QUICK_EMOJIS.map((em) => (
              <button
                key={em}
                type="button"
                disabled={cooldown}
                onClick={() => triggerSend(em, true)}
              >
                {em}
              </button>
            ))}
          </div>

          <div className="kt-preset-list">
            {QUICK_MESSAGES.map((msg) => (
              <button
                key={msg}
                type="button"
                disabled={cooldown}
                onClick={() => triggerSend(msg, false)}
              >
                {msg}
              </button>
            ))}
          </div>
        </div>
      )}

      <button
        type="button"
        className={`kt-corner-fab chat ${open ? 'open' : ''}`}
        aria-label="Hızlı Mesajlaşma"
        title="Hazır İleti ve Emoji Gönder"
        onClick={() => {
          setOpen((prev) => {
            const next = !prev;
            if (next) setUnreadCount(0);
            return next;
          });
        }}
      >
        💬
        {unreadCount > 0 && !open && (
          <span className="kt-chat-badge">{unreadCount}</span>
        )}
      </button>
    </div>
  );
}
