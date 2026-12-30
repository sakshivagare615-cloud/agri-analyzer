import { useEffect, useMemo, useState } from 'react'
import { getForecast } from '../api'
import { useMeta } from '../context/metaContext'
import { useI18n } from '../i18n/context'
import { inr, mean } from '../lib/format'
import AnimatedNumber from '../components/AnimatedNumber'
import { ForecastChart, SeasonChart } from '../components/Charts'
import { CropSelect, ErrorBox, ExplainCard, Field, Kpi, Loading, PageHeader, PlaceSelect } from '../components/ui'

export default function Trends() {
  const { meta } = useMeta()
  const { t, crop, place, month } = useI18n()
  const crops = meta.crops.map((c) => c.name), places = meta.mandis.map((m) => m.name)
  const [sel, setSel] = useState({ crop: crops.includes('Onion') ? 'Onion' : crops[0], mandi: places.includes('Pune') ? 'Pune' : places[0] })
  const [f, setF] = useState(null)
  const [state, setState] = useState('loading')

  useEffect(() => {
    let alive = true
    setState('loading')
    getForecast(sel).then((d) => { if (alive) { setF(d); setState('ok') } }).catch(() => { if (alive) setState('nodata') })
    return () => { alive = false }
  }, [sel])

  const info = useMemo(() => {
    if (!f) return null
    const hist = f.history, fc = f.forecast
    const now = hist[hist.length - 1].price
    const change = ((mean(fc.map((x) => x.price)) - mean(hist.slice(-3).map((x) => x.price))) / mean(hist.slice(-3).map((x) => x.price))) * 100
    const by = Array.from({ length: 12 }, () => [])
    hist.forEach((x) => by[new Date(x.date).getUTCMonth()].push(x.price))
    const seasonal = by.map((a, m) => ({ m, price: a.length ? Math.round(mean(a)) : null })).filter((x) => x.price)
    const bestM = seasonal.reduce((a, b) => (b.price > a.price ? b : a)), worstM = seasonal.reduce((a, b) => (b.price < a.price ? b : a))
    const peak = fc.reduce((a, b) => (b.price > a.price ? b : a))
    return { now, change, seasonal, bestM, worstM, peak, last: fc[fc.length - 1].price }
  }, [f])

  const lines = info && (() => {
    const dir = info.change > 3 ? 'rising' : info.change < -3 ? 'falling' : 'stable'
    const r2 = f.r2 > 0.8 ? 'high' : f.r2 > 0.5 ? 'mid' : 'low'
    return [
      t(`trends.ex.${dir}`, { crop: crop(sel.crop), mandi: place(sel.mandi), pct: Math.abs(info.change).toFixed(1) }),
      t('trends.ex.peak', { month: month(new Date(info.peak.date).getUTCMonth()), price: inr(info.peak.price) }),
      t('trends.ex.season', { best: month(info.bestM.m), worst: month(info.worstM.m) }),
      t(`trends.ex.r2${r2}`, { r2: f.r2 }),
    ]
  })()

  return (
    <div>
      <PageHeader icon="📈" title={t('trends.title')} subtitle={t('trends.sub')} />
      <div className="card grid sm:grid-cols-2 gap-4 mb-5">
        <Field label={t('f.crop')}><CropSelect crops={crops} value={sel.crop} onChange={(v) => setSel({ ...sel, crop: v })} /></Field>
        <Field label={t('f.market')}><PlaceSelect places={places} value={sel.mandi} onChange={(v) => setSel({ ...sel, mandi: v })} /></Field>
      </div>
      {state === 'loading' && <Loading text={t('common.loading')} />}
      {state === 'nodata' && <ErrorBox>{t('err.nodata')}</ErrorBox>}
      {state === 'ok' && info && (
        <div className="space-y-5" key={sel.crop + sel.mandi}>
          <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
            <Kpi label={t('trends.k.now')}><AnimatedNumber value={info.now} format={inr} /></Kpi>
            <Kpi label={t('trends.k.in6')}><AnimatedNumber value={info.last} format={inr} /></Kpi>
            <Kpi label={t('trends.k.change')} accent>
              <span className={info.change < 0 ? 'text-red-600' : ''}>{info.change >= 0 ? '▲' : '▼'} <AnimatedNumber value={Math.abs(info.change)} format={(v) => v.toFixed(1) + '%'} /></span>
            </Kpi>
            <Kpi label={t('trends.k.best')}>{month(info.bestM.m)}</Kpi>
          </div>
          <ExplainCard lines={lines} />
          <div className="card"><h3 className="font-semibold mb-2">{t('trends.chart1')}</h3><ForecastChart data={f} /></div>
          <div className="grid xl:grid-cols-2 gap-5">
            <div className="card">
              <h3 className="font-semibold">{t('trends.chart2')}</h3><p className="text-xs text-slate-500 mb-2">{t('trends.chart2.sub')}</p>
              <SeasonChart data={info.seasonal.map((s) => ({ ...s, label: month(s.m, 'short') }))} bestMonth={info.bestM.m} />
            </div>
            <div className="card">
              <h3 className="font-semibold mb-3">{t('trends.next')}</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {f.forecast.map((x) => {
                  const d = ((x.price - info.now) / info.now) * 100
                  return (
                    <div key={x.date} className="rounded-xl border border-green-100 p-3 bg-green-50/50 card-hover">
                      <div className="text-xs text-slate-500">{month(new Date(x.date).getUTCMonth())} {x.date.slice(0, 4)}</div>
                      <div className="font-bold text-green-800">{inr(x.price)}</div>
                      <div className={'text-xs font-semibold ' + (d < 0 ? 'text-red-600' : 'text-green-600')}>{d >= 0 ? '▲' : '▼'} {Math.abs(d).toFixed(1)}%</div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
