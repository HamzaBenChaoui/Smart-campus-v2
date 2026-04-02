import { Routes, Route } from 'react-router-dom'
import { ThemeProvider } from './context/ThemeContext'
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import Batiments from './pages/Batiments'
import Salles from './pages/Salles'
import Schedule from './pages/Schedule'
import Annonces from './pages/Annonces'
import Etudiants from './pages/Etudiants'
import Notifications from './pages/Notifications'
import Compte from './pages/Compte'

export default function App() {
  return (
    <ThemeProvider>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/*" element={
          <ProtectedRoute>
            <Layout>
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/batiments" element={<Batiments />} />
                <Route path="/salles" element={<Salles />} />
                <Route path="/emplois" element={<Schedule />} />
                <Route path="/annonces" element={<Annonces />} />
                <Route path="/etudiants" element={<Etudiants />} />
                <Route path="/notifications" element={<Notifications />} />
                <Route path="/compte" element={<Compte />} />
              </Routes>
            </Layout>
          </ProtectedRoute>
        } />
      </Routes>
    </ThemeProvider>
  )
}
