import { useEffect, useState } from 'react'
import client from '../api/client'
import Loader from '../components/Loader'
import { showToast } from '../components/dialog'

const FILIERE_OPTIONS = [
  { label: 'Tous les étudiants', value: 'ALL' },
  { label: 'IL', value: 'IL' },
  { label: 'SDBDIA', value: 'SDBDIA' },
  { label: 'MGSI', value: 'MGSI' },
  { label: 'SITCN', value: 'SITCN' },
]

const SEMESTRE_OPTIONS = [
  { label: 'Tous les semestres', value: 'ALL' },
  { label: 'S1', value: 'S1' },
  { label: 'S2', value: 'S2' },
  { label: 'S7', value: 'S7' },
  { label: 'S8', value: 'S8' },
  { label: 'S9', value: 'S9' },
  { label: 'S10', value: 'S10' },
]

export default function Notifications() {
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [title, setTitle] = useState('')
  const [message, setMessage] = useState('')
  const [targetFiliere, setTargetFiliere] = useState('ALL')
  const [targetSemestre, setTargetSemestre] = useState('ALL')
  const [success, setSuccess] = useState(false)

  const loadHistory = async () => {
    setLoading(true)
    try { const res = await client.get('/notifications/history/'); setHistory(res.data.data) }
    finally { setLoading(false) }
  }
  useEffect(() => { loadHistory() }, [])

  const send = async () => {
    if (!title || !message) { showToast({ message: 'Titre et message sont requis.', type: 'warning' }); return }
    setSending(true)
    try {
      await client.post('/notifications/send/', { title, message, target_filiere: targetFiliere, target_semestre: targetSemestre })
      setTitle(''); setMessage('')
      showToast({ message: `Notification envoyée avec succès !`, type: 'success' })
      await loadHistory()
    } catch { showToast({ message: 'Erreur lors de l\'envoi.', type: 'error' }) }
    finally { setSending(false) }
  }

  if (loading) return <Loader message="Chargement des notifications…" />

  return (
    <div>
      {sending && <Loader message="Envoi en cours…" />}
      <div className="page-header">
        <div>
          <h2>Notifications Push</h2>
          <div className="subtitle">Envoyez des alertes en temps réel</div>
        </div>
      </div>

      {success && (
        <div style={{ background: 'rgba(16,185,129,0.12)', border: '1px solid var(--success)', borderRadius: 10, padding: '12px 16px', marginBottom: 16, color: 'var(--success)', fontWeight: 500, fontSize: 13 }}>
          ✅ Notification envoyée avec succès !
        </div>
      )}

      <div className="card" style={{ marginBottom: 20 }}>
        <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 16 }}>Composer une notification</h3>
        <div className="flex-row">
          <div className="flex-1 form-group">
            <label className="form-label">Titre</label>
            <input className="form-input" placeholder="Titre de la notification" value={title} onChange={e => setTitle(e.target.value)} />
          </div>
        </div>
        <div className="flex-row">
          <div className="flex-1 form-group">
            <label className="form-label">Filière cible</label>
            <select className="form-select" value={targetFiliere} onChange={e => setTargetFiliere(e.target.value)}>
              {FILIERE_OPTIONS.map(f => <option key={f.value} value={f.value}>{f.label}</option>)}
            </select>
          </div>
          <div className="flex-1 form-group">
            <label className="form-label">Semestre cible</label>
            <select className="form-select" value={targetSemestre} onChange={e => setTargetSemestre(e.target.value)}>
              {SEMESTRE_OPTIONS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
          </div>
        </div>
        <div className="form-group">
          <label className="form-label">Message</label>
          <textarea className="form-textarea" placeholder="Contenu…" value={message} onChange={e => setMessage(e.target.value)} />
        </div>
        <button className="btn btn-primary" onClick={send}>Envoyer la notification</button>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
          <h3 style={{ fontSize: 15, fontWeight: 600 }}>Historique ({history.length} envois)</h3>
        </div>
        <table className="data-table">
          <thead>
            <tr><th /><th>Notification</th><th>Cible</th><th>Dest.</th><th>Date</th><th>Statut</th></tr>
          </thead>
          <tbody>
            {history.map((h, i) => (
              <tr key={i}>
                <td></td>
                <td style={{ fontWeight: 600 }}>{h.title}</td>
                <td>
                  <span className="badge badge-blue">{h.target_filiere}</span>
                  {h.target_semestre !== 'ALL' && <span className="badge badge-purple" style={{ marginLeft: 4 }}>{h.target_semestre}</span>}
                </td>
                <td style={{ color: 'var(--text-muted)' }}>{h.recipient_count}</td>
                <td style={{ color: 'var(--text-muted)', fontSize: 12 }}>{new Date(h.sent_at).toLocaleString('fr-FR')}</td>
                <td><span className={`badge ${h.status === 'sent' ? 'badge-green' : 'badge-orange'}`}>{h.status === 'sent' ? 'Envoyée' : h.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
