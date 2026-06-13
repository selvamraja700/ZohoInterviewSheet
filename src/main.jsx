import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

// Disable right-click and inspect element shortcuts for security/privacy
document.addEventListener('contextmenu', (e) => e.preventDefault());
document.addEventListener('keydown', (e) => {
  if (
    e.key === 'F12' || 
    (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'i') || 
    (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'c') || 
    (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'j') || 
    (e.ctrlKey && e.key.toLowerCase() === 'u')
  ) {
    e.preventDefault();
  }
});

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
