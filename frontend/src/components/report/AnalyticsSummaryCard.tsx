import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChartBarIcon, ChevronDownIcon } from '@heroicons/react/20/solid';
import BarLineCombo from '@/components/charts/BarLineCombo';
import BlockSkeleton from '@/components/ui/BlockSkeleton';
import type { KPI } from '@/types/analysis';
import HUDFrame from '@/components/ui/HUDFrame';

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
  const auditKpi = kpis.find((k) => k.label === 'Audit Pass') ?? kpis[0];
  const [period, setPeriod] = useState<'3M' | '6M' | '1Y'>('6M');

  const summaryTrunc = summary.split(/\s+/).filter(Boolean).slice(0, 12).join(' ');
  const badgeTrend = auditKpi?.trend === 'up' ? '↑' : auditKpi?.trend === 'down' ? '↓' : '→';
  const badgeText = auditKpi ? `${auditKpi.value} ${badgeTrend}` : '—';

  const metricText = totalFindings >= 100 ? `${(totalFindings / 10).toFixed(1)}Cr` : `${totalFindings.toFixed(1)}Cr`;

  return (
    <div className="glass floaty scan-line rounded-[20px] p-[22px] relative overflow-hidden">
      {isLoading ? (
        <BlockSkeleton />
      ) : (
        <>
          <HUDFrame />
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ChartBarIcon className="w-[14px] h-[14px]" style={{ color: 'var(--particle)' }} />
              <span
                className="font-display text-[9px] font-medium uppercase tracking-[0.13em]"
                style={{ color: 'var(--text-deep)', fontFamily: 'DM Sans' }}
              >
                ANALYTICS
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
              {badgeText}
            </span>
          </div>

          <div className="mt-[14px]">
            <span className="metric" style={{ fontSize: 38, color: 'var(--text-bright)' }}>
              {metricText}
            </span>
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
                <div style={{ marginTop: -4 }}>
                  <div className="flex items-center gap-2 mt-1 mb-3">
                    {(['3M', '6M', '1Y'] as const).map((p) => {
                      const active = p === period;
                      return (
                        <button
                          key={p}
                          type="button"
                          onClick={() => setPeriod(p)}
                          className="rounded-full px-3 py-1 text-[10px] font-medium"
                          style={{
                            fontFamily: 'DM Sans',
                            background: active ? 'var(--glow)' : 'rgba(0,180,216,0.08)',
                            color: active ? 'var(--abyss)' : 'var(--text-abyss)',
                            border: active ? '1px solid rgba(0,180,216,0.00)' : '1px solid rgba(0,180,216,0.18)',
                          }}
                        >
                          {p}
                        </button>
                      );
                    })}
                  </div>
                  <BarLineCombo data={chartData} />
                  <div className="flex gap-2 mt-3 flex-wrap">
                    {kpis.map((kpi) => (
                      <div
                        key={kpi.label}
                        className="rounded-xl px-3 py-2"
                        style={{
                          background: 'rgba(0,180,216,0.10)',
                          border: '1px solid rgba(0,180,216,0.18)',
                        }}
                      >
                        <p className="metric text-sm" style={{ color: 'var(--text-bright)' }}>
                          {kpi.value}
                        </p>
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
