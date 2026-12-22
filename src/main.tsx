import { createRoot } from 'react-dom/client'
import '@fontsource-variable/plus-jakarta-sans'
import './theme.css'
import './app.css'
import { App } from './App'
import { APP } from './config'

document.title = APP.name
createRoot(document.getElementById('root')!).render(<App />)
