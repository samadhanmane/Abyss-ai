import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDownIcon } from '@heroicons/react/20/solid';
import DistributionChart from '@/components/charts/DistributionChart';
import BlockSkeleton from '@/components/ui/BlockSkeleton';
import type { StatMetric } from '@/types/analysis';
import HUDFrame from '@/components/ui/HUDFrame';

interface Props {
  summary: string;
  distribution: { range: string; count: number }[];
  metrics: StatMetric[];
  isLoading: boolean;
  isOpen: boolean;
  onToggle: () => void;
}

export default function StatsSummaryCard({ summary, distribution, metrics, isLoading, isOpen, onToggle }: Props) {
  const summaryTrunc = summary.split(/\s+/).filter(Boolean).slice(0, 12).join(' ');

  return (
    <div className="glass floaty scan-line rounded-[20px] p-[22px] relative overflow-hidden">
      {isLoading ? (
        <BlockSkeleton />
      ) : (
        <>
          <HUDFrame />
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span
                className="w-[15px] h-[15px] rounded-full flex items-center justify-center text-[9px] font-display font-bold"
                style={{ background: 'rgba(0,180,216,0.10)', color: 'var(--particle)' }}
              >
                Σ
              </span>
              <span
                className="font-display text-[9px] font-medium uppercase tracking-[0.13em]"
                style={{ color: 'var(--text-deep)', fontFamily: 'DM Sans' }}
              >
                STATISTICS
              </span>
            </div>
            <span
              className="text-[10px] font-medium rounded-full px-[11px] py-[3px] uppercase"
              style={{
                background: 'rgba(0,180,216,0.10)',
                border: '1px solid rgba(0,180,216,0.25)',
                color: 'var(--ray)',
                fontFamily: 'DM Sans',
              }}
            >
              3 Outliers
            </span>
          </div>

          <div className="mt-[14px] flex items-baseline gap-2">
            <span className="metric" style={{ fontSize: 38, color: 'var(--text-bright)' }}>3.42</span>
            <span style={{ fontSize: 14, color: 'var(--text-abyss)', fontFamily: 'DM Sans' }}> mean</span>
          </div>

          <p
            className="leading-relaxed mt-2 line-clamp-2"
            style={{
              fontFamily: 'DM Sans',
              fontWeight: 300,
              fontSize: 13,
              color: 'var(--text-mid)',
              lineHeight: 1.55,
            }}
          >
            {summaryTrunc}
          </p>

          <button
            type="button"
            onClick={onToggle}
            className="inline-flex items-center gap-[5px] mt-[16px] cursor-pointer"
            style={{
              fontFamily: 'DM Sans',
              fontSize: 10,
              letterSpacing: '0.08em',
              color: 'var(--glow)',
              transition: 'color 0.15s ease',
            }}
          >
            {isOpen ? '[ HIDE GRAPH ↑ ]' : '[ VIEW GRAPH ↓ ]'}
            <motion.span
              animate={{ rotate: isOpen ? 180 : 0 }}
              transition={{ type: 'spring', stiffness: 200, damping: 20 }}
              style={{ display: 'inline-flex', alignItems: 'center' }}
            >
              <ChevronDownIcon className="w-4 h-4" />
            </motion.span>
          </button>

          <AnimatePresence>
            {isOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.38, ease: 'easeInOut' }}
                className="overflow-hidden"
                style={{
                  marginTop: 16,
                  paddingTop: 16,
                  borderTop: '1px solid rgba(0,180,216,0.14)',
                }}
              >
                <DistributionChart data={distribution} />
                <div className="grid grid-cols-2 gap-[10px] mt-[14px]">
                  {metrics.map((m) => (
                    <div
                      key={m.label}
                      style={{
                        background: 'rgba(0,78,106,0.25)',
                        border: '1px solid rgba(0,180,216,0.15)',
                        borderRadius: 12,
                        padding: '12px 14px',
                      }}
                    >
                      <p className="metric" style={{ fontSize: 20, color: 'var(--text-bright)' }}>{m.value}</p>
                      <p style={{ fontFamily: 'DM Sans', fontWeight: 300, fontSize: 10, color: 'var(--text-abyss)' }}>
                        {m.label}
                      </p>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </>
      )}
    </div>
  );
}
