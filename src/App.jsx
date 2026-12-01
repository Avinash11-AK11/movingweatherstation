import { Routes, Route } from 'react-router-dom'
import { StationProvider } from './hooks/StationContext'
import AppShell from './components/layout/AppShell'
import Live from './pages/Live'
import Landing from './pages/Landing'
import Replay from './pages/Replay'
import Analytics from './pages/Analytics'
function Stub({ title }) {
  return (
    <div className="py-24 text-center">
      <h1 className="font-display text-4xl font-semibold text-gradient">{title}</h1>
      <p className="mt-3 text-slate-400">Coming in the next steps.</p>
    </div>
  )
}

export default function App() {
  return (
    <StationProvider>
      <Routes>
        <Route element={<AppShell />}>
<Route path="/" element={<Landing />} />
          <Route path="/live" element={<Live />} />
          <Route path="/replay" element={<Replay />} />
<Route path="/analytics" element={<Analytics />} />
        </Route>
      </Routes>
    </StationProvider>
  )
} 