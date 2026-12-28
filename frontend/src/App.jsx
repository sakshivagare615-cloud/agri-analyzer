import { useEffect, useState } from 'react'
import { getMeta, getProfit, getForecast } from './api'
import Controls from './components/Controls'
import { ProfitChart, ForecastChart } from './components/Charts'
import ResultTable from './components/ResultTable'

const inr = (n) => '₹' + Math.round(n).toLocaleString('en-IN')
const Card = ({ title, children }) => (
  <div className="bg-white border border-slate-200 rounded-xl p-4">
    {title && <h3 className="font-semibold text-sm mb-3">{title}</h3>}{children}
  </div>
)
const Kpi = ({ label, value }) => (
  <div className="bg-white border border-slate-200 rounded-xl p-4">
    <div className="text-xs text-slate-500">{label}</div>
    <div className="text-2xl font-bold text-green-700">{value}</div>
  </div>
)

export default function App() {
  const [meta, setMeta] = useState(null)
  const [form, setForm] = useState({ crop: 'Onion', origin: 'Pune', quantity: 50, rate: 3.5, labour: 40, prod_cost: 0 })
  const [profit, setProfit] = useState(null)
  const [forecast, setForecast] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const run = async (f = form) => {
    setLoading(true); setError('')
    try {
      const p = await getProfit(f)
      setProfit(p)
      try { setForecast(await getForecast({ crop: f.crop, mandi: p.best.mandi })) } catch { setForecast(null) }
    } catch (e) { setError(e.message + ' — Flask backend चालू आहे का?') }
    setLoading(false)
  }

  useEffect(() => {
    getMeta().then((m) => { setMeta(m); run() }).catch((e) => setError(e.message + ' — Flask backend चालू आहे का?'))
  }, [])

  return (
    <div className="min-h-screen">
      <header className="bg-gradient-to-r from-green-900 to-green-600 text-white px-7 py-5">
        <h1 className="text-xl font-bold">🌾 Smart Agriculture Market Price & Profitability Analyzer</h1>
        <p className="text-sm opacity-85">Maharashtra mandis · find where selling gives the highest net profit</p>
      </header>
      <main className="max-w-6xl mx-auto p-4 grid gap-4">
        {error && <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 text-sm">{error}</div>}
        {meta && <Controls meta={meta} form={form} setForm={setForm} onRun={() => run()} loading={loading} />}
        {profit && (
          <>
            <p className="text-xs text-slate-500">Prices: {profit.source === 'live' ? 'Live Agmarknet (data.gov.in)' : 'Historical monthly data'} · as of {profit.as_of}</p>
            <div className="grid gap-3 grid-cols-2 lg:grid-cols-4">
              <Kpi label="Best market" value={profit.best.mandi} />
              <Kpi label="Net profit" value={inr(profit.best.net_profit)} />
              <Kpi label="Modal price" value={inr(profit.best.price) + '/qtl'} />
              <Kpi label="Distance" value={profit.best.distance_km + ' km'} />
            </div>
            <div className="grid gap-4 lg:grid-cols-2">
              <Card title="Net profit by mandi"><ProfitChart results={profit.results} /></Card>
              <Card title={`Price trend & 6-month forecast (${profit.best.mandi})`}>
                {forecast && <><ForecastChart data={forecast} />
                <p className="text-xs text-slate-500 mt-2">Model: linear trend + seasonality, R² = {forecast.r2}</p></>}
              </Card>
            </div>
            <Card title="Mandi comparison">
              <ResultTable results={profit.results} />
              <p className="text-xs text-slate-500 mt-3">Sample (synthetic) data. Distances approximate.</p>
            </Card>
          </>
        )}
      </main>
    </div>
  )
}
