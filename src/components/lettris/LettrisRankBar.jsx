import {
  MAX_RANK_POINTS,
  RANK_MILESTONES,
  getRankInfoFromScore,
} from '../../games/kelimeKupu/constants.js';

export default function LettrisRankBar({ score = 0 }) {
  const { rankIndex, progressPct } = getRankInfoFromScore(score);

  return (
    <div className="kk-rank-bar" aria-label={`Seviye çubuğu: ${score} / ${MAX_RANK_POINTS} puan`}>
      <div className="kk-rank-top-score">{MAX_RANK_POINTS}</div>

      <div className="kk-rank-track-area">
        <div className="kk-rank-track">
          <div
            className="kk-rank-fill"
            style={{ height: `${progressPct}%` }}
          />
        </div>

        {/* Sıfat ve puan çizgileri (aşağıdan yukarı: Toy → Üstat) */}
        {RANK_MILESTONES.map((m, idx) => {
          const pct = (m.points / MAX_RANK_POINTS) * 100;
          const reached = idx <= rankIndex;
          const isCurrent = idx === rankIndex;
          return (
            <div
              key={m.points}
              className={`kk-rank-mark ${reached ? 'reached' : ''} ${isCurrent ? 'current' : ''}`}
              style={{ bottom: `${pct}%` }}
            >
              <span className="kk-rank-tick" />
              <span className="kk-rank-label">{m.title}</span>
            </div>
          );
        })}
      </div>

      <div className="kk-rank-score-pill">{score} p</div>
    </div>
  );
}
