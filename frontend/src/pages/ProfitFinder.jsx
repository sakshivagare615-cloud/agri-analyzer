import { useCallback, useEffect, useState } from 'react'
import { getProfit } from '../api'
import { useMeta } from '../context/metaContext'
import { useI18n } from '../i18n/context'
import { inr, num } from '../lib/format'
import AnimatedNumber from '../components/AnimatedNumber'
import { CostPie, ProfitChart } from '../components/Charts'
import ResultTable from '../components/ResultTable'
import { CropSelect, ErrorBox, ExplainCard, Field, Kpi, Loading, NumInput, PageHeader, PlaceSelect } from '../components/ui'

function buildExplain(t, crop, place, data, f) {
  const { best, results } = data
  const qty = num(f.quantity), cname = crop(f.crop)
  if (best.net_profit < 0) return [t('finder.ex.loss', { crop: cname, loss: inr(-best.net_profit), mandi: place(best.mandi) })]
  const out = [t('finder.ex.best', { qty, crop: cname, mandi: place(best.mandi), profit: inr(best.net_profit) })]
  const worst = results[results.length - 1]
  if (worst.mandi !== best.mandi) out.push(t('finder.ex.worst', { diff: inr(best.net_profit - worst.net_profit), worst: place(worst.mandi) }))
  const home = results.find((r) => r.mandi === f.origin)
  if (home && home.mandi === best.mandi) out.push(t('finder.ex.homebest'))
  else if (home) out.push(t('finder.ex.home', { origin: place(f.origin), diff: inr(best.net_profit - home.net_profit), transport: inr(best.transport) }))
  const base = best.revenue || 1, pc = (x) => Math.max(0, Math.round((x / base) * 100))
  out.push(t('finder.ex.split', { transport: pc(best.transport), fee: pc(best.fee), labour: pc(best.labour), prod: pc(f.prod_cost * f.quantity), profit: pc(best.net_profit) }))
  return out
}

export default function ProfitFinder() {
  const { meta } = useMeta()
  const { t, crop, place } = useI18n()
  const crops = meta.crops.map((c) => c.name), places = meta.mandis.map((m) => m.name)
  const [form, setForm] = useState({
    crop: crops.includes('Onion') ? 'Onion' : crops[0], origin: places.includes('Pune') ? 'Pune' : places[0],
    quantity: 50, rate: 3.5, labour: 40, prod_cost: 0,
  })
  const [data, setData] = useState(null)
  const [used, setUsed] = useState(form)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }))

  const run = useCallback(async (f) => {
    if (!(+f.quantity > 0) || +f.rate < 0 || +f.labour < 0 || +f.prod_cost < 0) { setError(t('err.invalid')); return }
    setLoading(true); setError('')
    try { setData(await getProfit(f)); setUsed(f) } catch { setError(t('err.api')) }
    setLoading(false)
  }, [t])
  useEffect(() => { run(form) }, []) // eslint-disable-line

  const best = data?.best
  const parts = best && [
    { name: t('col.transport'), value: best.transport, color: '#fb8c00' },
    { name: t('col.fee'), value: best.fee, color: '#8e24aa' },
    { name: t('col.labour'), value: best.labour, color: '#1e88e5' },
    { name: t('finder.prod'), value: used.prod_cost * used.quantity, color: '#757575' },
    { name: t('finder.profit'), value: Math.max(0, best.net_profit), color: '#2e7d32' },
  ].filter((p) => p.value > 0)

  return (
    <div>
      <PageHeader icon="💰" title={t('finder.title')} subtitle={t('finder.sub')} />
      <div className="grid lg:grid-cols-[320px_1fr] gap-6 items-start">
        <form className="card space-y-4 lg:sticky lg:top-20" onSubmit={(e) => { e.preventDefault(); run(form) }}>
          <h2 className="font-bold text-green-800">{t('common.inputs')}</h2>
          <Field label={t('f.crop')}><CropSelect crops={crops} value={form.crop} onChange={set('crop')} /></Field>
          <Field label={t('f.location')} hint={t('f.location.hint')}><PlaceSelect places={places} value={form.origin} onChange={set('origin')} /></Field>
          <Field label={t('f.quantity')}><NumInput value={form.quantity} onChange={set('quantity')} /></Field>
          <Field label={t('f.rate')} hint={t('f.rate.hint')}><NumInput value={form.rate} step="0.5" onChange={set('rate')} /></Field>
          <Field label={t('f.labour')}><NumInput value={form.labour} onChange={set('labour')} /></Field>
          <Field label={t('f.prodcost')} hint={t('f.prodcost.hint')}><NumInput value={form.prod_cost} onChange={set('prod_cost')} /></Field>
          <button className="btn btn-primary w-full" disabled={loading}>{loading ? t('common.calculating') : t('common.calculate')}</button>
        </form>

        <div className="space-y-5 min-w-0">
          {error && <ErrorBox>{error}</ErrorBox>}
          {!data && !error && <Loading text={t('common.loading')} />}
          {data && (
            <>
              <p className="text-xs text-slate-500">
                {data.source === 'live' ? t('finder.src.live') : t('finder.src.hist')} · {t('common.asof')} {data.as_of}
              </p>
              <div key={best.mandi + best.net_profit} className="grid grid-cols-2 xl:grid-cols-4 gap-3">
                <Kpi label={t('finder.k.best')} accent>🏆 {place(best.mandi)}</Kpi>
                <Kpi label={t('finder.k.profit')}><AnimatedNumber value={best.net_profit} format={(v) => inr(v)} /></Kpi>
                <Kpi label={t('finder.k.price')}><AnimatedNumber value={best.price} format={(v) => inr(v)} /></Kpi>
                <Kpi label={t('finder.k.dist')}><AnimatedNumber value={best.distance_km} format={(v) => `${Math.round(v)} km`} /></Kpi>
              </div>
              <ExplainCard lines={buildExplain(t, crop, place, data, used)} />
              <div className="grid xl:grid-cols-2 gap-5">
                <div className="card"><h3 className="font-semibold mb-2">{t('finder.chart1')}</h3><ProfitChart results={data.results} /></div>
                <div className="card"><h3 className="font-semibold mb-1">{t('finder.chart2')}</h3><p className="text-xs text-slate-500 mb-1">{t('finder.chart2.sub', { mandi: place(best.mandi) })}</p><CostPie parts={parts} /></div>
              </div>
              <div className="card"><h3 className="font-semibold mb-3">{t('finder.table')}</h3><ResultTable results={data.results} /></div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
