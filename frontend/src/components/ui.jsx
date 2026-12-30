import { useI18n } from '../i18n/context'

export const Field = ({ label, hint, children }) => (
  <div>
    <label className="label">{label}</label>
    {children}
    {hint && <p className="text-[11px] text-slate-400 mt-1">{hint}</p>}
  </div>
)

export function CropSelect({ crops, value, onChange }) {
  const { crop } = useI18n()
  return (
    <select className="input" value={value} onChange={(e) => onChange(e.target.value)}>
      {crops.map((c) => <option key={c} value={c}>{crop(c)}</option>)}
    </select>
  )
}

export function PlaceSelect({ places, value, onChange }) {
  const { place } = useI18n()
  return (
    <select className="input" value={value} onChange={(e) => onChange(e.target.value)}>
      {places.map((p) => <option key={p} value={p}>{place(p)}</option>)}
    </select>
  )
}

export function NumInput({ value, onChange, step = 1, min = 0 }) {
  return <input className="input" type="number" min={min} step={step} value={value} onChange={(e) => onChange(e.target.value)} />
}

export function PageHeader({ icon, title, subtitle }) {
  return (
    <div className="hero-bg text-white rounded-3xl px-6 py-8 md:px-10 md:py-10 mb-6 relative overflow-hidden">
      <div className="absolute -right-4 -top-6 text-8xl opacity-20 float-slow select-none">{icon}</div>
      <h1 className="text-2xl md:text-3xl font-bold relative">{icon} {title}</h1>
      <p className="mt-2 text-sm md:text-base opacity-90 max-w-2xl relative">{subtitle}</p>
    </div>
  )
}

export function Kpi({ label, children, accent = false }) {
  return (
    <div className={`card card-hover pop-in ${accent ? 'bg-gradient-to-br from-green-50 to-white' : ''}`}>
      <div className="text-xs text-slate-500 font-medium">{label}</div>
      <div className="text-2xl font-bold text-green-700 mt-1 break-words">{children}</div>
    </div>
  )
}

// "In simple words" box that explains the result in plain language.
export function ExplainCard({ lines, title }) {
  const { t } = useI18n()
  return (
    <div className="rounded-2xl p-5 border border-amber-200 bg-gradient-to-br from-amber-50 to-white pop-in">
      <div className="flex items-center gap-2 font-bold text-amber-800 mb-2"><span className="text-xl">💡</span>{title || t('common.simple')}</div>
      <ul className="space-y-2 text-sm text-slate-700 leading-relaxed">
        {lines.map((l, i) => <li key={i} className="flex gap-2"><span className="text-amber-500">▸</span><span>{l}</span></li>)}
      </ul>
    </div>
  )
}

export function Loading({ text }) {
  return <div className="flex items-center gap-3 text-sm text-slate-500 py-6"><div className="spinner" />{text}</div>
}

export const ErrorBox = ({ children }) => (
  <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-3 text-sm">{children}</div>
)
