import { Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useI18n } from '../i18n/context'
import { inr } from '../lib/format'

const GREEN = '#2e7d32', LIGHT = '#a5d6a7', ORANGE = '#ef6c00', BLUE = '#1565c0'
const kfmt = (v) => (Math.abs(v) >= 1000 ? `${Math.round(v / 1000)}k` : v)

export function ProfitChart({ results }) {
  const { place, t } = useI18n()
  const data = results.map((r) => ({ ...r, name: place(r.mandi) }))
  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
        <XAxis dataKey="name" tick={{ fontSize: 11 }} interval={0} angle={-25} textAnchor="end" height={64} />
        <YAxis tickFormatter={kfmt} />
        <Tooltip formatter={(v) => inr(v)} />
        <Bar dataKey="net_profit" name={t('col.net')} radius={[6, 6, 0, 0]} animationDuration={900}>
          {data.map((d, i) => <Cell key={d.mandi} fill={d.net_profit < 0 ? '#e53935' : i === 0 ? GREEN : LIGHT} />)}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}

export function CostPie({ parts }) {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <PieChart>
        <Pie data={parts} dataKey="value" nameKey="name" innerRadius={60} outerRadius={105} paddingAngle={2} animationDuration={900}>
          {parts.map((p) => <Cell key={p.name} fill={p.color} />)}
        </Pie>
        <Tooltip formatter={(v) => inr(v)} />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  )
}

export function ForecastChart({ data }) {
  const { t } = useI18n()
  const h = data.history, f = data.forecast
  const rows = [
    ...h.map((x, i) => ({ date: x.date.slice(0, 7), actual: x.price, forecast: i === h.length - 1 ? x.price : null })),
    ...f.map((x) => ({ date: x.date.slice(0, 7), forecast: x.price })),
  ]
  return (
    <ResponsiveContainer width="100%" height={320}>
      <LineChart data={rows}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
        <XAxis dataKey="date" tick={{ fontSize: 11 }} interval={Math.max(0, Math.floor(rows.length / 8))} />
        <YAxis domain={['auto', 'auto']} />
        <Tooltip formatter={(v) => inr(v)} />
        <Legend />
        <Line dataKey="actual" name={t('chart.actual')} stroke={GREEN} dot={false} strokeWidth={2.5} animationDuration={1100} />
        <Line dataKey="forecast" name={t('chart.forecast')} stroke={ORANGE} strokeDasharray="6 4" dot={false} strokeWidth={2.5} animationDuration={1400} />
      </LineChart>
    </ResponsiveContainer>
  )
}

export function SeasonChart({ data, bestMonth }) {
  const { t } = useI18n()
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
        <XAxis dataKey="label" tick={{ fontSize: 11 }} />
        <YAxis domain={['auto', 'auto']} tickFormatter={kfmt} />
        <Tooltip formatter={(v) => inr(v)} />
        <Bar dataKey="price" name={t('trends.avgprice')} radius={[6, 6, 0, 0]} animationDuration={900}>
          {data.map((d) => <Cell key={d.m} fill={d.m === bestMonth ? GREEN : LIGHT} />)}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}

export function SensChart({ data }) {
  const { t } = useI18n()
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
        <XAxis dataKey="label" tick={{ fontSize: 11 }} />
        <YAxis tickFormatter={kfmt} />
        <Tooltip formatter={(v) => inr(v)} />
        <Bar dataKey="net" name={t('col.net')} radius={[6, 6, 0, 0]} animationDuration={700}>
          {data.map((d) => <Cell key={d.label} fill={d.net < 0 ? '#e53935' : d.active ? GREEN : LIGHT} />)}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}

export function CompareChart({ rows, a, b }) {
  const { place } = useI18n()
  return (
    <ResponsiveContainer width="100%" height={320}>
      <LineChart data={rows}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
        <XAxis dataKey="date" tick={{ fontSize: 11 }} interval={Math.max(0, Math.floor(rows.length / 8))} />
        <YAxis domain={['auto', 'auto']} />
        <Tooltip formatter={(v) => inr(v)} />
        <Legend />
        <Line dataKey="A" name={place(a)} stroke={GREEN} dot={false} strokeWidth={2.5} animationDuration={1000} />
        {a !== b && <Line dataKey="B" name={place(b)} stroke={BLUE} dot={false} strokeWidth={2.5} animationDuration={1300} />}
      </LineChart>
    </ResponsiveContainer>
  )
}

export function AvgBars({ data }) {
  const { t } = useI18n()
  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={data} layout="vertical" margin={{ left: 20 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
        <XAxis type="number" tickFormatter={kfmt} />
        <YAxis type="category" dataKey="name" width={90} tick={{ fontSize: 11 }} />
        <Tooltip formatter={(v) => inr(v)} />
        <Bar dataKey="avg" name={t('trends.avgprice')} radius={[0, 6, 6, 0]} animationDuration={900}>
          {data.map((d) => <Cell key={d.mandi} fill={d.hl ? GREEN : LIGHT} />)}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}
