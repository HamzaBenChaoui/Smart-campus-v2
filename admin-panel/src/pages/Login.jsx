import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import client from '../api/client'
import Loader from '../components/Loader'

export default function Login() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await client.post('/auth/login/', { username, password })
      const { access, refresh, user } = res.data.data
      if (user.role !== 'admin' && !user.isStaff) {
        setError('Accès réservé aux administrateurs.')
        setLoading(false)
        return
      }
      localStorage.setItem('access_token', access)
      localStorage.setItem('refresh_token', refresh)
      localStorage.setItem('admin_user', JSON.stringify(user))
      navigate('/')
    } catch (err) {
      setError('Identifiants invalides. Réessayez.')
      setLoading(false)
    }
  }

  return (
    <>
      {loading && <Loader />}
      <div style={{
        minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'var(--bg)',
      }}>
        <div style={{
          background: 'var(--card-bg)', border: '1px solid var(--border)',
          borderRadius: 'var(--radius-card)', padding: '40px 36px', width: 380,
        }}>
          <div style={{ textAlign: 'center', marginBottom: 32 }}>
            <div style={{ fontSize: 36, marginBottom: 8 }}></div>
            <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--text)' }}>Smart Campus</h1>
            <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>Panneau d'administration</p>
          </div>
          <form onSubmit={handleLogin}>
            <div className="form-group">
              <label className="form-label">Nom d'utilisateur</label>
              <input
                className="form-input" type="text" placeholder="admin"
                value={username} onChange={e => setUsername(e.target.value)} required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Mot de passe</label>
              <input
                className="form-input" type="password" placeholder="••••••••"
                value={password} onChange={e => setPassword(e.target.value)} required
              />
            </div>
            {error && (
              <p style={{ color: 'var(--danger)', fontSize: 13, marginBottom: 12, textAlign: 'center' }}>{error}</p>
            )}
            <button className="btn btn-primary" type="submit" style={{ width: '100%', justifyContent: 'center', marginBottom: '16px' }} disabled={loading}>
              {loading ? 'Connexion…' : '🔐 Se connecter'}
            </button>
            <div style={{ textAlign: 'center' }}>
              <Link to="/register" style={{ fontSize: 13, color: 'var(--primary)', textDecoration: 'none' }}>
                Créer un compte administrateur
              </Link>
            </div>
          </form>
        </div>
      </div>
    </>
  )
}
