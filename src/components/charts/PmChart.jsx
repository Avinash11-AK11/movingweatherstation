import {
  CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts'
import { format } from 'date-fns'
import ChartTooltip from './ChartTooltip'

export default function PmChart({ data }) {
  return (
    <div className="h-[260px]">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 10, right: 8, bottom: 0, left: -12 }}>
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
          <YAxis stroke="#475569" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
          <ReferenceLine
            y={15}
            stroke="#94a3b8"
            strokeDasharray="4 4"
            label={{ value: 'WHO PM2.5 · 15', position: 'insideBottomRight', fill: '#94a3b8', fontSize: 10 }}
          />
          <ReferenceLine
            y={60}
            stroke="#f97316"
            strokeDasharray="4 4"
            label={{ value: 'CPCB PM2.5 · 60', position: 'insideTopRight', fill: '#f97316', fontSize: 10 }}
          />
          <Tooltip content={<ChartTooltip units={{ pm25: ' µg/m³', pm10: ' µg/m³' }} />} />
          <Line type="monotone" dataKey="pm25" name="PM2.5" stroke="#5eead4" strokeWidth={2} dot={false} />
          <Line type="monotone" dataKey="pm10" name="PM10" stroke="#818cf8" strokeWidth={2} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}