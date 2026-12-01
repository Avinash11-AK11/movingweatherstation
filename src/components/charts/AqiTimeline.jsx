import {
  Area, AreaChart, CartesianGrid, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts'
import { format } from 'date-fns'
import ChartTooltip from './ChartTooltip'

const LIMITS = [
  [50, '#22c55e', 'Good ≤ 50'],
  [100, '#84cc16', 'Satisfactory ≤ 100'],
  [200, '#eab308', 'Moderate ≤ 200'],
]

export default function AqiTimeline({ data }) {
  return (
    <div className="h-[280px]">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 8, bottom: 0, left: -12 }}>
          <defs>
            <linearGradient id="aqiFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#5eead4" stopOpacity={0.35} />
              <stop offset="100%" stopColor="#5eead4" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="rgba(255,255,255,0.05)" vertical={false} />
          <XAxis
            dataKey="timestamp"
            type="number"
            scale="time"
            domain={['dataMin', 'dataMax']}
            tickFormatter={(t) => format(t, 'HH:mm')}
            stroke="#475569"
            tick={{ fontSize: 11 }}
            tickLine={false}
            axisLine={false}
            minTickGap={50}
          />
          <YAxis
            stroke="#475569"
            tick={{ fontSize: 11 }}
            tickLine={false}
            axisLine={false}
            domain={[0, (max) => Math.max(120, Math.ceil(max / 50) * 50)]}
          />
          {LIMITS.map(([y, color, label]) => (
            <ReferenceLine
              key={y}
              y={y}
              stroke={color}
              strokeDasharray="4 4"
              strokeOpacity={0.5}
              label={{ value: label, position: 'insideTopRight', fill: color, fontSize: 10 }}
            />
          ))}
          <Tooltip content={<ChartTooltip />} />
          <Area
            type="monotone"
            dataKey="aqi"
            name="AQI"
            stroke="#5eead4"
            strokeWidth={2}
            fill="url(#aqiFill)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}