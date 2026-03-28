import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import ConfidenceRing from '@/components/charts/ConfidenceRing';
import RiskGauge from '@/components/charts/RiskGauge';
import type { ChatMessage } from '@/types/analysis';

function ChartTooltip({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number }>; label?: string }) {
  if (!active || !payload) return null;
  return (
    <div className="rounded-[10px] px-3 py-2 text-xs"
      style={{ background: 'rgba(44,44,44,0.88)', backdropFilter: 'blur(8px)', border: '1px solid rgba(193,70,74,0.20)', color: '#E8E0E1' }}>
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
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(128,14,19,0.15)" vertical={false} />
            <XAxis dataKey="name" tick={{ fontSize: 10, fill: 'var(--text-muted)' }} tickLine={false} axisLine={false} />
            <Tooltip content={<ChartTooltip />} />
            <Bar dataKey="value" fill="rgba(128,14,19,0.45)" radius={[4, 4, 0, 0]} activeBar={{ fill: '#800e13' }} />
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
            <div key={i} className="rounded-[10px] px-3 py-1.5" style={{ background: 'rgba(193,70,74,0.30)', border: '1px solid rgba(128,14,19,0.20)' }}>
              <p className="text-[13px] font-display font-semibold text-doc-text">{m.value}</p>
              <p className="text-[9px] text-doc-text-muted">{m.label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Findings summary pills */}
      {sa?.findings && sa.findings.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mt-2">
          {sa.findings.slice(0, 4).map((f, i) => {
            const sevColor = f.severity === 'high' || f.severity === 'critical' ? '#c1464a' 
              : f.severity === 'medium' ? '#800e13' : '#8b3a3e';
            return (
              <span key={i} className="text-[10px] rounded-full px-2.5 py-0.5 font-medium"
                style={{ background: `${sevColor}22`, border: `1px solid ${sevColor}44`, color: sevColor }}>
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
          <div className="h-[4px] rounded-full" style={{ background: 'rgba(193,70,74,0.40)' }}>
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${sa.data_coverage.score}%` }}
              transition={{ duration: 0.7, ease: 'easeOut' }}
              className="h-full rounded-full"
              style={{ background: sa.data_coverage.score > 60 ? '#800e13' : '#c1464a' }}
            />
          </div>
        </div>
      )}
    </motion.div>
  );
}
