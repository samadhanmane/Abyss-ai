import { motion } from 'framer-motion';
import type { ChatMessage } from '@/types/analysis';

/**
 * Pure SVG chart — no Recharts, no ResponsiveContainer.
 * Fixed dimensions, zero layout side effects.
 */

const W = 480;
const H = 160;
const PAD = { top: 16, right: 16, bottom: 32, left: 50 };
const PLOT_W = W - PAD.left - PAD.right;
const PLOT_H = H - PAD.top - PAD.bottom;

interface Props {
  graphType: ChatMessage['graphType'];
  graphData?: Record<string, unknown>;
}

export default function InlineGraph({ graphType, graphData }: Props) {
  const sa = graphData as {
    findings?: Array<{ title: string; confidence: number; metric_value?: string }>;
    metrics?: Array<{ label: string; value: string }>;
    confidence?: number;
  } | undefined;

  if (!sa) return null;

  // Build data points — prefer metrics (real data), fallback to findings
  const metricsData = (sa.metrics || []).slice(0, 8).map((m) => ({
    label: m.label,
    value: parseFloat(m.value?.replace(/[^0-9.,]/g, '').replace(/,/g, '') || '0') || 0,
  }));

  const findingsData = (sa.findings || []).slice(0, 8).map((f) => ({
    label: f.title?.slice(0, 16) || '?',
    value: f.metric_value
      ? parseFloat(f.metric_value.replace(/[^0-9.,]/g, '').replace(/,/g, '') || '0') || f.confidence || 0
      : f.confidence || 0,
  }));

  const data = metricsData.length > 0 ? metricsData : findingsData;
  if (data.length === 0) return null;

  // Scale
  const maxVal = Math.max(...data.map(d => d.value), 1);
  const xStep = data.length > 1 ? PLOT_W / (data.length - 1) : PLOT_W;

  const points = data.map((d, i) => ({
    x: PAD.left + (data.length > 1 ? i * xStep : PLOT_W / 2),
    y: PAD.top + PLOT_H - (d.value / maxVal) * PLOT_H,
    ...d,
  }));

  // SVG path for area
  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x},${p.y}`).join(' ');
  const areaPath = `${linePath} L${points[points.length - 1].x},${PAD.top + PLOT_H} L${points[0].x},${PAD.top + PLOT_H} Z`;

  // Y-axis labels
  const yTicks = [0, 0.25, 0.5, 0.75, 1].map(f => ({
    val: Math.round(maxVal * f),
    y: PAD.top + PLOT_H - f * PLOT_H,
  }));

  // Format large numbers
  const fmt = (n: number) => {
    if (n >= 1e9) return `${(n / 1e9).toFixed(1)}B`;
    if (n >= 1e6) return `${(n / 1e6).toFixed(1)}M`;
    if (n >= 1e3) return `${(n / 1e3).toFixed(1)}K`;
    return String(n);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="glass rounded-[14px] mt-2 p-2 inline-block"
      style={{ border: '1px solid var(--glass-border)', maxWidth: '100%', overflowX: 'auto' }}
    >
      <svg width={W} height={H} style={{ display: 'block' }}>
        {/* Grid lines */}
        {yTicks.map((t, i) => (
          <line key={i} x1={PAD.left} y1={t.y} x2={W - PAD.right} y2={t.y}
            stroke="rgba(0,180,216,0.08)" strokeDasharray="3 3" />
        ))}

        {/* Area fill */}
        <defs>
          <linearGradient id="svgAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#00B4D8" stopOpacity={0.3} />
            <stop offset="100%" stopColor="#00B4D8" stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <motion.path
          d={areaPath}
          fill="url(#svgAreaGrad)"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6 }}
        />

        {/* Line */}
        <motion.path
          d={linePath}
          fill="none"
          stroke="#00B4D8"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        />

        {/* Dots */}
        {points.map((p, i) => (
          <motion.circle
            key={i}
            cx={p.x} cy={p.y} r={4}
            fill="#00D4FF" stroke="#00B4D8" strokeWidth={1.5}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.3 + i * 0.08 }}
          />
        ))}

        {/* X-axis labels */}
        {points.map((p, i) => (
          <text key={i} x={p.x} y={H - 6} textAnchor="middle"
            style={{ fontSize: 9, fill: '#1B6CA8', fontFamily: 'DM Sans' }}>
            {p.label.length > 14 ? p.label.slice(0, 12) + '..' : p.label}
          </text>
        ))}

        {/* Y-axis labels */}
        {yTicks.map((t, i) => (
          <text key={i} x={PAD.left - 6} y={t.y + 3} textAnchor="end"
            style={{ fontSize: 9, fill: '#1B6CA8', fontFamily: 'JetBrains Mono, monospace' }}>
            {fmt(t.val)}
          </text>
        ))}
      </svg>
    </motion.div>
  );
}
