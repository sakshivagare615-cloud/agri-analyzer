import { useState } from 'react'
import { NavLink, Link } from 'react-router-dom'
import { useI18n } from '../i18n/context'

const LINKS = [
  ['/', 'nav.home', true], ['/finder', 'nav.finder'], ['/trends', 'nav.trends'], ['/compare', 'nav.compare'],
  ['/planner', 'nav.planner'], ['/transport', 'nav.transport'], ['/learn', 'nav.learn'], ['/about', 'nav.about'],
]
const LANGS = [['en', 'EN'], ['mr', 'मराठी'], ['hi', 'हिन्दी']]

export default function Navbar() {
  const { t, lang, setLang } = useI18n()
  const [open, setOpen] = useState(false)
  const cls = ({ isActive }) =>
    'px-3 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ' +
    (isActive ? 'bg-green-100 text-green-800' : 'text-slate-600 hover:bg-green-50 hover:text-green-700')
  return (
    <header className="sticky top-0 z-50 bg-white/85 backdrop-blur border-b border-green-100">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center gap-3">
        <Link to="/" className="flex items-center gap-2 font-extrabold text-green-800 text-lg shrink-0" onClick={() => setOpen(false)}>
          <span className="text-2xl">🌾</span>{t('brand')}
        </Link>
        <nav className="hidden xl:flex items-center gap-1 ml-4">
          {LINKS.map(([to, key, end]) => <NavLink key={to} to={to} end={end} className={cls}>{t(key)}</NavLink>)}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <div className="flex bg-green-50 rounded-full p-1 border border-green-100" role="group" aria-label="Language">
            {LANGS.map(([code, label]) => (
              <button key={code} onClick={() => setLang(code)}
                className={'px-3 py-1 rounded-full text-xs font-semibold transition-all ' + (lang === code ? 'bg-green-700 text-white shadow' : 'text-green-800 hover:bg-green-100')}>
                {label}
              </button>
            ))}
          </div>
          <button className="xl:hidden p-2 rounded-lg hover:bg-green-50 text-2xl leading-none" aria-label="Menu" onClick={() => setOpen(!open)}>
            {open ? '✕' : '☰'}
          </button>
        </div>
      </div>
      {open && (
        <nav className="xl:hidden border-t border-green-100 bg-white px-4 py-3 grid grid-cols-2 gap-1 pop-in">
          {LINKS.map(([to, key, end]) => <NavLink key={to} to={to} end={end} className={cls} onClick={() => setOpen(false)}>{t(key)}</NavLink>)}
        </nav>
      )}
    </header>
  )
}
