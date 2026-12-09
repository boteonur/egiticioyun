import { useEffect, useRef, useState } from 'react';

const MAX_REPORT_LEN = 300;

export default function HataBildirModal({ item, onClose, onSubmit }) {
  const [details, setDetails] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const closeTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      clearTimeout(closeTimerRef.current);
    };
  }, []);

  if (!item) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const clean = details.trim();
    if (!clean) {
      setErrorMsg('Lütfen hata hakkında kısa bir detay giriniz.');
      return;
    }

    setSubmitting(true);
    setErrorMsg('');
    try {
      await onSubmit(item, clean.slice(0, MAX_REPORT_LEN));
      setSubmitted(true);
      closeTimerRef.current = setTimeout(() => {
        onClose();
      }, 1500);
    } catch {
      setErrorMsg('Bildirim gönderilemedi, lütfen tekrar deneyin.');
      setSubmitting(false);
    }
  };

  return (
    <div
      className="kd-report-overlay"
      onClick={() => {
        if (!submitted) onClose();
      }}
    >
      <div
        className="kd-report-card"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Hata Bildir"
      >
        {submitted ? (
          <div className="kd-report-thanks">
            <div className="kd-report-thanks-ic">✅</div>
            <h3>Katkınız için teşekkür ederiz</h3>
            <p>Bildiriminiz yöneticiye iletildi.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="kd-report-head">
              <h3>⚠️ Hata Bildir</h3>
              <button
                type="button"
                className="kd-report-x"
                aria-label="Kapat"
                onClick={onClose}
              >
                ✕
              </button>
            </div>

            <div className="kd-report-item">
              <span className="kd-report-letter">{item.h}</span>
              <span className="kd-report-ans">{item.a}</span>
            </div>

            <textarea
              rows={4}
              maxLength={MAX_REPORT_LEN}
              value={details}
              onChange={(e) => {
                setDetails(e.target.value.slice(0, MAX_REPORT_LEN));
                if (errorMsg) setErrorMsg('');
              }}
              placeholder="Hata hakkında detay giriniz"
              autoFocus
            />

            <div className="kd-report-meta">
              <span>{errorMsg ? <em className="err">{errorMsg}</em> : null}</span>
              <span className="cnt">
                {details.length}/{MAX_REPORT_LEN}
              </span>
            </div>

            <div className="kd-report-actions">
              <button type="submit" disabled={submitting}>
                {submitting ? 'Gönderiliyor...' : 'Gönder'}
              </button>
              <button type="button" className="sec" onClick={onClose}>
                Vazgeç
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
