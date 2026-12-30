import { useMemo, useState } from 'react'
import { useMeta } from '../context/metaContext'
import { useI18n } from '../i18n/context'
import { inr, num, roadKm } from '../lib/format'
import AnimatedNumber from '../components/AnimatedNumber'
import { ExplainCard, Field, Kpi, NumInput, PageHeader, PlaceSelect } from '../components/ui'

// Indicative figures (assumptions) – users can edit the rate per km.
const VEHICLES = [
  { id: 'mini', cap: 8, rate: 14 }, { id: 'pickup', cap: 15, rate: 18 },
  { id: 'tempo', cap: 30, rate: 24 }, { id: 'truck', cap: 100, rate: 32 },
]

export default function Transport() {
  const { meta } = useMeta()
  const { t, place } = useI18n()
  const places = meta.mandis.map((m) => m.name)
  const [form, setForm] = useState({ from: places[0], to: places[1] || places[0], qty: 40, vehicle: 'pickup', rate: 18, back: true, km: '' })
  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }))
  const pickVehicle = (id) => setForm((f) => ({ ...f, vehicle: id, rate: VEHICLES.find((v) => v.id === id).rate }))

  const r = useMemo(() => {
    const A = meta.mandis.find((m) => m.name === form.from), B = meta.mandis.find((m) => m.name === form.to)
    const auto = A && B ? roadKm(A, B) : 0
    const km = +form.km > 0 ? +form.km : auto
    const v = VEHICLES.find((x) => x.id === form.vehicle), qty = Math.max(0, +form.qty || 0)
    const trips = Math.max(1, Math.ceil(qty / v.cap)), rate = Math.max(0, +form.rate || 0)
    const total = km * rate * trips * (form.back ? 2 : 1)
    return { km, auto, trips, total, perQ: qty ? total / qty : 0, util: qty ? (qty / (trips * v.cap)) * 100 : 0, cap: v.cap, qty }
  }, [form, meta])

  const lines = [
    t('transport.ex.main', { qty: num(r.qty), trips: r.trips, vehicle: t(`veh.${form.vehicle}`), cap: r.cap, km: r.km, total: inr(r.total), perq: inr(r.perQ) }),
    form.back ? t('transport.ex.back') : t('transport.ex.oneway'),
    ...(r.util < 85 ? [t('transport.ex.util', { util: Math.round(r.util) })] : []),
  ]

  return (
    <div>
      <PageHeader icon="🚚" title={t('transport.title')} subtitle={t('transport.sub')} />
      <div className="grid lg:grid-cols-[320px_1fr] gap-6 items-start">
        <div className="card space-y-4 lg:sticky lg:top-20">
          <h2 className="font-bold text-green-800">{t('common.inputs')}</h2>
          <Field label={t('transport.from')}><PlaceSelect places={places} value={form.from} onChange={set('from')} /></Field>
          <Field label={t('transport.to')}><PlaceSelect places={places} value={form.to} onChange={set('to')} /></Field>
          <Field label={t('f.quantity')}><NumInput value={form.qty} onChange={set('qty')} /></Field>
          <Field label={t('transport.vehicle')}>
            <select className="input" value={form.vehicle} onChange={(e) => pickVehicle(e.target.value)}>
              {VEHICLES.map((v) => <option key={v.id} value={v.id}>{t(`veh.${v.id}`)} · {v.cap} qtl</option>)}
            </select>
          </Field>
          <Field label={t('transport.rate')} hint={t('transport.rate.hint')}><NumInput value={form.rate} onChange={set('rate')} /></Field>
          <Field label={t('transport.km')} hint={t('transport.km.hint', { km: r.auto })}><NumInput value={form.km} onChange={set('km')} /></Field>
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input type="checkbox" className="w-4 h-4 accent-green-700" checked={form.back} onChange={(e) => set('back')(e.target.checked)} />{t('transport.back')}
          </label>
        </div>
        <div className="space-y-5 min-w-0">
          <div className="card">
            <div className="flex justify-between text-sm font-semibold text-green-800"><span>📍 {place(form.from)}</span><span>{place(form.to)} 🏪</span></div>
            <div className="truck-track mt-2"><span className="truck">🚚</span></div>
            <div className="text-center text-xs text-slate-500 mt-1">≈ {r.km} km</div>
          </div>
          <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
            <Kpi label={t('transport.k.total')} accent><AnimatedNumber value={r.total} format={inr} /></Kpi>
            <Kpi label={t('transport.k.perq')}><AnimatedNumber value={r.perQ} format={(v) => inr(v)} /></Kpi>
            <Kpi label={t('transport.k.trips')}><AnimatedNumber value={r.trips} /></Kpi>
            <Kpi label={t('transport.k.util')}><AnimatedNumber value={r.util} format={(v) => `${Math.round(v)}%`} /></Kpi>
          </div>
          <ExplainCard lines={lines} />
          <p className="text-xs text-slate-400">{t('transport.note')}</p>
        </div>
      </div>
    </div>
  )
}
