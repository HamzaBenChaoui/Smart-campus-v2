import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import client from '../api/client'
import { showToast, showConfirm } from '../components/dialog'

export default function Compte() {
  const [user, setUser] = useState(null)
  const [form, setForm] = useState({ email: '', first_name: '', last_name: '' })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [editing, setEditing] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    client.get('/auth/me/')
      .then(res => {
        const u = res.data.data
        setUser(u)
        setForm({ email: u.email || '', first_name: u.first_name || '', last_name: u.last_name || '' })
      })
      .catch(() => showToast({ message: 'Erreur lors du chargement du profil', type: 'error' }))
      .finally(() => setLoading(false))
  }, [])

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const res = await client.patch('/auth/me/', form)
      const updated = res.data.data
      setUser(updated)
      localStorage.setItem('admin_user', JSON.stringify(updated))
      showToast({ message: 'Profil mis à jour avec succès', type: 'success' })
      setEditing(false)
      window.location.reload()
    } catch {
      showToast({ message: 'Erreur lors de la mise à jour', type: 'error' })
    } finally {
      setSaving(false)
    }
  }

  const handleLogout = () => {
    showConfirm({
      title: 'Déconnexion',
      message: 'Voulez-vous vraiment vous déconnecter ?',
      confirmLabel: 'Se déconnecter',
      danger: true,
      onConfirm: () => {
        localStorage.removeItem('access_token')
        localStorage.removeItem('refresh_token')
        localStorage.removeItem('admin_user')
        navigate('/login')
      }
    })
  }

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
      <div style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
        <div style={{ fontSize: 32, marginBottom: 12 }}>⟳</div>
        Chargement du profil…
      </div>
    </div>
  )

  const fullName = [user?.first_name, user?.last_name].filter(Boolean).join(' ') || user?.username || 'Admin'
  const initials = fullName.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)

  return (
    <div style={{ maxWidth: 800, margin: '0 auto', padding: '8px 0 40px' }}>

      {/* ── Hero banner ── */}
      <div style={{
        background: 'linear-gradient(135deg, rgba(59,130,246,0.15) 0%, rgba(139,92,246,0.1) 100%)',
        border: '1px solid var(--border)',
        borderRadius: 16,
        padding: '36px 32px',
        marginBottom: 24,
        display: 'flex',
        alignItems: 'center',
        gap: 28,
        position: 'relative',
        overflow: 'hidden',
      }}>
        {/* Decorative glow */}
        <div style={{
          position: 'absolute', top: -40, right: -40,
          width: 200, height: 200,
          background: 'radial-gradient(circle, rgba(59,130,246,0.12) 0%, transparent 70%)',
          borderRadius: '50%', pointerEvents: 'none',
        }} />

        {/* Avatar */}
        <div style={{
          width: 80, height: 80, borderRadius: '50%', flexShrink: 0,
          background: 'linear-gradient(135deg, var(--primary), #8B5CF6)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 28, fontWeight: 800, color: '#fff',
          boxShadow: '0 0 0 4px rgba(59,130,246,0.2)',
        }}>
          {initials}
        </div>

        {/* Info */}
        <div style={{ flex: 1 }}>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--text)', margin: 0 }}>{fullName}</h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 8, flexWrap: 'wrap' }}>
            <span style={{
              background: 'rgba(59,130,246,0.15)', border: '1px solid rgba(59,130,246,0.3)',
              borderRadius: 20, padding: '3px 12px', fontSize: 12, fontWeight: 600, color: 'var(--primary)'
            }}>Administrateur</span>
            <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>@{user?.username}</span>
          </div>
          {user?.email &&
            <p style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 6 }}>{user.email}</p>
          }
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'flex-end', flexShrink: 0 }}>
          <button
            onClick={() => setEditing(!editing)}
            className="btn btn-primary"
            style={{ minWidth: 130, justifyContent: 'center' }}
          >
            {editing ? 'Annuler' : 'Modifier'}
          </button>
          <button
            onClick={handleLogout}
            className="btn"
            style={{ minWidth: 130, justifyContent: 'center', background: 'rgba(239,68,68,0.1)', borderColor: 'rgba(239,68,68,0.3)', color: 'var(--danger)' }}
          >
            Déconnexion
          </button>
        </div>
      </div>

      {/* ── Edit form (visible only when editing) ── */}
      {editing && (
        <div style={{
          background: 'var(--card-bg)', border: '1px solid var(--primary)',
          borderRadius: 14, padding: '24px 28px', marginBottom: 24,
          boxShadow: '0 0 0 1px rgba(59,130,246,0.1)',
        }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 20, color: 'var(--text)' }}>
            Modifier les informations
          </h3>
          <form onSubmit={handleSave}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px 20px', marginBottom: 16 }}>
              <div className="form-group">
                <label className="form-label">Prénom</label>
                <input className="form-input" value={form.first_name} onChange={e => setForm({ ...form, first_name: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Nom</label>
                <input className="form-input" value={form.last_name} onChange={e => setForm({ ...form, last_name: e.target.value })} />
              </div>
              <div className="form-group" style={{ gridColumn: '1/-1' }}>
                <label className="form-label">Adresse email</label>
                <input className="form-input" type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
              </div>
            </div>
            <div style={{ display: 'flex', gap: 12 }}>
              <button type="submit" className="btn btn-primary" disabled={saving} style={{ minWidth: 180, justifyContent: 'center' }}>
                {saving ? 'Enregistrement…' : 'Sauvegarder'}
              </button>
              <button type="button" className="btn" onClick={() => setEditing(false)}>Annuler</button>
            </div>
          </form>
        </div>
      )}

      {/* ── Read-only info cards ── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        {[
          { icon: '', label: "Nom d'utilisateur", value: `@${user?.username}`, locked: true },
          { icon: '', label: 'Email', value: user?.email || '—', locked: false },
          { icon: '', label: 'Prénom', value: user?.first_name || '—', locked: false },
          { icon: '', label: 'Nom de famille', value: user?.last_name || '—', locked: false },
          { icon: '', label: 'Rôle', value: 'Administrateur', locked: true },
          { icon: '', label: 'Statut', value: user?.is_active ? 'Actif' : 'Inactif', locked: true, color: user?.is_active ? 'var(--success)' : 'var(--danger)' },
        ].map(({ icon, label, value, locked, color }) => (
          <div key={label} style={{
            background: 'var(--card-bg)',
            border: '1px solid var(--border)',
            borderRadius: 12,
            padding: '18px 20px',
            display: 'flex',
            flexDirection: 'column',
            gap: 6,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 16 }}>{icon}</span>
              <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{label}</span>
              {locked && <span style={{ marginLeft: 'auto', fontSize: 10, color: 'var(--text-muted)', background: 'var(--border)', borderRadius: 10, padding: '1px 7px' }}>Lecture seule</span>}
            </div>
            <p style={{ fontSize: 15, fontWeight: 600, color: color || 'var(--text)', margin: 0, paddingLeft: 24 }}>{value}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
