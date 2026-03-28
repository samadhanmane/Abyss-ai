import { ComposedChart, Bar, Line, XAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface DataPoint {
  month: string;
  revenue: number;
  growth: number;
}

interface Props {
  data: DataPoint[];
}

function CustomTooltip({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number; dataKey: string }>; label?: string }) {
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
      <p className="font-medium">{label}</p>
      {payload.map((p) => (
        <p key={p.dataKey}>{p.dataKey}: {p.value}</p>
      ))}
    </div>
  );
}

export default function BarLineCombo({ data }: Props) {
  return (
    <ResponsiveContainer width="100%" height={165}>
      <ComposedChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(128,14,19,0.14)" vertical={false} />
        <XAxis dataKey="month" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} tickLine={false} axisLine={false} />
        <Tooltip content={<CustomTooltip />} />
        <Bar
          dataKey="revenue"
          fill="rgba(128,14,19,0.30)"
          radius={[4, 4, 0, 0]}
          activeBar={{ fill: '#800e13' }}
          isAnimationActive
          animationDuration={900}
        />
        <Line
          type="monotone"
          dataKey="growth"
          stroke="#c1464a"
          strokeWidth={2}
          dot={{ fill: '#c1464a', r: 3, strokeWidth: 0 }}
          activeDot={{ r: 5, fill: '#c1464a' }}
          isAnimationActive
          animationDuration={900}
        />
      </ComposedChart>
    </ResponsiveContainer>
  );
}
