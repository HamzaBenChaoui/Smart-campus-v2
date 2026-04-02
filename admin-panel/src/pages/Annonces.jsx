import { useEffect, useState } from 'react'
import client from '../api/client'
import Loader from '../components/Loader'
import { showConfirm, showToast } from '../components/dialog'

const TYPES = ['urgent', 'examen', 'evenement', 'info']
const FILIERES = ['ALL', 'IL', 'SDBDIA', 'MGSI', 'SITCN']
const SEMESTRES = ['ALL', 'S1', 'S2', 'S7', 'S8', 'S9', 'S10']
const TYPE_META = { urgent: { badge: 'badge-red', label: 'Urgent', icon: '🔴' }, examen: { badge: 'badge-orange', label: 'Examen', icon: '🟠' }, evenement: { badge: 'badge-green', label: 'Événement', icon: '🟢' }, info: { badge: 'badge-blue', label: 'Info', icon: '🔵' } }
const EMPTY = { title: '', body: '', type: 'info', targetFiliere: 'ALL', targetSemestre: 'ALL' }

export default function Annonces() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [modal, setModal] = useState(null)
  const [form, setForm] = useState(EMPTY)

  const load = async () => {
    setLoading(true)
    try { const res = await client.get('/announcements/'); setItems(res.data.data) }
    finally { setLoading(false) }
  }
  useEffect(() => { load() }, [])

  const openAdd = () => { setForm(EMPTY); setModal({ mode: 'add' }) }
  const openEdit = (a) => { setForm({ title: a.title, body: a.body, type: a.type, targetFiliere: a.targetFiliere, targetSemestre: a.targetSemestre || 'ALL' }); setModal({ mode: 'edit', id: a.id }) }

  const save = async () => {
    setSaving(true)
    try {
      if (modal.mode === 'add') await client.post('/announcements/', form)
      else await client.put(`/announcements/${modal.id}/`, form)
      setModal(null)
      await load()
      showToast({ message: modal.mode === 'add' ? 'Annonce publiée' : 'Annonce modifiée', type: 'success' })
    } catch { showToast({ message: 'Erreur lors de la sauvegarde.', type: 'error' }) }
    finally { setSaving(false) }
  }

  const remove = (id, title) => {
    showConfirm({
      title: `Supprimer "${title}" ?`,
      message: 'Cette annonce sera définitivement supprimée.',
      confirmLabel: 'Supprimer', cancelLabel: 'Annuler', danger: true,
      onConfirm: async () => {
        setSaving(true)
        try { await client.delete(`/announcements/${id}/`); await load(); showToast({ message: 'Annonce supprimée', type: 'success' }) }
        finally { setSaving(false) }
      }
    })
  }

  if (loading) return <Loader message="Chargement des annonces…" />

  return (
    <div>
      {saving && <Loader message="Sauvegarde…" />}
      <div className="page-header">
        <div>
          <h2>Gestion des Annonces</h2>
          <div className="subtitle">{items.length} annonces publiées</div>
        </div>
        <button className="btn btn-primary" onClick={openAdd}>+ Nouvelle annonce</button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {items.map((a) => {
          const meta = TYPE_META[a.type] || TYPE_META.info
          return (
            <div key={a.id} className="card" style={{ display: 'flex', gap: 16 }}>
              <div style={{ width: 44, height: 44, borderRadius: 12, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, background: 'var(--bg)' }}>{meta.icon}</div>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                  <span className={`badge ${meta.badge}`}>{meta.label}</span>
                  <span className="badge badge-blue">{a.targetFiliere}</span>
                  {a.targetSemestre && a.targetSemestre !== 'ALL' && <span className="badge badge-purple">{a.targetSemestre}</span>}
                  {a.notificationSent && <span className="badge badge-green">Notif envoyée</span>}
                </div>
                <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 4 }}>{a.title}</h3>
                <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>{a.body}</p>
                <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                  <button className="btn btn-primary btn-sm" onClick={() => openEdit(a)}>Modifier</button>
                  <button className="btn btn-danger btn-sm" onClick={() => remove(a.id, a.title)}>Supprimer</button>
                </div>
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>{new Date(a.createdAt).toLocaleDateString('fr-FR')}</div>
            </div>
          )
        })}
      </div>

      {modal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200 }}>
          <div className="card" style={{ width: 500, maxWidth: '95vw' }}>
            <h3 style={{ marginBottom: 20, fontSize: 16, fontWeight: 600 }}>{modal.mode === 'add' ? '+ Nouvelle annonce' : 'Modifier l\'annonce'}</h3>
            <div className="form-group"><label className="form-label">Titre</label><input className="form-input" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="Titre de l'annonce" /></div>
            <div className="form-group"><label className="form-label">Contenu</label><textarea className="form-textarea" value={form.body} onChange={e => setForm({ ...form, body: e.target.value })} /></div>
            <div className="grid-3">
              <div className="form-group"><label className="form-label">Type</label><select className="form-select" value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>{TYPES.map(t => <option key={t}>{t}</option>)}</select></div>
              <div className="form-group"><label className="form-label">Filière cible</label><select className="form-select" value={form.targetFiliere} onChange={e => setForm({ ...form, targetFiliere: e.target.value })}>{FILIERES.map(f => <option key={f}>{f}</option>)}</select></div>
              <div className="form-group"><label className="form-label">Semestre cible</label><select className="form-select" value={form.targetSemestre} onChange={e => setForm({ ...form, targetSemestre: e.target.value })}>{SEMESTRES.map(s => <option key={s}>{s}</option>)}</select></div>
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 8 }}>
              <button className="btn" style={{ background: 'var(--bg)', color: 'var(--text-muted)' }} onClick={() => setModal(null)}>Annuler</button>
              <button className="btn btn-primary" onClick={save}>Enregistrer</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
