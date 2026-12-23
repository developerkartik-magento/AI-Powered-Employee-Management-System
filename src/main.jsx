import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { clearOldBrowserData } from './services/clearOldBrowserData'
import './styles/index.css'

clearOldBrowserData()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
