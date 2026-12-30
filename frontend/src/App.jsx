import { useEffect, useState } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { useI18n } from './i18n/context'
import { useMeta } from './context/metaContext'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Home from './pages/Home'
import ProfitFinder from './pages/ProfitFinder'
import Trends from './pages/Trends'
import Compare from './pages/Compare'
import FarmPlanner from './pages/FarmPlanner'
import Transport from './pages/Transport'
import Learn from './pages/Learn'
import About from './pages/About'

function ScrollTop() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo({ top: 0 }) }, [pathname])
  return null
}

function Splash({ error, onRetry }) {
  const { t } = useI18n()
  return (
    <div className="min-h-[70vh] grid place-items-center text-center px-4">
      <div className="pop-in">
        <div className="text-6xl float-slow">🌾</div>
        {error ? (
          <>
            <p className="mt-4 font-semibold text-red-700">{t('splash.error')}</p>
            <p className="text-sm text-slate-500 mt-1">{t('splash.error.hint')}</p>
            <button className="btn btn-primary mt-4" onClick={onRetry}>{t('splash.retry')}</button>
          </>
        ) : (
          <>
            <div className="spinner mx-auto mt-5" />
            <p className="mt-3 text-sm text-slate-600">{t('splash.loading')}</p>
            <p className="text-xs text-slate-400 mt-1">{t('splash.wake')}</p>
          </>
        )}
      </div>
    </div>
  )
}

export default function App() {
  const { t } = useI18n()
  const { meta, error, reload } = useMeta()
  const location = useLocation()
  const [banner, setBanner] = useState(true)
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      {banner && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 text-xs md:text-sm px-4 py-2 flex items-center justify-center gap-3 text-center">
          <span>ℹ️ {t('banner.demo')}</span>
          <button className="font-bold" aria-label="Close" onClick={() => setBanner(false)}>✕</button>
        </div>
      )}
      <ScrollTop />
      <main className="max-w-6xl w-full mx-auto px-4 py-6 flex-1">
        {!meta ? <Splash error={error} onRetry={reload} /> : (
          <div key={location.pathname} className="page-enter">
            <Routes location={location}>
              <Route path="/" element={<Home />} />
              <Route path="/finder" element={<ProfitFinder />} />
              <Route path="/trends" element={<Trends />} />
              <Route path="/compare" element={<Compare />} />
              <Route path="/planner" element={<FarmPlanner />} />
              <Route path="/transport" element={<Transport />} />
              <Route path="/learn" element={<Learn />} />
              <Route path="/about" element={<About />} />
              <Route path="*" element={<Home />} />
            </Routes>
          </div>
        )}
      </main>
      <Footer />
    </div>
  )
}
