const SIZE = 150;
const STROKE = 12;
const RADIUS = (SIZE - STROKE) / 2;
const CIRC = 2 * Math.PI * RADIUS;

function colorFor(score: number) {
  if (score >= 75) return "#1E6F56";
  if (score >= 50) return "#D9A62E";
  return "#E5584A";
}

export default function ScoreGauge({ score, potential }: { score: number; potential?: number }) {
  const pct = Math.max(0, Math.min(100, score));
  const dash = (pct / 100) * CIRC;
  const color = colorFor(pct);

  return (
    <div className="flex flex-col items-center">
      <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-navy/50">Votre score</p>
      <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`}>
        <circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={RADIUS}
          fill="none"
          stroke="#17171F"
          strokeOpacity={0.08}
          strokeWidth={STROKE}
        />
        <circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={RADIUS}
          fill="none"
          stroke={color}
          strokeWidth={STROKE}
          strokeLinecap="round"
          strokeDasharray={`${dash} ${CIRC}`}
          transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}
        />
        <text x="50%" y="52%" textAnchor="middle" fontSize={38} fontWeight={800} fill="#17171F">
          {pct}
        </text>
      </svg>
      {potential !== undefined && (
        <p className="mt-2 text-sm text-navy/60">
          Potentiel : <span className="font-bold text-[#1E6F56]">{potential}</span>
        </p>
      )}
    </div>
  );
}
