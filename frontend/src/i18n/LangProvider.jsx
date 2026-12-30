import { useCallback, useEffect, useMemo, useState } from 'react'
import { I18nContext } from './context'
import en from './en'
import mr from './mr'
import hi from './hi'
import { cropNames, placeNames } from './names'

const dict = { en, mr, hi }
const locales = { en: 'en-IN', mr: 'mr-IN', hi: 'hi-IN' }

export default function LangProvider({ children }) {
  const [lang, setLang] = useState(() => {
    try { return localStorage.getItem('lang') || 'en' } catch { return 'en' }
  })
  useEffect(() => {
    try { localStorage.setItem('lang', lang) } catch { /* storage may be blocked */ }
    document.documentElement.lang = lang
  }, [lang])

  const t = useCallback((key, vars = {}) => {
    const s = dict[lang][key] ?? en[key] ?? key
    return s.replace(/\{(\w+)\}/g, (_, k) => (vars[k] !== undefined ? vars[k] : `{${k}}`))
  }, [lang])
  const crop = useCallback((n) => cropNames[lang]?.[n] ?? n, [lang])
  const place = useCallback((n) => placeNames[lang]?.[n] ?? n, [lang])
  const month = useCallback((m, style = 'long') =>
    new Intl.DateTimeFormat(locales[lang], { month: style, timeZone: 'UTC' }).format(new Date(Date.UTC(2000, m, 15))), [lang])

  const value = useMemo(() => ({ lang, setLang, t, crop, place, month }), [lang, t, crop, place, month])
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}
