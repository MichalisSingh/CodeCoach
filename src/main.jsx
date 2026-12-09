import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { restoreReturnHash } from './lib/authRedirect'

// Back from GitHub sign-in: put the user on the page they left before the router reads it.
restoreReturnHash()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
