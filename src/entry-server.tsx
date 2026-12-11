import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import App from './App.tsx'

// Build-time render of the whole page (2.11); scripts/prerender.ts puts the result into dist/index.html.
export const render = () =>
  renderToString(
    <StrictMode>
      <App />
    </StrictMode>,
  )
