import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDownIcon } from '@heroicons/react/20/solid';
import DistributionChart from '@/components/charts/DistributionChart';
import BlockSkeleton from '@/components/ui/BlockSkeleton';
import type { StatMetric } from '@/types/analysis';

interface Props {
  summary: string;
  distribution: { range: string; count: number }[];
  metrics: StatMetric[];
  isLoading: boolean;
  isOpen: boolean;
  onToggle: () => void;
}

export default function StatsSummaryCard({ summary, distribution, metrics, isLoading, isOpen, onToggle }: Props) {
  return (
    <div className="glass floaty rounded-[22px] p-[22px]">
      {isLoading ? (
        <BlockSkeleton />
      ) : (
        <>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span
                className="w-[15px] h-[15px] rounded-full flex items-center justify-center text-[9px] font-display font-bold"
                style={{ background: 'rgba(193,70,74,0.35)', color: '#8b3a3e' }}
              >
                Σ
              </span>
              <span className="font-display text-[10px] font-medium uppercase tracking-[0.13em]" style={{ color: 'rgba(128,14,19,0.85)' }}>
                Statistics
              </span>
            </div>
            <span
              className="text-[11px] font-medium rounded-full px-[11px] py-[3px]"
              style={{
                background: 'rgba(193,70,74,0.35)',
                border: '1px solid rgba(128,14,19,0.25)',
                color: 'rgba(60,140,134,1.0)',
              }}
            >
              3 Outliers
            </span>
          </div>

          <div className="mt-[14px] flex items-baseline gap-2">
            <span className="font-display font-semibold text-[38px] leading-none text-doc-text">3.42</span>
            <span className="text-sm text-doc-text-muted">mean</span>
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
                  <DistributionChart data={distribution} />
                  <div className="grid grid-cols-2 gap-[10px] mt-[14px]">
                    {metrics.map((m) => (
                      <div
                        key={m.label}
                        className="rounded-[14px] px-[14px] py-3"
                        style={{ background: 'rgba(193,70,74,0.30)', border: '1px solid rgba(128,14,19,0.20)' }}
                      >
                        <p className="font-display font-semibold text-xl text-doc-text">{m.value}</p>
                        <p className="text-[11px] text-doc-text-muted mt-[2px]">{m.label}</p>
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
