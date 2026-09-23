import 'webextension-polyfill'
import React from 'react'
import ReactDOM from 'react-dom/client'
import { OptionsApp } from './OptionsApp'
import '../shared/globals.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <OptionsApp />
  </React.StrictMode>
)
