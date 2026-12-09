import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

// Global styles, in order: variables → base → page layout → Reviewer view.
// Component styles are imported by each component itself.
import './styles/tokens.css'
import './styles/base.css'
import './styles/layout.css'
import './styles/reviewer.css'

import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
