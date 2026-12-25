import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { initAnalytics } from './lib/analytics'
import { whenReady } from './lib/page'
import { memory } from './lib/storage'

initAnalytics()

whenReady((left) => {
  if (left.mem) memory.restore(left.mem)
  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <App resume={left} />
    </StrictMode>,
  )
})
