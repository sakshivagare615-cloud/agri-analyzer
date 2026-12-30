import { Link } from 'react-router-dom'
import { useI18n } from '../i18n/context'

export default function Footer() {
  const { t } = useI18n()
  return (
    <footer className="mt-16 bg-green-950 text-green-100">
      <div className="max-w-6xl mx-auto px-4 py-8 grid gap-6 md:grid-cols-3 text-sm">
        <div>
          <div className="font-extrabold text-lg">🌾 {t('brand')}</div>
          <p className="mt-2 opacity-75">{t('footer.tag')}</p>
        </div>
        <div className="flex flex-col gap-1">
          <Link className="hover:underline" to="/finder">{t('nav.finder')}</Link>
          <Link className="hover:underline" to="/planner">{t('nav.planner')}</Link>
          <Link className="hover:underline" to="/learn">{t('nav.learn')}</Link>
        </div>
        <div className="opacity-75">
          <p>{t('footer.data')}</p>
          <a className="underline" href="https://github.com/sakshivagare615-cloud/agri-analyzer" target="_blank" rel="noreferrer">GitHub</a>
        </div>
      </div>
      <div className="text-center text-xs py-3 bg-black/20">© 2026 Sakshi Vagare · {t('footer.disclaimer')}</div>
    </footer>
  )
}
