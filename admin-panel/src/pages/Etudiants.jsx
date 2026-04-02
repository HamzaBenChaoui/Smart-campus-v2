import { useEffect, useState } from 'react'
import client from '../api/client'
import Loader from '../components/Loader'
import { showConfirm, showToast } from '../components/dialog'

const TABS = ['Tous', 'IL', 'SDBDIA', 'MGSI', 'SITCN']
const SEMESTRES = ['Tous', 'S1', 'S2', 'S7', 'S8', 'S9', 'S10']
const getInitials = (fn, ln) => `${(fn || '')[0] || ''}${(ln || '')[0] || ''}`.toUpperCase()
const COLORS = ['#3B82F6', '#10B981', '#8B5CF6', '#F59E0B', '#EF4444', '#06B6D4']

export default function Etudiants() {
  const [students, setStudents] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [active, setActive] = useState('Tous')
  const [semestre, setSemestre] = useState('Tous')
  const [expanded, setExpanded] = useState(null)

  const load = async () => {
    setLoading(true)
    try {
      let params = []
      if (active !== 'Tous') params.push(`filiere=${active}`)
      if (semestre !== 'Tous') params.push(`semestre=${semestre}`)
      const query = params.length ? `?${params.join('&')}` : ''
      const res = await client.get(`/students/${query}`)
      setStudents(res.data.data)
    } finally { setLoading(false) }
  }
  useEffect(() => { load() }, [active, semestre])

  const deactivate = (id, name) => {
    showConfirm({
      title: `Désactiver ${name} ?`,
      message: 'Le compte de cet étudiant sera désactivé. Il ne pourra plus se connecter.',
      confirmLabel: 'Désactiver', cancelLabel: 'Annuler', danger: true,
      onConfirm: async () => {
        setSaving(true)
        try {
          await client.patch(`/students/${id}/deactivate/`)
          await load()
          showToast({ message: `Compte de ${name} désactivé`, type: 'success' })
        } catch { showToast({ message: 'Erreur lors de la désactivation.', type: 'error' }) }
        finally { setSaving(false) }
      }
    })
  }

  if (loading) return <Loader message="Chargement des étudiants…" />

  return (
    <div>
      {saving && <Loader message="Mise à jour…" />}
      <div className="page-header">
        <div>
          <h2>Gestion des Étudiants</h2>
          <div className="subtitle">{students.length} étudiants affichés</div>
        </div>
      </div>
      <div className="tabs">
        {TABS.map(t => <button key={t} className={`tab ${active === t ? 'active' : ''}`} onClick={() => setActive(t)}>{t}</button>)}
      </div>
      <div style={{ marginBottom: 16, display: 'flex', gap: 12, alignItems: 'center' }}>
        <label style={{ fontSize: 13, color: 'var(--text-muted)' }}>Filtrer par semestre :</label>
        <select className="form-select" style={{ width: 120 }} value={semestre} onChange={e => setSemestre(e.target.value)}>
          {SEMESTRES.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <table className="data-table">
          <thead>
            <tr><th /><th>Nom</th><th>Email</th><th>Filière</th><th>Semestre</th><th>Statut</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {students.map((s, i) => {
              const color = COLORS[i % COLORS.length]
              const fullName = `${s.firstName || s.first_name} ${s.lastName || s.last_name}`
              return <>
                <tr key={s.id}>
                  <td><div className="avatar-circle" style={{ background: color }}>{getInitials(s.firstName || s.first_name, s.lastName || s.last_name)}</div></td>
                  <td style={{ fontWeight: 600 }}>{fullName}</td>
                  <td style={{ color: 'var(--text-muted)' }}>{s.email}</td>
                  <td><span className={`badge ${s.filiere === 'IL' ? 'badge-blue' : 'badge-purple'}`}>{s.filiere}</span></td>
                  <td>{s.semestre}</td>
                  <td><span className={`badge ${s.isActive !== false ? 'badge-green' : 'badge-red'}`}>{s.isActive !== false ? 'Actif' : 'Inactif'}</span></td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn btn-primary btn-sm" onClick={() => setExpanded(expanded === s.id ? null : s.id)}> Voir</button>
                      {s.isActive !== false && <button className="btn btn-danger btn-sm" onClick={() => deactivate(s.id, fullName)}>🚫</button>}
                    </div>
                  </td>
                </tr>
                {expanded === s.id && (
                  <tr key={`exp-${s.id}`}>
                    <td colSpan={7} style={{ background: 'rgba(59,130,246,0.04)', padding: '16px 20px' }}>
                      <div style={{ display: 'flex', gap: 24, fontSize: 13 }}>
                        <div><span style={{ color: 'var(--text-muted)' }}>Username : </span><strong>{s.username}</strong></div>
                        <div><span style={{ color: 'var(--text-muted)' }}>Email : </span><strong>{s.email}</strong></div>
                        <div><span style={{ color: 'var(--text-muted)' }}>Filière : </span><strong>{s.filiere}</strong></div>
                        <div><span style={{ color: 'var(--text-muted)' }}>Semestre : </span><strong>{s.semestre}</strong></div>
                        <div><span style={{ color: 'var(--text-muted)' }}>ID : </span><strong>{s.id}</strong></div>
                      </div>
                    </td>
                  </tr>
                )}
              </>
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
