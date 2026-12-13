import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
// The practice screen and the other shared components are styled here (it used to come in with the
// old app's App.tsx, removed in docs/features/remove-old-app).
import './App.css'
import { cloudMode } from './cloud/config.ts'
import { DemoApp } from './cloud/DemoApp.tsx'
import { KidsApp } from './cloud/KidsApp.tsx'
import { makeApi } from './cloud/makeApi.ts'
// Last, so the kids' fonts win over every screen's own CSS (docs/features/kids-ui-pass-2).
import './cloud/kid-fonts.css'

// The kids' app against its server, or (`mock`) the preview that shows both apps on one in-page
// backend. The parents' app is its own page — see parents/index.html.
const root = cloudMode === 'mock' ? <DemoApp /> : <KidsApp api={makeApi()} />

createRoot(document.getElementById('root')!).render(<StrictMode>{root}</StrictMode>)
