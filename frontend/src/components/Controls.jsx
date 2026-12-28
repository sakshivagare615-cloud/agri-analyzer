const Field = ({ label, children }) => (
  <div><label className="block text-xs text-slate-500 mb-1">{label}</label>{children}</div>
)
const cls = 'w-full border border-slate-200 rounded-lg px-3 py-2 text-sm bg-white'

export default function Controls({ meta, form, setForm, onRun, loading }) {
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 grid gap-3 grid-cols-2 md:grid-cols-4 lg:grid-cols-7 items-end">
      <Field label="Crop">
        <select className={cls} value={form.crop} onChange={set('crop')}>
          {meta.crops.map((c) => <option key={c.name}>{c.name}</option>)}
        </select>
      </Field>
      <Field label="Your location">
        <select className={cls} value={form.origin} onChange={set('origin')}>
          {meta.mandis.map((m) => <option key={m.name}>{m.name}</option>)}
        </select>
      </Field>
      <Field label="Quantity (quintal)"><input className={cls} type="number" value={form.quantity} onChange={set('quantity')} /></Field>
      <Field label="Transport ₹/qtl/km"><input className={cls} type="number" step="0.1" value={form.rate} onChange={set('rate')} /></Field>
      <Field label="Labour ₹/qtl"><input className={cls} type="number" value={form.labour} onChange={set('labour')} /></Field>
      <Field label="Production cost ₹/qtl"><input className={cls} type="number" value={form.prod_cost} onChange={set('prod_cost')} /></Field>
      <button onClick={onRun} disabled={loading}
        className="bg-green-700 hover:bg-green-800 text-white font-semibold rounded-lg py-2 disabled:opacity-60">
        {loading ? 'Analyzing…' : 'Analyze'}
      </button>
    </div>
  )
}
