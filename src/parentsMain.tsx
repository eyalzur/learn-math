import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { makeApi } from './cloud/makeApi.ts'
import { ParentsApp } from './cloud/ParentsApp.tsx'

// The parents' app — a separate page from the kids' one, installed on its own.
createRoot(document.getElementById('root')!).render(
  <StrictMode><ParentsApp api={makeApi()} /></StrictMode>,
)
