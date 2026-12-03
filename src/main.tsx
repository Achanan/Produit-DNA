import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { MotionConfig } from 'framer-motion'
import './index.css'
import { PrefsProvider } from './state/prefs'
import App from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <PrefsProvider>
        <App />
      </PrefsProvider>
    </MotionConfig>
  </StrictMode>,
)
