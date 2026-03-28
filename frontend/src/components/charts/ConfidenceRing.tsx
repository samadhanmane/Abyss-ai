import { motion } from 'framer-motion';

interface Props {
  score: number;
  size?: number;
}

export default function ConfidenceRing({ score, size = 140 }: Props) {
  const r = 52;
  const circumference = 2 * Math.PI * r;
  const offset = circumference * (1 - score / 100);
  const viewSize = 140;

  return (
    <div className="flex justify-center">
      <div className="relative" style={{ width: size, height: size }}>
        <svg viewBox={`0 0 ${viewSize} ${viewSize}`} className="w-full h-full -rotate-90">
          <circle cx={70} cy={70} r={r} fill="none" stroke="#8b3a3e" strokeWidth={11} />
          <motion.circle
            cx={70}
            cy={70}
            r={r}
            fill="none"
            stroke="#800e13"
            strokeWidth={11}
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 0.9, ease: 'easeOut', delay: 0.3 }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-display font-semibold text-[22px] text-doc-text">{score}%</span>
          <span className="text-[9px] text-doc-text-muted">Confidence</span>
        </div>
      </div>
    </div>
  );
}
