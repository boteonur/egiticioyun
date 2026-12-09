export default function KisayolRehberi({ hitKey, isApplePlatform = false }) {
  const shortcuts = [
    { key: 'Escape', label: 'Esc', desc: 'Kelimeyi sil' },
    { key: ' ', label: 'Space', desc: 'Diğer kelimeye geç' },
    { key: 'Enter', label: 'Enter', desc: 'Cevabı gönder' },
    { key: 'Tab', label: 'Tab', desc: 'Pas geç' },
    {
      key: 'Hint',
      label: isApplePlatform ? '⌘ Cmd' : 'Ctrl',
      desc: 'İpucu aç',
    },
  ];

  return (
    <aside className="keys" id="keys">
      <h4>Klavye kısayolları</h4>
      {shortcuts.map((s) => (
        <div
          key={s.label}
          className={`k ${hitKey === s.key ? 'hit' : ''}`}
          data-k={s.key}
        >
          <kbd>{s.label}</kbd>
          <span>{s.desc}</span>
        </div>
      ))}
      <div className="k">
        <kbd>🎤</kbd>
        <span>Tüm kelimeleri söyle, otomatik kontrol edilir</span>
      </div>
    </aside>
  );
}
