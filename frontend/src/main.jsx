import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import './index.css'
import App from './App.jsx'
import LangProvider from './i18n/LangProvider.jsx'
import MetaProvider from './context/MetaProvider.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <HashRouter>
      <LangProvider>
        <MetaProvider>
          <App />
        </MetaProvider>
      </LangProvider>
    </HashRouter>
  </StrictMode>,
)
