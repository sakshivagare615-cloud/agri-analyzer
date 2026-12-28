import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, LineChart, Line, CartesianGrid, Legend } from 'recharts'
const inr = (n) => '₹' + Math.round(n).toLocaleString('en-IN')

export function ProfitChart({ results }) {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={results}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
        <XAxis dataKey="mandi" tick={{ fontSize: 11 }} interval={0} angle={-25} textAnchor="end" height={60} />
        <YAxis tickFormatter={(v) => (v / 1000) + 'k'} />
        <Tooltip formatter={(v) => inr(v)} />
        <Bar dataKey="net_profit" name="Net profit" radius={[4, 4, 0, 0]}>
          {results.map((_, i) => <Cell key={i} fill={i === 0 ? '#2e7d32' : '#a5d6a7'} />)}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}

export function ForecastChart({ data }) {
  const h = data.history, f = data.forecast
  const rows = [
    ...h.map((x, i) => ({ date: x.date.slice(0, 7), actual: x.price, forecast: i === h.length - 1 ? x.price : null })),
    ...f.map((x) => ({ date: x.date.slice(0, 7), forecast: x.price })),
  ]
  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={rows}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
        <XAxis dataKey="date" tick={{ fontSize: 11 }} interval={5} />
        <YAxis domain={['auto', 'auto']} />
        <Tooltip formatter={(v) => inr(v)} />
        <Legend />
        <Line dataKey="actual" name="Actual" stroke="#2e7d32" dot={false} strokeWidth={2} />
        <Line dataKey="forecast" name="Forecast" stroke="#ef6c00" strokeDasharray="6 4" dot={false} strokeWidth={2} />
      </LineChart>
    </ResponsiveContainer>
  )
}
