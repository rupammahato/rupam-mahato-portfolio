import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

const root = document.getElementById('root')!
const app = (
  <StrictMode>
    <App />
  </StrictMode>
)

// Production HTML is prerendered (2.11), so React hydrates it; the dev server serves an empty root, so it renders.
if (root.hasChildNodes()) hydrateRoot(root, app)
else createRoot(root).render(app)
