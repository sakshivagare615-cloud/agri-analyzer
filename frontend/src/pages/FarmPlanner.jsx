import { useEffect, useState } from 'react'
import { getProfit } from '../api'
import { useMeta } from '../context/metaContext'
import { useI18n } from '../i18n/context'
import { inr, num } from '../lib/format'
import AnimatedNumber from '../components/AnimatedNumber'
import { SensChart } from '../components/Charts'
import { ErrorBox, ExplainCard, Field, Kpi, Loading, NumInput, PageHeader, PlaceSelect, CropSelect } from '../components/ui'

export default function FarmPlanner() {
  const { meta } = useMeta()
  const { t, crop, place } = useI18n()
  const crops = meta.crops.map((c) => c.name), places = meta.mandis.map((m) => m.name)
  const cropInfo = (n) => meta.crops.find((c) => c.name === n)
  const first = crops.includes('Onion') ? 'Onion' : crops[0]
  const [form, setForm] = useState({
    crop: first, origin: places.includes('Pune') ? 'Pune' : places[0], acres: 2,
    yieldPerAcre: cropInfo(first)?.yield_per_acre ?? 10, costPerAcre: cropInfo(first)?.cost_per_acre ?? 30000, rate: 3.5, labour: 40,
  })
  const [calc, setCalc] = useState(null)
  const [what, setWhat] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }))
  const pickCrop = (c) => setForm((f) => ({ ...f, crop: c, yieldPerAcre: cropInfo(c)?.yield_per_acre ?? f.yieldPerAcre, costPerAcre: cropInfo(c)?.cost_per_acre ?? f.costPerAcre }))

  const run = async (f) => {
    const acres = +f.acres, y = +f.yieldPerAcre, c = +f.costPerAcre
    if (!(acres > 0) || !(y > 0) || c < 0) { setError(t('err.invalid')); return }
    const qty = acres * y, totalCost = acres * c
    setLoading(true); setError('')
    try {
      const d = await getProfit({ crop: f.crop, origin: f.origin, quantity: qty, rate: f.rate, labour: f.labour, prod_cost: totalCost / qty })
      setCalc({ b: d.best, qty, totalCost, acres, crop: f.crop }); setWhat(0)
    } catch { setError(t('err.api')) }
    setLoading(false)
  }
  useEffect(() => { run(form) }, []) // eslint-disable-line

  let out = null
  if (calc) {
    const { b, qty, totalCost, acres } = calc
    const at = (pct) => { const k = 1 + pct / 100; return b.revenue * k - b.transport - b.fee * k - b.labour - totalCost }
    const net = at(what), invested = totalCost + b.transport + b.labour + b.fee * (1 + what / 100)
    const feePct = b.revenue ? b.fee / b.revenue : 0
    const breakeven = (totalCost + b.transport + b.labour) / (qty * (1 - feePct))
    const price = b.price * (1 + what / 100), safety = ((price - breakeven) / price) * 100
    const sens = [-40, -30, -20, -10, 0, 10, 20, 30].map((p) => ({ label: `${p > 0 ? '+' : ''}${p}%`, net: Math.round(at(p)), active: p === 0 }))
    const lines = [
      t('planner.ex.prod', { acres: num(acres, 1), crop: crop(calc.crop), qty: num(qty, 1), cost: inr(totalCost) }),
      net >= 0
        ? t('planner.ex.profit', { mandi: place(b.mandi), profit: inr(net), peracre: inr(net / acres), roi: num((net / invested) * 100, 1) })
        : t('planner.ex.loss', { mandi: place(b.mandi), loss: inr(-net) }),
      price >= breakeven
        ? t('planner.ex.safe', { be: inr(breakeven), price: inr(price), pct: num(safety, 1) })
        : t('planner.ex.unsafe', { be: inr(breakeven), price: inr(price) }),
    ]
    out = { b, qty, totalCost, net, breakeven, price, sens, lines, perAcre: net / acres, roi: (net / invested) * 100 }
  }

  return (
    <div>
      <PageHeader icon="🧮" title={t('planner.title')} subtitle={t('planner.sub')} />
      <div className="grid lg:grid-cols-[320px_1fr] gap-6 items-start">
        <form className="card space-y-4 lg:sticky lg:top-20" onSubmit={(e) => { e.preventDefault(); run(form) }}>
          <h2 className="font-bold text-green-800">{t('common.inputs')}</h2>
          <Field label={t('f.crop')}><CropSelect crops={crops} value={form.crop} onChange={pickCrop} /></Field>
          <Field label={t('f.location')}><PlaceSelect places={places} value={form.origin} onChange={set('origin')} /></Field>
          <Field label={t('planner.acres')}><NumInput value={form.acres} step="0.5" onChange={set('acres')} /></Field>
          <Field label={t('planner.yield')} hint={t('planner.yield.hint')}><NumInput value={form.yieldPerAcre} step="0.5" onChange={set('yieldPerAcre')} /></Field>
          <Field label={t('planner.cost')} hint={t('planner.cost.hint')}><NumInput value={form.costPerAcre} step="500" onChange={set('costPerAcre')} /></Field>
          <Field label={t('f.rate')}><NumInput value={form.rate} step="0.5" onChange={set('rate')} /></Field>
          <Field label={t('f.labour')}><NumInput value={form.labour} onChange={set('labour')} /></Field>
          <button className="btn btn-primary w-full" disabled={loading}>{loading ? t('common.calculating') : t('common.calculate')}</button>
        </form>

        <div className="space-y-5 min-w-0">
          {error && <ErrorBox>{error}</ErrorBox>}
          {!out && !error && <Loading text={t('common.loading')} />}
          {out && (
            <>
              <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
                <Kpi label={t('planner.k.prod')}><AnimatedNumber value={out.qty} format={(v) => `${num(v, 1)} qtl`} /></Kpi>
                <Kpi label={t('planner.k.cost')}><AnimatedNumber value={out.totalCost} format={inr} /></Kpi>
                <Kpi label={t('planner.k.net')} accent><span className={out.net < 0 ? 'text-red-600' : ''}><AnimatedNumber value={out.net} format={inr} /></span></Kpi>
                <Kpi label={t('planner.k.roi')}><span className={out.roi < 0 ? 'text-red-600' : ''}><AnimatedNumber value={out.roi} format={(v) => `${num(v, 1)}%`} /></span></Kpi>
              </div>
              <ExplainCard lines={out.lines} />
              <div className="card">
                <h3 className="font-semibold">{t('planner.what')}</h3>
                <p className="text-xs text-slate-500 mb-3">{t('planner.what.sub')}</p>
                <div className="flex items-center gap-4">
                  <span className="text-xs text-slate-500 w-10">-40%</span>
                  <input type="range" min="-40" max="30" step="5" value={what} onChange={(e) => setWhat(+e.target.value)} />
                  <span className="text-xs text-slate-500 w-10">+30%</span>
                </div>
                <div className="mt-2 text-center text-sm">
                  {t('planner.what.now')}: <b className="text-green-700">{what > 0 ? '+' : ''}{what}%</b> → {t('planner.k.net')}: <b className={out.net < 0 ? 'text-red-600' : 'text-green-700'}>{inr(out.net)}</b>
                </div>
              </div>
              <div className="grid xl:grid-cols-2 gap-5">
                <div className="card"><h3 className="font-semibold mb-1">{t('planner.chart')}</h3><p className="text-xs text-slate-500 mb-1">{t('planner.chart.sub')}</p><SensChart data={out.sens} /></div>
                <div className="card">
                  <h3 className="font-semibold mb-3">{t('planner.summary')}</h3>
                  <dl className="text-sm divide-y divide-slate-100">
                    {[
                      [t('planner.s.market'), place(out.b.mandi)], [t('planner.s.price'), inr(out.price) + ' / qtl'],
                      [t('planner.s.be'), inr(out.breakeven) + ' / qtl'], [t('planner.s.peracre'), inr(out.perAcre)],
                      [t('col.transport'), inr(out.b.transport)], [t('col.fee'), inr(out.b.fee)], [t('col.labour'), inr(out.b.labour)],
                    ].map(([k, v]) => <div key={k} className="flex justify-between py-2"><dt className="text-slate-500">{k}</dt><dd className="font-semibold">{v}</dd></div>)}
                  </dl>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
