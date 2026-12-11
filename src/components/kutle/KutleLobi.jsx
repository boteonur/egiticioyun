import { useState } from 'react';
import { SINGLE_PLAYER_TARGET } from '../../data/kutleQuestions';

export default function KutleLobi({
  playerName,
  onPlayerNameChange,
  initialJoinCode = '',
  waitingRoomCode = '',
  roomPlayers = null,
  isHost = false,
  lobbyError = '',
  lobbyLoading = false,
  onStartSingle,
  onCreateRoom,
  onJoinRoom,
  onStartMultiGame,
  onLeaveRoom,
}) {
  const [joinCode, setJoinCode] = useState(initialJoinCode);
  const [copiedType, setCopiedType] = useState('');

  const handleCopy = async (text, type) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedType(type);
      setTimeout(() => setCopiedType(''), 2000);
    } catch {
      // Ignore clipboard permission failure
    }
  };

  if (waitingRoomCode) {
    const inviteUrl =
      typeof window !== 'undefined'
        ? `${window.location.origin}/kutle?oda=${waitingRoomCode}`
        : waitingRoomCode;
    const p1Ready = Boolean(roomPlayers?.p1?.name);
    const p2Ready = Boolean(roomPlayers?.p2?.name);

    return (
      <div className="kt-lobby-wrap">
        <div className="kt-lobby-card kt-waiting-card">
          <div className="kt-lobby-pill">📡 2 OYUNCULU CANLI LOBİ</div>
          <h2>Davet Kodu Hazır</h2>
          <p className="kt-lobby-desc">
            Arkadaşına aşağıdaki 6 haneli davet kodunu veya bağlantıyı gönder.
          </p>

          <div className="kt-room-code-box">
            <span className="kt-room-code">{waitingRoomCode}</span>
            <div className="kt-copy-row">
              <button
                type="button"
                className="kt-sec-btn"
                onClick={() => handleCopy(waitingRoomCode, 'code')}
              >
                {copiedType === 'code' ? '✓ Kod Kopyalandı' : '📋 Kodu Kopyala'}
              </button>
              <button
                type="button"
                className="kt-sec-btn"
                onClick={() => handleCopy(inviteUrl, 'link')}
              >
                {copiedType === 'link'
                  ? '✓ Bağlantı Kopyalandı'
                  : '🔗 Davet Linki'}
              </button>
            </div>
          </div>

          <div className="kt-players-slots">
            <div className={`kt-p-slot ${p1Ready ? 'ready' : ''}`}>
              <span className="kt-p-dot" />
              <div>
                <strong>{roomPlayers?.p1?.name || 'Bekleniyor...'}</strong>
                <small>1. Baskül (Kurucu)</small>
              </div>
            </div>
            <div className={`kt-p-slot ${p2Ready ? 'ready' : ''}`}>
              <span className="kt-p-dot" />
              <div>
                <strong>
                  {roomPlayers?.p2?.name || 'Arkadaşın bekleniyor...'}
                </strong>
                <small>2. Baskül (Misafir)</small>
              </div>
            </div>
          </div>

          <div className="kt-waiting-actions">
            {isHost ? (
              <button
                type="button"
                disabled={!p2Ready}
                className="kt-primary-btn"
                onClick={onStartMultiGame}
              >
                {p2Ready ? '⚖️ Maçı Başlat!' : 'Arkadaşının Katılması Bekleniyor...'}
              </button>
            ) : (
              <div className="kt-guest-wait">
                ✓ Lobiye katıldın! Kurucunun oyunu başlatması bekleniyor...
              </div>
            )}

            <button
              type="button"
              className="kt-ghost-btn"
              onClick={onLeaveRoom}
            >
              Lobiden Ayrıl
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="kt-lobby-wrap">
      <div className="kt-lobby-card">
        <div className="kt-lobby-hero">
          <div className="kt-mini-pyramid" aria-hidden="true">
            <div className="kt-mini-row">
              <span className="kt-ball kt-xs-ball metal-gold">10</span>
            </div>
            <div className="kt-mini-row">
              <span className="kt-ball kt-xs-ball metal-silver">8</span>
              <span className="kt-ball kt-xs-ball metal-silver">8</span>
            </div>
            <div className="kt-mini-row">
              <span className="kt-ball kt-xs-ball metal-copper">6</span>
              <span className="kt-ball kt-xs-ball metal-iron">4</span>
              <span className="kt-ball kt-xs-ball metal-aluminum">3</span>
            </div>
          </div>
          <div>
            <h1>KÜTLE</h1>
            <p className="kt-lobby-desc">
              15 metal top, 6 kişilik kefe kapasitesi ve stratejik yön seçimi!
              Kefeni hafif toplarla doldurma, en yüksek kütleye ulaş!
            </p>
          </div>
        </div>

        <label className="kt-name-field">
          <span>Oyuncu Adın</span>
          <input
            type="text"
            maxLength={18}
            value={playerName}
            onChange={(e) => onPlayerNameChange(e.target.value)}
            placeholder="Adını yaz (örn. Onur)"
          />
        </label>

        {lobbyError && <div className="kt-lobby-err">{lobbyError}</div>}

        <div className="kt-mode-grid">
          {/* Tek Oyuncu Kartı */}
          <div className="kt-mode-box">
            <div className="kt-mode-tag">1 OYUNCU</div>
            <h3>Tek Baskül Mücadelesi</h3>
            <p>
              Soruları bil, topları <strong>Al</strong> ya da <strong>At</strong>.
              6 top yuvasıyla baskülde en az <strong>{SINGLE_PLAYER_TARGET}</strong>{' '}
              kütle toplayarak turu geç!
            </p>
            <button
              type="button"
              className="kt-primary-btn"
              onClick={onStartSingle}
            >
              ▶ Tek Oyuncu Başla
            </button>
          </div>

          {/* 2 Oyuncu Online Lobi Kartı */}
          <div className="kt-mode-box multi">
            <div className="kt-mode-tag multi">2 OYUNCU (2 CİHAZ)</div>
            <h3>Karşılıklı Düello</h3>
            <p>
              Lobi kurup davet kodunu arkadaşına gönder. Rakibinin kefesini hafif
              toplarla doldur, ağır topları kap!
            </p>
            <button
              type="button"
              disabled={lobbyLoading}
              className="kt-primary-btn multi"
              onClick={onCreateRoom}
            >
              {lobbyLoading ? 'Kuruluyor...' : '+ Yeni Lobi Kur'}
            </button>

            <form
              className="kt-join-row"
              onSubmit={(e) => {
                e.preventDefault();
                if (!joinCode.trim()) return;
                onJoinRoom(joinCode.trim().toUpperCase());
              }}
            >
              <input
                type="text"
                maxLength={6}
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                placeholder="DAVET KODU"
              />
              <button
                type="submit"
                disabled={lobbyLoading || !joinCode.trim()}
                className="kt-sec-btn"
              >
                Katıl
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
