import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import { LazyMotion, MotionConfig, domAnimation } from 'framer-motion'
import '@fontsource-variable/space-grotesk'
import '@fontsource-variable/ibm-plex-sans'
import '@fontsource/ibm-plex-mono/400.css'
import './index.css'
import App from './App'
import { CartProvider } from './lib/cart'
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <LazyMotion features={domAnimation} strict>
        <MotionConfig reducedMotion="user"><CartProvider><App /></CartProvider></MotionConfig>
      </LazyMotion>
    </BrowserRouter>
  </StrictMode>,
)
