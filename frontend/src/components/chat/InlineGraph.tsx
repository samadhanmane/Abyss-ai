import { motion } from 'framer-motion';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend,
} from 'recharts';
import ConfidenceRing from '@/components/charts/ConfidenceRing';
import RiskGauge from '@/components/charts/RiskGauge';
import type { ChatMessage } from '@/types/analysis';

const STROKE = '#00B4D8';
const FILL_GRADIENT = 'url(#areaGrad)';
const GRID = 'rgba(0,180,216,0.08)';
const TICK = '#1B6CA8';

function ChartTooltip({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number; name: string }>; label?: string }) {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: 'var(--glass-bg)', backdropFilter: 'blur(10px)',
      border: '1px solid var(--glass-border)', borderRadius: 10,
      padding: '8px 12px', fontFamily: 'DM Sans', fontSize: 11, color: 'var(--text-bright)',
    }}>
      <p style={{ fontWeight: 600, marginBottom: 2 }}>{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: STROKE }}>{p.name}: {p.value}</p>
      ))}
    </div>
  );
}

interface Props {
  graphType: ChatMessage['graphType'];
  graphData?: Record<string, unknown>;
}

export default function InlineGraph({ graphType, graphData }: Props) {
  const sa = graphData as {
    findings?: Array<{ id: string; title: string; severity: string; confidence: number; metric_value?: string; metric_label?: string }>;
    metrics?: Array<{ label: string; value: string; trend?: string }>;
    confidence?: number; risk_level?: string;
    data_coverage?: { score: number; available?: string[]; missing?: string[] };
  } | undefined;

  // Build chart data from findings — use titles and confidence
  const chartData = (sa?.findings || []).slice(0, 8).map((f, i) => ({
    name: f.title?.slice(0, 20) || `#${i + 1}`,
    confidence: f.confidence || 0,
    value: parseFloat(f.metric_value?.replace(/[^0-9.]/g, '') || '0') || f.confidence || 0,
  }));

  // Also build from metrics if no findings
  const metricsData = (sa?.metrics || []).slice(0, 6).map((m) => ({
    name: m.label,
    value: parseFloat(m.value?.replace(/[^0-9.]/g, '') || '0') || 0,
    confidence: 0,
  }));

  const data = chartData.length > 0 ? chartData : metricsData;
  const metrics = sa?.metrics || [];
  const confidence = sa?.confidence ?? 0;

  return (
    <motion.div
      initial={{ height: 0, opacity: 0 }}
      animate={{ height: 'auto', opacity: 1 }}
      transition={{ duration: 0.38, ease: 'easeOut' }}
      className="rounded-xl overflow-hidden mt-2"
    >
      {/* Area/Line chart for findings or metrics */}
      {(graphType === 'bar' || graphType === 'line') && data.length > 0 && (
        <div className="glass rounded-[14px] p-3" style={{ border: '1px solid var(--glass-border)' }}>
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={data} margin={{ top: 8, right: 12, left: -10, bottom: 4 }}>
              <defs>
                <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#00B4D8" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#00B4D8" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={GRID} vertical={false} />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 9, fill: TICK, fontFamily: 'DM Sans' }}
                tickLine={false}
                axisLine={{ stroke: GRID }}
                angle={-20}
                textAnchor="end"
                height={40}
              />
              <YAxis
                tick={{ fontSize: 9, fill: TICK, fontFamily: 'JetBrains Mono, monospace' }}
                tickLine={false}
                axisLine={false}
                width={35}
              />
              <Tooltip content={<ChartTooltip />} />
              {chartData.length > 0 && (
                <Area
                  type="monotone"
                  dataKey="confidence"
                  stroke={STROKE}
                  strokeWidth={2}
                  fill={FILL_GRADIENT}
                  dot={{ r: 4, fill: '#00D4FF', stroke: '#00B4D8', strokeWidth: 1.5 }}
                  activeDot={{ r: 6, fill: '#00D4FF', stroke: '#fff', strokeWidth: 2 }}
                  isAnimationActive
                  animationDuration={1000}
                  animationEasing="ease-out"
                  name="Confidence"
                />
              )}
              {chartData.length === 0 && metricsData.length > 0 && (
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke={STROKE}
                  strokeWidth={2}
                  fill={FILL_GRADIENT}
                  dot={{ r: 4, fill: '#00D4FF', stroke: '#00B4D8', strokeWidth: 1.5 }}
                  activeDot={{ r: 6, fill: '#00D4FF', stroke: '#fff', strokeWidth: 2 }}
                  isAnimationActive
                  animationDuration={1000}
                  name="Value"
                />
              )}
            </AreaChart>
          </ResponsiveContainer>
        </div>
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

      {/* Metrics row */}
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

      {/* Findings pills */}
      {sa?.findings && sa.findings.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mt-2">
          {sa.findings.slice(0, 4).map((f, i) => {
            const sevColor = f.severity === 'high' || f.severity === 'critical'
              ? 'var(--ray)' : f.severity === 'medium' ? 'var(--glow)' : 'rgba(72,202,228,0.85)';
            return (
              <span key={i} className="text-[10px] rounded-full px-2.5 py-0.5 font-medium"
                style={{ background: 'rgba(0,180,216,0.08)', border: '1px solid rgba(0,180,216,0.18)', color: sevColor as string }}>
                {f.title?.slice(0, 35)}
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
