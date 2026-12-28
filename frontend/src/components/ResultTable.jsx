const inr = (n) => '₹' + Math.round(n).toLocaleString('en-IN')
export default function ResultTable({ results }) {
  const th = 'px-3 py-2 text-right font-medium text-slate-500'
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead><tr className="border-b border-slate-200">
          <th className={th + ' !text-left'}>Mandi</th><th className={th}>Price/qtl</th><th className={th}>Distance</th>
          <th className={th}>Revenue</th><th className={th}>Transport</th><th className={th}>Fee</th>
          <th className={th}>Labour</th><th className={th}>Net profit</th>
        </tr></thead>
        <tbody>
          {results.map((r, i) => (
            <tr key={r.mandi} className={'border-b border-slate-100 text-right ' + (i === 0 ? 'bg-green-50 font-semibold' : '')}>
              <td className="px-3 py-2 text-left">{r.mandi}</td><td className="px-3 py-2">{inr(r.price)}</td>
              <td className="px-3 py-2">{r.distance_km} km</td><td className="px-3 py-2">{inr(r.revenue)}</td>
              <td className="px-3 py-2">{inr(r.transport)}</td><td className="px-3 py-2">{inr(r.fee)}</td>
              <td className="px-3 py-2">{inr(r.labour)}</td><td className="px-3 py-2">{inr(r.net_profit)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
