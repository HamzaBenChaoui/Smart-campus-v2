import { useEffect, useState } from 'react'
import client from '../api/client'
import Loader from '../components/Loader'
import { showConfirm, showToast } from '../components/dialog'

const EMPTY = { name: '', description: '', icon_color: '#3B82F6' }

export default function Batiments() {
  const [buildings, setBuildings] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [modal, setModal] = useState(null) // null | { mode: 'add'|'edit', data }
  const [form, setForm] = useState(EMPTY)

  const load = async () => {
    setLoading(true)
    try {
      const res = await client.get('/buildings/')
      setBuildings(res.data.data)
    } finally { setLoading(false) }
  }
  useEffect(() => { load() }, [])

  const openAdd = () => { setForm(EMPTY); setModal({ mode: 'add' }) }
  const openEdit = (b) => { setForm({ name: b.name, description: b.description, icon_color: b.iconColor || b.icon_color }); setModal({ mode: 'edit', id: b.id }) }

  const save = async () => {
    setSaving(true)
    try {
      if (modal.mode === 'add') {
        await client.post('/buildings/', form)
      } else {
        await client.put(`/buildings/${modal.id}/`, form)
      }
      setModal(null)
      await load()
      showToast({ message: modal.mode === 'add' ? 'Bâtiment ajouté avec succès' : 'Bâtiment modifié', type: 'success' })
    } catch (e) {
      showToast({ message: 'Erreur lors de la sauvegarde.', type: 'error' })
    } finally { setSaving(false) }
  }

  const remove = (id, name) => {
    showConfirm({
      title: `Supprimer "${name}" ?`,
      message: 'Cette action est irréversible. Toutes les salles de ce bâtiment seront également supprimées.',
      confirmLabel: 'Supprimer',
      cancelLabel: 'Annuler',
      danger: true,
      onConfirm: async () => {
        setSaving(true)
        try {
          await client.delete(`/buildings/${id}/`)
          await load()
          showToast({ message: 'Bâtiment supprimé', type: 'success' })
        } finally { setSaving(false) }
      }
    })
  }

  if (loading) return <Loader message="Chargement des bâtiments…" />

  return (
    <div>
      {saving && <Loader message="Sauvegarde…" />}
      <div className="page-header">
        <div>
          <h2>Gestion des Bâtiments</h2>
          <div className="subtitle">{buildings.length} bâtiments enregistrés</div>
        </div>
        <button className="btn btn-primary" onClick={openAdd}>+ Ajouter un bâtiment</button>
      </div>

      <div className="grid-2">
        {buildings.map((b) => (
          <div key={b.id} className="card" style={{ display: 'flex', gap: 16 }}>
            <div style={{ width: 48, height: 48, borderRadius: 12, background: `${b.iconColor || b.icon_color}22`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, flexShrink: 0 }}>🏛</div>
            <div style={{ flex: 1 }}>
              <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 4 }}>{b.name}</h3>
              <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 12 }}>{b.description}</p>
              <div style={{ fontSize: 28, fontWeight: 700, color: b.iconColor || b.icon_color, marginBottom: 16 }}>
                {b.roomCount}
                <span style={{ fontSize: 13, fontWeight: 400, color: 'var(--text-muted)', marginLeft: 6 }}>salles</span>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn btn-primary btn-sm" onClick={() => openEdit(b)}>Modifier</button>
                <button className="btn btn-danger btn-sm" onClick={() => remove(b.id, b.name)}>Supprimer</button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {modal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200 }}>
          <div className="card" style={{ width: 440, maxWidth: '95vw' }}>
            <h3 style={{ marginBottom: 20, fontSize: 16, fontWeight: 600 }}>
              {modal.mode === 'add' ? '+ Nouveau bâtiment' : 'Modifier le bâtiment'}
            </h3>
            <div className="form-group">
              <label className="form-label">Nom</label>
              <input className="form-input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Bâtiment A" />
            </div>
            <div className="form-group">
              <label className="form-label">Description</label>
              <input className="form-input" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Salles TD & CM" />
            </div>
            <div className="form-group">
              <label className="form-label">Couleur d'accent</label>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <input type="color" value={form.icon_color} onChange={e => setForm({ ...form, icon_color: e.target.value })} style={{ width: 40, height: 36, border: 'none', cursor: 'pointer', borderRadius: 6 }} />
                <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>{form.icon_color}</span>
              </div>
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
