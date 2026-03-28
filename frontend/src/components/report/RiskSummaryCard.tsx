import { motion, AnimatePresence } from 'framer-motion';
import { ShieldExclamationIcon, ChevronDownIcon } from '@heroicons/react/20/solid';
import RiskGauge from '@/components/charts/RiskGauge';
import BlockSkeleton from '@/components/ui/BlockSkeleton';
import type { RiskCategory } from '@/types/analysis';

const barColors: Record<string, string> = {
  high: '#ba181b',
  medium: '#a4161a',
  low: '#800e13',
};

interface Props {
  score: number;
  level: string;
  summary: string;
  categories: RiskCategory[];
  isLoading: boolean;
  isOpen: boolean;
  onToggle: () => void;
}

export default function RiskSummaryCard({ score, level, summary, categories, isLoading, isOpen, onToggle }: Props) {
  const levelColors: Record<string, { bg: string; border: string; text: string }> = {
    critical: { bg: 'rgba(186,24,27,0.15)', border: 'rgba(186,24,27,0.35)', text: '#ba181b' },
    high: { bg: 'rgba(164,22,26,0.12)', border: 'rgba(164,22,26,0.30)', text: '#c1464a' },
    medium: { bg: 'rgba(128,14,19,0.10)', border: 'rgba(128,14,19,0.25)', text: '#a4161a' },
    low: { bg: 'rgba(128,14,19,0.07)', border: 'rgba(128,14,19,0.16)', text: '#800e13' },
  };
  const lc = levelColors[level] || levelColors.medium;
  return (
    <div className="glass floaty rounded-[22px] p-[22px]">
      {isLoading ? (
        <BlockSkeleton />
      ) : (
        <>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldExclamationIcon className="w-[15px] h-[15px]" style={{ color: '#800e13' }} />
              <span className="font-display text-[10px] font-medium uppercase tracking-[0.13em]" style={{ color: '#800e13' }}>
                Risk Factor
              </span>
            </div>
            <span
              className="text-[11px] font-medium rounded-full px-[11px] py-[3px] uppercase"
              style={{ background: lc.bg, border: `1px solid ${lc.border}`, color: lc.text }}
            >
              {level} · {score}
            </span>
          </div>

          <div className="mt-[14px]">
            <span className="font-display font-semibold text-[38px] leading-none text-doc-text">{score}</span>
            <span className="text-base text-doc-text-muted ml-1">/100</span>
          </div>

          <p className="text-[13px] text-doc-text-secondary leading-relaxed mt-2 line-clamp-2">{summary}</p>

          <button
            type="button"
            onClick={onToggle}
            className="flex items-center gap-[5px] mt-4 text-xs font-medium cursor-pointer"
            style={{ color: '#800e13' }}
          >
            {isOpen ? 'Hide Graph' : 'View Graph'}
            <motion.span animate={{ rotate: isOpen ? 180 : 0 }} transition={{ type: 'spring', stiffness: 200, damping: 18 }}>
              <ChevronDownIcon className="w-4 h-4" />
            </motion.span>
          </button>

          <AnimatePresence>
            {isOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.35, ease: 'easeInOut' }}
                className="overflow-hidden"
              >
                <div className="mt-4 pt-4" style={{ borderTop: '1px solid rgba(128,14,19,0.18)' }}>
                  <RiskGauge score={score} />
                  <div className="mt-[14px] space-y-[10px]">
                    {categories.map((cat, i) => (
                      <div key={cat.label} className="flex items-center gap-[10px]">
                        <span className="text-xs text-doc-text-secondary w-24 flex-shrink-0">{cat.label}</span>
                        <div className="flex-1 h-[5px] rounded-full" style={{ background: 'rgba(193,70,74,0.40)' }}>
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${cat.value}%` }}
                            transition={{ duration: 0.7, delay: 0.1 * i, ease: 'easeOut' }}
                            className="h-full rounded-full"
                            style={{ background: barColors[cat.level] }}
                          />
                        </div>
                        <span className="text-xs font-medium w-8 text-right text-doc-text">{cat.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </>
      )}
    </div>
  );
}
