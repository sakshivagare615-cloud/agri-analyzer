import { Link } from 'react-router-dom'
import { useI18n } from '../i18n/context'
import Reveal from '../components/Reveal'
import { PageHeader } from '../components/ui'

const STACK = ['React', 'Vite', 'Tailwind CSS', 'Recharts', 'Flask', 'SQLite', 'scikit-learn', 'pandas']

export default function About() {
  const { t } = useI18n()
  return (
    <div>
      <PageHeader icon="ℹ️" title={t('about.title')} subtitle={t('about.sub')} />
      <div className="grid md:grid-cols-2 gap-5">
        <Reveal><div className="card h-full"><h2 className="font-bold text-green-800 mb-2">{t('about.what')}</h2><p className="text-sm text-slate-600 leading-relaxed">{t('about.what.p')}</p></div></Reveal>
        <Reveal delay={80}>
          <div className="card h-full"><h2 className="font-bold text-green-800 mb-3">{t('about.stack')}</h2>
            <div className="flex flex-wrap gap-2">{STACK.map((s) => <span key={s} className="chip">{s}</span>)}</div>
          </div>
        </Reveal>
        <Reveal><div className="card h-full"><h2 className="font-bold text-green-800 mb-2">{t('about.data')}</h2><p className="text-sm text-slate-600 leading-relaxed">{t('about.data.p')}</p></div></Reveal>
        <Reveal delay={80}>
          <div className="card h-full border-amber-200 bg-amber-50/50"><h2 className="font-bold text-amber-800 mb-2">⚠️ {t('about.limits')}</h2>
            <ul className="text-sm text-slate-700 space-y-2 list-disc pl-5">{['1', '2', '3', '4'].map((n) => <li key={n}>{t(`about.limit${n}`)}</li>)}</ul>
          </div>
        </Reveal>
      </div>
      <Reveal className="mt-5">
        <div className="card flex flex-wrap items-center justify-between gap-3">
          <div><div className="font-bold">{t('about.author')}</div><div className="text-sm text-slate-500">{t('about.author.p')}</div></div>
          <div className="flex gap-2">
            <a className="btn btn-ghost" href="https://github.com/sakshivagare615-cloud/agri-analyzer" target="_blank" rel="noreferrer">GitHub ↗</a>
            <Link className="btn btn-primary" to="/finder">{t('home.cta1')}</Link>
          </div>
        </div>
      </Reveal>
    </div>
  )
}
