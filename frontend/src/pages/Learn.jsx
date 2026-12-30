import { useI18n } from '../i18n/context'
import Reveal from '../components/Reveal'
import { PageHeader } from '../components/ui'

const TERMS = ['mandi', 'modal', 'quintal', 'fee', 'net', 'be', 'r2', 'season']
const FAQ = ['1', '2', '3', '4', '5']

export default function Learn() {
  const { t } = useI18n()
  return (
    <div>
      <PageHeader icon="📚" title={t('learn.title')} subtitle={t('learn.sub')} />
      <Reveal>
        <h2 className="text-xl font-bold mb-3">{t('learn.glossary')}</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          {TERMS.map((k, i) => (
            <Reveal key={k} delay={i * 50}>
              <div className="card card-hover h-full">
                <div className="font-bold text-green-800">{t(`gl.${k}`)}</div>
                <p className="text-sm text-slate-600 mt-1">{t(`gl.${k}.d`)}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </Reveal>
      <Reveal className="mt-10">
        <h2 className="text-xl font-bold mb-3">{t('learn.formulas')}</h2>
        <div className="card space-y-3 text-sm">
          <div><div className="font-semibold">{t('learn.f1')}</div><code className="block mt-1 bg-green-50 rounded-lg p-3 text-green-900 whitespace-pre-wrap">{t('learn.f1.c')}</code></div>
          <div><div className="font-semibold">{t('learn.f2')}</div><code className="block mt-1 bg-green-50 rounded-lg p-3 text-green-900 whitespace-pre-wrap">{t('learn.f2.c')}</code></div>
          <div><div className="font-semibold">{t('learn.f3')}</div><code className="block mt-1 bg-green-50 rounded-lg p-3 text-green-900 whitespace-pre-wrap">{t('learn.f3.c')}</code></div>
        </div>
      </Reveal>
      <Reveal className="mt-10">
        <h2 className="text-xl font-bold mb-3">{t('learn.read')}</h2>
        <ol className="grid md:grid-cols-3 gap-4">
          {['1', '2', '3'].map((n) => (
            <li key={n} className="card card-hover"><div className="w-9 h-9 rounded-full bg-green-100 text-green-800 font-bold grid place-items-center">{n}</div><p className="text-sm text-slate-600 mt-2">{t(`learn.read${n}`)}</p></li>
          ))}
        </ol>
      </Reveal>
      <Reveal className="mt-10">
        <h2 className="text-xl font-bold mb-3">{t('learn.faq')}</h2>
        <div className="space-y-3">
          {FAQ.map((n) => (
            <details key={n} className="card !py-3 group">
              <summary className="flex justify-between items-center gap-3">{t(`faq.q${n}`)}<span className="chev text-green-700">⌄</span></summary>
              <p className="faq-body text-sm text-slate-600 mt-3">{t(`faq.a${n}`)}</p>
            </details>
          ))}
        </div>
      </Reveal>
    </div>
  )
}
