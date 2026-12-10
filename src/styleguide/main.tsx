// Dev-only token and asset gallery. Served by `npm run dev` at /styleguide.html; not a build input, so it never ships.
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '../index.css'
import Styleguide from './Styleguide.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Styleguide />
  </StrictMode>,
)
