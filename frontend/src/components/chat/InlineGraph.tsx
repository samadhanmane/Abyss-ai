import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import ConfidenceRing from '@/components/charts/ConfidenceRing';
import RiskGauge from '@/components/charts/RiskGauge';
import type { ChatMessage } from '@/types/analysis';

const FILL = 'rgba(0,180,216,0.28)';
const ACTIVE = '#00B4D8';
const GRID = 'rgba(0,180,216,0.10)';
const TICK = '#1B6CA8';

function ChartTooltip({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number }>; label?: string }) {
  if (!active || !payload) return null;
  return (
    <div className="rounded-[10px] px-3 py-2 text-xs"
      style={{
        background: 'rgba(2,11,16,0.92)',
        backdropFilter: 'blur(8px)',
        border: '1px solid rgba(0,180,216,0.20)',
        borderRadius: 10,
        padding: '8px 12px',
        fontFamily: 'DM Sans',
        fontSize: 11,
        color: 'var(--text-bright)',
      }}>
      <p>{label}: {payload[0]?.value}</p>
    </div>
  );
}

interface Props {
  graphType: ChatMessage['graphType'];
  graphData?: Record<string, unknown>;
}

export default function InlineGraph({ graphType, graphData }: Props) {
  const sa = graphData as { findings?: Array<{ id: string; title: string; severity: string; confidence: number }>; 
    metrics?: Array<{ label: string; value: string; trend?: string }>;
    confidence?: number; risk_level?: string; data_coverage?: { score: number } } | undefined;

  // Build chart data from real findings
  const findingsData = (sa?.findings || []).slice(0, 6).map((f) => ({
    name: f.id || 'F',
    value: f.confidence || 50,
  }));

  // Build metrics display
  const metrics = sa?.metrics || [];
  const confidence = sa?.confidence ?? 0;

  return (
    <motion.div
      initial={{ height: 0, opacity: 0 }}
      animate={{ height: 'auto', opacity: 1 }}
      transition={{ duration: 0.38, ease: 'easeOut' }}
      className="rounded-xl overflow-hidden mt-2"
    >
      {/* Findings bar chart */}
      {graphType === 'bar' && findingsData.length > 0 && (
        <ResponsiveContainer width="100%" height={140}>
          <BarChart data={findingsData}>
            <CartesianGrid strokeDasharray="3 3" stroke={GRID} vertical={false} />
            <XAxis dataKey="name" tick={{ fontSize: 10, fill: TICK, fontFamily: 'DM Sans' }} tickLine={false} axisLine={false} />
            <Tooltip content={<ChartTooltip />} />
            <Bar
              dataKey="value"
              fill={FILL}
              radius={[4, 4, 0, 0]}
              activeBar={{ fill: ACTIVE }}
              isAnimationActive={true}
              animationDuration={900}
              animationEasing="ease-out"
            />
          </BarChart>
        </ResponsiveContainer>
      )}

      {/* Confidence ring */}
      {graphType === 'ring' && (
        <div className="flex items-center justify-center py-2">
          <ConfidenceRing score={confidence} size={100} />
        </div>
      )}

      {/* Risk gauge */}
      {graphType === 'gauge' && (
        <div className="flex items-center justify-center py-2">
          <div className="w-[160px]">
            <RiskGauge score={confidence} />
          </div>
        </div>
      )}

      {/* Metrics row from structured answer */}
      {metrics.length > 0 && (
        <div className="flex gap-2 flex-wrap mt-2">
          {metrics.slice(0, 4).map((m, i) => (
            <div
              key={i}
              className="rounded-[12px] px-3 py-2"
              style={{ background: 'rgba(0,78,106,0.25)', border: '1px solid rgba(0,180,216,0.15)' }}
            >
              <p className="metric" style={{ fontSize: 13, color: 'var(--text-bright)' }}>{m.value}</p>
              <p style={{ fontFamily: 'DM Sans', fontWeight: 300, fontSize: 9, color: 'var(--text-abyss)' }}>{m.label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Findings summary pills */}
      {sa?.findings && sa.findings.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mt-2">
          {sa.findings.slice(0, 4).map((f, i) => {
            const sevColor = f.severity === 'high' || f.severity === 'critical'
              ? 'var(--ray)'
              : f.severity === 'medium'
                ? 'var(--glow)'
                : 'rgba(72,202,228,0.85)';
            return (
              <span key={i} className="text-[10px] rounded-full px-2.5 py-0.5 font-medium"
                style={{
                  background: 'rgba(0,180,216,0.08)',
                  border: '1px solid rgba(0,180,216,0.18)',
                  color: sevColor as unknown as string,
                }}>
                {f.id}: {f.title?.slice(0, 30)}
              </span>
            );
          })}
        </div>
      )}

      {/* Data coverage bar */}
      {sa?.data_coverage && (
        <div className="mt-2">
          <div className="flex justify-between text-[10px] text-doc-text-muted mb-1">
            <span>Data Coverage</span>
            <span>{sa.data_coverage.score}%</span>
          </div>
          <div className="h-[4px] rounded-full" style={{ background: 'rgba(0,78,106,0.25)' }}>
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${sa.data_coverage.score}%` }}
              transition={{ duration: 0.7, ease: 'easeOut' }}
              className="h-full rounded-full"
              style={{ background: 'var(--glow)' }}
            />
          </div>
        </div>
      )}
    </motion.div>
  );
}
