import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import client from '../api/client'
import Loader from '../components/Loader'

export default function Register() {
  const [form, setForm] = useState({
    username: '', email: '', first_name: '', last_name: '', password: ''
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleRegister = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await client.post('/auth/register/', { ...form, role: 'admin' })
      const { access, refresh, user } = res.data.data
      
      localStorage.setItem('access_token', access)
      localStorage.setItem('refresh_token', refresh)
      localStorage.setItem('admin_user', JSON.stringify(user))
      navigate('/')
    } catch (err) {
      setError('Erreur lors de la création du compte. Vérifiez les informations.')
      setLoading(false)
    }
  }

  return (
    <>
      {loading && <Loader />}
      <div style={{
        minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'var(--bg)', padding: '20px'
      }}>
        <div style={{
          background: 'var(--card-bg)', border: '1px solid var(--border)',
          borderRadius: 'var(--radius-card)', padding: '40px 36px', width: 420,
        }}>
          <div style={{ textAlign: 'center', marginBottom: 32 }}>
            <div style={{ fontSize: 36, marginBottom: 8 }}></div>
            <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--text)' }}>Créer un compte</h1>
            <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>Nouvel administrateur</p>
          </div>
          <form onSubmit={handleRegister}>
            <div className="form-group">
              <label className="form-label">Nom d'utilisateur</label>
              <input
                className="form-input" type="text"
                value={form.username} onChange={e => setForm({ ...form, username: e.target.value })} required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input
                className="form-input" type="email"
                value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required
              />
            </div>
            <div style={{ display: 'flex', gap: '16px' }}>
              <div className="form-group" style={{ flex: 1 }}>
                <label className="form-label">Prénom</label>
                <input
                  className="form-input" type="text"
                  value={form.first_name} onChange={e => setForm({ ...form, first_name: e.target.value })} required
                />
              </div>
              <div className="form-group" style={{ flex: 1 }}>
                <label className="form-label">Nom</label>
                <input
                  className="form-input" type="text"
                  value={form.last_name} onChange={e => setForm({ ...form, last_name: e.target.value })} required
                />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Mot de passe</label>
              <input
                className="form-input" type="password" minLength="6"
                value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required
              />
            </div>
            {error && (
              <p style={{ color: 'var(--danger)', fontSize: 13, marginBottom: 12, textAlign: 'center' }}>{error}</p>
            )}
            <button className="btn btn-primary" type="submit" style={{ width: '100%', justifyContent: 'center', marginBottom: '16px' }} disabled={loading}>
              {loading ? 'Création…' : 'Créer mon compte'}
            </button>
            <div style={{ textAlign: 'center' }}>
              <Link to="/login" style={{ fontSize: 13, color: 'var(--text-muted)', textDecoration: 'none' }}>
                Déjà un compte ? <span style={{ color: 'var(--primary)' }}>Se connecter</span>
              </Link>
            </div>
          </form>
        </div>
      </div>
    </>
  )
}
