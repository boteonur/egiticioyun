import { useState } from 'react';

export default function DialogueModal({ dialogue, onSelectChoice, onClose }) {
  const [followUpText, setFollowUpText] = useState('');

  if (!dialogue) return null;

  const handleChoice = (choice) => {
    if (choice.action) {
      onSelectChoice(choice.action);
    }
    if (choice.followUp) {
      setFollowUpText(choice.followUp);
    } else {
      setFollowUpText('');
      onClose();
    }
  };

  return (
    <div className="i24-dialogue-overlay" onClick={onClose}>
      <div
        className="i24-dialogue-box"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label={dialogue.speaker}
      >
        <div className="i24-dlg-header">
          <span className="i24-dlg-avatar">{dialogue.avatar || '💬'}</span>
          <div>
            <h3>{dialogue.speaker}</h3>
            <small>{dialogue.role}</small>
          </div>
          <button
            type="button"
            className="i24-dlg-close"
            onClick={onClose}
            aria-label="Kapat"
          >
            ✕
          </button>
        </div>

        <div className="i24-dlg-body">
          {(followUpText || dialogue.text).split('\n').map((line, i) => (
            <p key={i}>{line}</p>
          ))}
        </div>

        <div className="i24-dlg-choices">
          {followUpText ? (
            <button
              type="button"
              className="i24-dlg-btn primary"
              onClick={() => {
                setFollowUpText('');
                onClose();
              }}
            >
              Tamam, Devam Et →
            </button>
          ) : (
            (dialogue.choices || []).map((choice, idx) => (
              <button
                key={idx}
                type="button"
                className={`i24-dlg-btn${idx === 0 ? ' primary' : ''}`}
                onClick={() => handleChoice(choice)}
              >
                {choice.label}
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
