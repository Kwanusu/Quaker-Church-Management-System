import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { PLATFORM } from './config'

// Set here rather than in index.html so it follows VITE_PLATFORM_NAME without a placeholder.
const theme = document.querySelector('meta[name="theme-color"]')
if (theme) theme.content = getComputedStyle(document.documentElement).getPropertyValue('--brand').trim()
document.title = `${PLATFORM.name} (${PLATFORM.subtitle})`

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
