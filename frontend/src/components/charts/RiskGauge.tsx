import { motion } from 'framer-motion';

interface Props {
  score: number;
}

function scoreToAngle(score: number) {
  return -90 + (score / 100) * 180;
}

export default function RiskGauge({ score }: Props) {
  const r = 80;
  const cx = 110;
  const cy = 100;
  const sw = 14;

  const arc = (startPct: number, endPct: number) => {
    const startAngle = Math.PI + startPct * Math.PI;
    const endAngle = Math.PI + endPct * Math.PI;
    const x1 = cx + r * Math.cos(startAngle);
    const y1 = cy + r * Math.sin(startAngle);
    const x2 = cx + r * Math.cos(endAngle);
    const y2 = cy + r * Math.sin(endAngle);
    const large = endPct - startPct > 0.5 ? 1 : 0;
    return `M ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2}`;
  };

  const needleAngle = scoreToAngle(score);
  const needleLen = 55;

  return (
    <div className="flex justify-center">
      <svg viewBox="0 0 220 130" className="w-full max-w-[220px]">
        <path d={arc(0, 1)} fill="none" stroke="#8b3a3e" strokeWidth={sw} strokeLinecap="round" />
        <path d={arc(0, 0.33)} fill="none" stroke="rgba(128,14,19,0.70)" strokeWidth={sw} strokeLinecap="round" />
        <path d={arc(0.33, 0.66)} fill="none" stroke="rgba(164,22,26,0.70)" strokeWidth={sw} strokeLinecap="round" />
        <path d={arc(0.66, 1)} fill="none" stroke="rgba(164,22,26,1.0)" strokeWidth={sw} strokeLinecap="round" />

        <motion.line
          x1={cx}
          y1={cy}
          x2={cx}
          y2={cy - needleLen}
          stroke="#a4161a"
          strokeWidth={2}
          strokeLinecap="round"
          style={{ transformOrigin: `${cx}px ${cy}px` }}
          initial={{ rotate: -90 }}
          animate={{ rotate: needleAngle }}
          transition={{ type: 'spring', stiffness: 60, damping: 14, delay: 0.3 }}
        />
        <circle cx={cx} cy={cy} r={4} fill="#a4161a" />

        <text x={cx} y={cy - 15} textAnchor="middle" className="font-display font-semibold text-[28px]" fill="var(--text-primary)">
          {score}
        </text>
        <text x={cx} y={cy + 2} textAnchor="middle" className="text-[10px]" fill="var(--text-muted)">
          Risk Score
        </text>
      </svg>
    </div>
  );
}
