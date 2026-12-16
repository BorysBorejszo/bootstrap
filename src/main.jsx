import React from 'react'
import { createRoot } from 'react-dom/client'
import 'bootstrap/dist/css/bootstrap.css'
import './styles.css'
import App from './App.jsx'
import CrashScreen from './components/CrashScreen.jsx'

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <CrashScreen><App /></CrashScreen>
  </React.StrictMode>,
)
