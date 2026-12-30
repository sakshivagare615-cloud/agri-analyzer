import { useEffect, useMemo, useState } from 'react'
import { getPrices } from '../api'
import { useMeta } from '../context/metaContext'
import { useI18n } from '../i18n/context'
import { inr, mean, std } from '../lib/format'
import { AvgBars, CompareChart } from '../components/Charts'
import { CropSelect, ErrorBox, ExplainCard, Field, Loading, PageHeader, PlaceSelect } from '../components/ui'

export default function Compare() {
  const { meta } = useMeta()
  const { t, crop, place } = useI18n()
  const crops = meta.crops.map((c) => c.name)
  const [cropSel, setCropSel] = useState(crops.includes('Onion') ? 'Onion' : crops[0])
  const [rows, setRows] = useState(null)
  const [err, setErr] = useState(false)
  const [a, setA] = useState('')
  const [b, setB] = useState('')

  useEffect(() => {
    let alive = true
    setRows(null); setErr(false)
    getPrices(cropSel).then((r) => {
      if (!alive) return
      setRows(r)
      const names = [...new Set(r.map((x) => x.mandi))]
      setA((p) => (names.includes(p) ? p : names[0])); setB((p) => (names.includes(p) ? p : names[1] || names[0]))
    }).catch(() => alive && setErr(true))
    return () => { alive = false }
  }, [cropSel])

  const names = useMemo(() => (rows ? [...new Set(rows.map((x) => x.mandi))] : []), [rows])
  const calc = useMemo(() => {
    if (!rows || !a || !b) return null
    const ser = (m) => rows.filter((x) => x.mandi === m).map((x) => x.modal_price)
    const stat = (m) => { const s = ser(m); return { avg: mean(s), min: Math.min(...s), max: Math.max(...s), cv: (std(s) / mean(s)) * 100, last: s[s.length - 1] } }
    const dates = [...new Set(rows.map((x) => x.date))].sort()
    const get = (m, d) => rows.find((x) => x.mandi === m && x.date === d)?.modal_price
    const chart = dates.map((d) => ({ date: d.slice(0, 7), A: get(a, d), B: get(b, d) }))
    const avgs = names.map((m) => ({ mandi: m, name: place(m), avg: Math.round(stat(m).avg), hl: m === a || m === b })).sort((x, y) => y.avg - x.avg)
    return { sa: stat(a), sb: stat(b), chart, avgs }
  }, [rows, a, b, names, place])

  const lines = calc && (a === b ? [t('compare.ex.same')] : (() => {
    const hi = calc.sa.avg >= calc.sb.avg ? [a, calc.sa, b, calc.sb] : [b, calc.sb, a, calc.sa]
    const diff = hi[1].avg - hi[3].avg
    const steady = calc.sa.cv <= calc.sb.cv ? [a, calc.sa, b, calc.sb] : [b, calc.sb, a, calc.sa]
    return [
      t('compare.ex.higher', { hi: place(hi[0]), lo: place(hi[2]), diff: inr(diff), pct: ((diff / hi[3].avg) * 100).toFixed(1) }),
      t('compare.ex.steady', { m: place(steady[0]), cv1: steady[1].cv.toFixed(1), cv2: steady[3].cv.toFixed(1) }),
      t('compare.ex.tip'),
    ]
  })())

  const th = 'px-3 py-2 text-right font-semibold text-slate-500'
  const row = (label, k, fmt) => (
    <tr key={k} className="border-b border-slate-100 text-right"><td className="px-3 py-2 text-left text-slate-600">{label}</td>
      <td className="px-3 py-2 font-medium">{fmt(calc.sa[k])}</td>{a !== b && <td className="px-3 py-2 font-medium">{fmt(calc.sb[k])}</td>}</tr>
  )

  return (
    <div>
      <PageHeader icon="⚖️" title={t('compare.title')} subtitle={t('compare.sub')} />
      <div className="card grid sm:grid-cols-3 gap-4 mb-5">
        <Field label={t('f.crop')}><CropSelect crops={crops} value={cropSel} onChange={setCropSel} /></Field>
        <Field label={t('compare.a')}><PlaceSelect places={names} value={a} onChange={setA} /></Field>
        <Field label={t('compare.b')}><PlaceSelect places={names} value={b} onChange={setB} /></Field>
      </div>
      {err && <ErrorBox>{t('err.api')}</ErrorBox>}
      {!rows && !err && <Loading text={t('common.loading')} />}
      {calc && (
        <div className="space-y-5">
          <ExplainCard lines={lines} />
          <div className="card"><h3 className="font-semibold mb-2">{t('compare.chart1', { crop: crop(cropSel) })}</h3><CompareChart rows={calc.chart} a={a} b={b} /></div>
          <div className="grid xl:grid-cols-2 gap-5">
            <div className="card">
              <h3 className="font-semibold mb-3">{t('compare.table')}</h3>
              <table className="w-full text-sm">
                <thead><tr className="border-b border-slate-200"><th className={th + ' !text-left'}></th><th className={th}>{place(a)}</th>{a !== b && <th className={th}>{place(b)}</th>}</tr></thead>
                <tbody>
                  {row(t('compare.avg'), 'avg', inr)}{row(t('compare.low'), 'min', inr)}
                  {row(t('compare.high'), 'max', inr)}{row(t('compare.latest'), 'last', inr)}
                  {row(t('compare.vol'), 'cv', (v) => v.toFixed(1) + '%')}
                </tbody>
              </table>
            </div>
            <div className="card"><h3 className="font-semibold">{t('compare.chart2')}</h3><p className="text-xs text-slate-500 mb-1">{t('compare.chart2.sub')}</p><AvgBars data={calc.avgs} /></div>
          </div>
        </div>
      )}
    </div>
  )
}
