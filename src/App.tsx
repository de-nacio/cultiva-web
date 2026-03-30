import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from './store/auth'
import { AppLayout } from './components/layout/AppLayout'
import { Landing } from './pages/Landing'
import { Login } from './pages/Login'
import { Dashboard } from './pages/Dashboard'
import { Fields } from './pages/Fields'
import { Activities } from './pages/Activities'
import { Inputs } from './pages/Inputs'
import { Harvests } from './pages/Harvests'
import { Financial } from './pages/Financial'
import { AiAssistant } from './pages/AiAssistant'
import { Alerts } from './pages/Alerts'
import { Farm } from './pages/Farm'

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const user = useAuthStore(s => s.user)
  if (!user) return <Navigate to="/login" replace />
  return <>{children}</>
}

export default function App() {
  const loadFromStorage = useAuthStore(s => s.loadFromStorage)

  useEffect(() => {
    loadFromStorage()
  }, [loadFromStorage])

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route
          path="/app"
          element={
            <PrivateRoute>
              <AppLayout />
            </PrivateRoute>
          }
        >
          <Route index element={<Navigate to="/app/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="farm" element={<Farm />} />
          <Route path="fields" element={<Fields />} />
          <Route path="activities" element={<Activities />} />
          <Route path="inputs" element={<Inputs />} />
          <Route path="harvests" element={<Harvests />} />
          <Route path="financial" element={<Financial />} />
          <Route path="ai" element={<AiAssistant />} />
          <Route path="alerts" element={<Alerts />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
