import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { initAnalytics } from './lib/analytics'
import { listenForOffer, unpackCopy } from './lib/home'
import { whenReady } from './lib/page'
import { answerHome, memory } from './lib/storage'

initAnalytics()
listenForOffer(() => answerHome())
unpackCopy()

whenReady((left) => {
  if (left.mem) memory.restore(left.mem)
  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <App resume={left} />
    </StrictMode>,
  )
})
