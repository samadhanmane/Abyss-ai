import { motion, AnimatePresence } from 'framer-motion';
import { ChartBarIcon, ChevronDownIcon } from '@heroicons/react/20/solid';
import BarLineCombo from '@/components/charts/BarLineCombo';
import BlockSkeleton from '@/components/ui/BlockSkeleton';
import type { KPI } from '@/types/analysis';

interface Props {
  summary: string;
  chartData: { month: string; revenue: number; growth: number }[];
  kpis: KPI[];
  isLoading: boolean;
  isOpen: boolean;
  onToggle: () => void;
}

export default function AnalyticsSummaryCard({ summary, chartData, kpis, isLoading, isOpen, onToggle }: Props) {
  const totalFindings = chartData.reduce((sum, d) => sum + d.revenue, 0);
  const auditKpi = kpis.find(k => k.label === 'Audit Pass');

  return (
    <div className="glass floaty rounded-[22px] p-[22px]">
      {isLoading ? (
        <BlockSkeleton />
      ) : (
        <>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ChartBarIcon className="w-[15px] h-[15px]" style={{ color: '#c1464a' }} />
              <span className="font-display text-[10px] font-medium uppercase tracking-[0.13em]" style={{ color: 'rgba(200,120,0,1.0)' }}>
                Analytics
              </span>
            </div>
            {auditKpi && (
              <span
                className="text-[11px] font-medium rounded-full px-[11px] py-[3px]"
                style={{
                  background: 'rgba(128,14,19,0.12)',
                  border: '1px solid rgba(128,14,19,0.25)',
                  color: '#6b2024',
                }}
              >
                Audit {auditKpi.value}
              </span>
            )}
          </div>

          <div className="mt-[14px]">
            <span className="font-display font-semibold text-[32px] leading-none text-doc-text">{totalFindings}</span>
            <span className="text-base text-doc-text-muted ml-2">total items</span>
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
                  <BarLineCombo data={chartData} />
                  <div className="flex gap-2 mt-3 flex-wrap">
                    {kpis.map((kpi) => (
                      <div
                        key={kpi.label}
                        className="rounded-xl px-3 py-2"
                        style={{ background: 'rgba(193,70,74,0.30)', border: '1px solid rgba(128,14,19,0.20)' }}
                      >
                        <p className="text-sm font-display font-semibold text-doc-text">{kpi.value}</p>
                        <p className="text-[10px] text-doc-text-muted">{kpi.label}</p>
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
