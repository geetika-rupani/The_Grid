import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import Login from './pages/Login'
import Signup from './pages/Signup'
import Challenges from './pages/Challenges'
import Scoreboard from './pages/Scoreboard'
import GMPanel from './pages/GMPanel'
import Teams from './pages/Teams'
import CaptainDashboard from './pages/CaptainDashboard'
import AdminDashboard from './pages/AdminDashboard'
import Navbar from './components/Navbar'

function ProtectedRoute({ children, requiredRoles }) {
  const { user, bootstrapping } = useAuth()

  if (bootstrapping) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border" style={{ color: 'var(--accent)' }} role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    )
  }

  if (!user) return <Navigate to="/login" replace />
  if (requiredRoles && !requiredRoles.includes(user.role)) {
    return <Navigate to="/challenges" replace />
  }
  return children
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/challenges" element={
            <ProtectedRoute>
              <Challenges />
            </ProtectedRoute>
          } />
          <Route path="/scoreboard" element={
            <ProtectedRoute>
              <Scoreboard />
            </ProtectedRoute>
          } />
          <Route path="/teams" element={
            <ProtectedRoute>
              <Teams />
            </ProtectedRoute>
          } />
          <Route path="/captain" element={
            <ProtectedRoute requiredRoles={["captain"]}>
              <CaptainDashboard />
            </ProtectedRoute>
          } />
          <Route path="/admin" element={
            <ProtectedRoute requiredRoles={["admin"]}>
              <AdminDashboard />
            </ProtectedRoute>
          } />
          <Route path="/gm" element={
            <ProtectedRoute requiredRoles={["gm"]}>
              <GMPanel />
            </ProtectedRoute>
          } />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}