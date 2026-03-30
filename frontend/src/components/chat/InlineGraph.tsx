import { motion } from 'framer-motion';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import ConfidenceRing from '@/components/charts/ConfidenceRing';
import RiskGauge from '@/components/charts/RiskGauge';
import type { ChatMessage } from '@/types/analysis';

const STROKE = '#00B4D8';
const GRID = 'rgba(0,180,216,0.08)';
const TICK = '#1B6CA8';

function ChartTooltip({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number }>; label?: string }) {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: 'var(--glass-bg)', backdropFilter: 'blur(10px)',
      border: '1px solid var(--glass-border)', borderRadius: 10,
      padding: '8px 12px', fontFamily: 'DM Sans', fontSize: 11, color: 'var(--text-bright)',
    }}>
      <p style={{ fontWeight: 600 }}>{label}: {payload[0]?.value}</p>
    </div>
  );
}

interface Props {
  graphType: ChatMessage['graphType'];
  graphData?: Record<string, unknown>;
}

export default function InlineGraph({ graphType, graphData }: Props) {
  const sa = graphData as {
    findings?: Array<{ id: string; title: string; severity: string; confidence: number; metric_value?: string }>;
    metrics?: Array<{ label: string; value: string }>;
    confidence?: number;
    data_coverage?: { score: number };
  } | undefined;

  const metricsData = (sa?.metrics || []).slice(0, 8).map((m) => ({
    name: m.label,
    value: parseFloat(m.value?.replace(/[^0-9.,]/g, '').replace(/,/g, '') || '0') || 0,
  }));

  const findingsData = (sa?.findings || []).slice(0, 8).map((f, i) => ({
    name: f.title?.slice(0, 18) || `#${i + 1}`,
    value: f.metric_value
      ? parseFloat(f.metric_value.replace(/[^0-9.,]/g, '').replace(/,/g, '') || '0') || f.confidence || 0
      : f.confidence || 0,
  }));

  const data = metricsData.length > 0 ? metricsData : findingsData;
  const confidence = sa?.confidence ?? 0;

  const showChart = (graphType === 'bar' || graphType === 'line') && data.length > 0;
  const showRing = graphType === 'ring';
  const showGauge = graphType === 'gauge';

  if (!showChart && !showRing && !showGauge) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      style={{ marginTop: 8 }}
    >
      {showChart && (
        <div
          className="glass rounded-[14px] p-3"
          style={{ border: '1px solid var(--glass-border)', overflow: 'hidden' }}
        >
          <AreaChart width={500} height={180} data={data} margin={{ top: 8, right: 12, left: -10, bottom: 4 }}>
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
              angle={-15}
              textAnchor="end"
              height={36}
            />
            <YAxis
              tick={{ fontSize: 9, fill: TICK, fontFamily: 'JetBrains Mono, monospace' }}
              tickLine={false}
              axisLine={false}
              width={40}
            />
            <Tooltip content={<ChartTooltip />} />
            <Area
              type="monotone"
              dataKey="value"
              stroke={STROKE}
              strokeWidth={2}
              fill="url(#areaGrad)"
              dot={{ r: 4, fill: '#00D4FF', stroke: '#00B4D8', strokeWidth: 1.5 }}
              activeDot={{ r: 6, fill: '#00D4FF', stroke: '#fff', strokeWidth: 2 }}
              isAnimationActive
              animationDuration={800}
            />
          </AreaChart>
        </div>
      )}

      {showRing && (
        <div className="flex items-center justify-center py-2">
          <ConfidenceRing score={confidence} size={100} />
        </div>
      )}

      {showGauge && (
        <div className="flex items-center justify-center py-2">
          <div style={{ width: 160 }}>
            <RiskGauge score={confidence} />
          </div>
        </div>
      )}
    </motion.div>
  );
}
