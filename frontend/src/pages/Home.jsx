import { Link } from 'react-router-dom'
import { useI18n } from '../i18n/context'
import { useMeta } from '../context/metaContext'
import Reveal from '../components/Reveal'
import AnimatedNumber from '../components/AnimatedNumber'

export default function Home() {
  const { t } = useI18n()
  const { meta } = useMeta()
  const stats = [
    [meta.crops.length, t('home.stat.crops'), '🌱'],
    [meta.mandis.length, t('home.stat.markets'), '🏪'],
    [6, t('home.stat.forecast'), '📈'],
    [3, t('home.stat.langs'), '🗣️'],
  ]
  const tools = [
    ['/finder', '💰', 'nav.finder', 'home.tool.finder'], ['/trends', '📈', 'nav.trends', 'home.tool.trends'],
    ['/compare', '⚖️', 'nav.compare', 'home.tool.compare'], ['/planner', '🧮', 'nav.planner', 'home.tool.planner'],
    ['/transport', '🚚', 'nav.transport', 'home.tool.transport'], ['/learn', '📚', 'nav.learn', 'home.tool.learn'],
  ]
  const steps = [['1', '📝', 'home.step1'], ['2', '⚙️', 'home.step2'], ['3', '✅', 'home.step3']]
  return (
    <div>
      <section className="hero-bg text-white rounded-3xl px-6 py-12 md:px-14 md:py-20 relative overflow-hidden">
        <span className="absolute left-[6%] top-[12%] text-5xl float-slow select-none opacity-70">🧅</span>
        <span className="absolute right-[8%] top-[18%] text-6xl float-mid select-none opacity-70">🍅</span>
        <span className="absolute right-[22%] bottom-[8%] text-5xl float-slow select-none opacity-60">🌾</span>
        <span className="absolute left-[40%] bottom-[6%] text-5xl float-mid select-none opacity-60">🚚</span>
        <div className="relative max-w-2xl">
          <span className="chip !bg-white/20 !text-white">{t('home.badge')}</span>
          <h1 className="mt-4 text-3xl md:text-5xl font-extrabold leading-tight">{t('home.title')}</h1>
          <p className="mt-4 text-base md:text-lg opacity-90">{t('home.sub')}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/finder" className="btn bg-white !text-green-800 pulse-ring">{t('home.cta1')} →</Link>
            <Link to="/planner" className="btn border-2 border-white/70 text-white hover:bg-white/10">{t('home.cta2')}</Link>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-2 md:grid-cols-4 gap-4 -mt-8 px-3 relative z-10">
        {stats.map(([n, label, icon], i) => (
          <div key={label} className="card text-center pop-in shadow-lg" style={{ animationDelay: `${i * 100}ms` }}>
            <div className="text-2xl">{icon}</div>
            <div className="text-3xl font-extrabold text-green-700"><AnimatedNumber value={n} /></div>
            <div className="text-xs text-slate-500">{label}</div>
          </div>
        ))}
      </section>

      <Reveal className="mt-14">
        <h2 className="text-2xl font-bold text-center">{t('home.how')}</h2>
        <div className="mt-6 grid md:grid-cols-3 gap-4">
          {steps.map(([n, icon, key]) => (
            <div key={n} className="card card-hover text-center">
              <div className="mx-auto w-12 h-12 rounded-full bg-green-100 text-green-800 font-bold grid place-items-center text-lg">{n}</div>
              <div className="text-3xl mt-3">{icon}</div>
              <p className="mt-2 text-sm text-slate-600">{t(key)}</p>
            </div>
          ))}
        </div>
      </Reveal>

      <Reveal className="mt-14">
        <h2 className="text-2xl font-bold text-center">{t('home.tools')}</h2>
        <div className="mt-6 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {tools.map(([to, icon, nav, desc], i) => (
            <Reveal key={to} delay={i * 70}>
              <Link to={to} className="card card-hover block h-full">
                <div className="text-3xl">{icon}</div>
                <div className="mt-2 font-bold text-green-800">{t(nav)}</div>
                <p className="mt-1 text-sm text-slate-600">{t(desc)}</p>
                <div className="mt-3 text-sm font-semibold text-green-700">{t('common.open')} →</div>
              </Link>
            </Reveal>
          ))}
        </div>
      </Reveal>
    </div>
  )
}
