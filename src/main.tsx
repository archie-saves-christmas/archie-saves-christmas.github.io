import '@fontsource-variable/nunito'
import '@fontsource/pangolin'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './app/App'
import { clearSave } from './lib/storage'
import { saveKey } from './app/game'
import './styles/app.css'

// For testing only: ?reset forgets all progress and settings.
const url = new URL(window.location.href)
if (url.searchParams.has('reset')) {
  clearSave(saveKey)
  url.searchParams.delete('reset')
  window.history.replaceState(null, '', url)
}

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
