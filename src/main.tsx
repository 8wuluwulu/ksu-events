import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { KsuProvider } from './context/KsuContext'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <KsuProvider>
      <App />
    </KsuProvider>
  </StrictMode>,
)
