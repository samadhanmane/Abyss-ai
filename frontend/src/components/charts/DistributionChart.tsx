import { BarChart, Bar, XAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface DataPoint {
  range: string;
  count: number;
}

interface Props {
  data: DataPoint[];
}

function CustomTooltip({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number }>; label?: string }) {
  if (!active || !payload) return null;
  return (
    <div
      className="rounded-[10px] px-3 py-2 text-xs"
      style={{
        background: 'rgba(44,44,44,0.88)',
        backdropFilter: 'blur(8px)',
        border: '1px solid rgba(193,70,74,0.20)',
        color: '#E8E0E1',
      }}
    >
      <p>{label}: {payload[0]?.value}</p>
    </div>
  );
}

export default function DistributionChart({ data }: Props) {
  return (
    <ResponsiveContainer width="100%" height={140}>
      <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(128,14,19,0.14)" vertical={false} />
        <XAxis dataKey="range" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} tickLine={false} axisLine={false} />
        <Tooltip content={<CustomTooltip />} />
        <Bar
          dataKey="count"
          fill="rgba(128,14,19,0.35)"
          radius={[4, 4, 0, 0]}
          activeBar={{ fill: '#800e13' }}
          isAnimationActive
          animationDuration={900}
        />
      </BarChart>
    </ResponsiveContainer>
  );
}
