import { useI18n } from '../i18n/context'
import { inr } from '../lib/format'

export default function ResultTable({ results }) {
  const { t, place } = useI18n()
  const th = 'px-3 py-2 text-right font-semibold text-slate-500 whitespace-nowrap'
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-slate-200">
            <th className={th + ' !text-left'}>{t('col.mandi')}</th>
            <th className={th}>{t('col.price')}</th><th className={th}>{t('col.distance')}</th>
            <th className={th}>{t('col.revenue')}</th><th className={th}>{t('col.transport')}</th>
            <th className={th}>{t('col.fee')}</th><th className={th}>{t('col.labour')}</th>
            <th className={th}>{t('col.net')}</th>
          </tr>
        </thead>
        <tbody>
          {results.map((r, i) => (
            <tr key={r.mandi} className={'border-b border-slate-100 text-right transition-colors hover:bg-green-50/60 ' + (i === 0 ? 'bg-green-50 font-semibold' : '')}>
              <td className="px-3 py-2 text-left whitespace-nowrap">{i === 0 ? '🏆 ' : ''}{place(r.mandi)}</td>
              <td className="px-3 py-2">{inr(r.price)}</td><td className="px-3 py-2">{r.distance_km} km</td>
              <td className="px-3 py-2">{inr(r.revenue)}</td><td className="px-3 py-2">{inr(r.transport)}</td>
              <td className="px-3 py-2">{inr(r.fee)}</td><td className="px-3 py-2">{inr(r.labour)}</td>
              <td className={'px-3 py-2 ' + (r.net_profit < 0 ? 'text-red-600' : '')}>{inr(r.net_profit)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
