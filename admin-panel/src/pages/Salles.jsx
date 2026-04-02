import { useEffect, useState } from 'react'
import client from '../api/client'
import Loader from '../components/Loader'
import { showConfirm, showToast } from '../components/dialog'

const EMPTY_ROOM = { name: '', building: '', floor: 0, type: 'TD', capacity: 30, equipment: '', status: 'libre' }
const TYPE_OPTS = ['TD', 'TP', 'CM', 'amphi', 'labo']
const STATUS_OPTS = ['libre', 'occupee', 'reservee']

const statusBadge = (s) => {
  if (s === 'libre') return <span className="badge badge-green">Libre</span>
  if (s === 'occupee') return <span className="badge badge-red">Occupée</span>
  return <span className="badge badge-orange">Réservée</span>
}

const filters = ['Tous']

export default function Salles() {
  const [rooms, setRooms] = useState([])
  const [buildings, setBuildings] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [active, setActive] = useState('Tous')
  const [search, setSearch] = useState('')
  const [modal, setModal] = useState(null)
  const [form, setForm] = useState(EMPTY_ROOM)

  const load = async () => {
    setLoading(true)
    try {
      const [rRes, bRes] = await Promise.all([client.get('/rooms/'), client.get('/buildings/')])
      setRooms(rRes.data.data)
      setBuildings(bRes.data.data)
    } finally { setLoading(false) }
  }
  useEffect(() => { load() }, [])

  const allFilters = ['Tous', ...buildings.map(b => b.name)]
  const filtered = rooms.filter(r => {
    const matchBat = active === 'Tous' || r.buildingName === active
    const matchSearch = !search || r.name.toLowerCase().includes(search.toLowerCase())
    return matchBat && matchSearch
  })

  const openAdd = () => { setForm({ ...EMPTY_ROOM, building: buildings[0]?.id || '' }); setModal({ mode: 'add' }) }
  const openEdit = (r) => {
    setForm({ name: r.name, building: r.building, floor: r.floor, type: r.type, capacity: r.capacity, equipment: (r.equipment || []).join(', '), status: r.status })
    setModal({ mode: 'edit', id: r.id })
  }

  const save = async () => {
    setSaving(true)
    try {
      const payload = { ...form, equipment: form.equipment.split(',').map(e => e.trim()).filter(Boolean) }
      if (modal.mode === 'add') await client.post('/rooms/', payload)
      else await client.put(`/rooms/${modal.id}/`, payload)
      setModal(null)
      await load()
      showToast({ message: modal.mode === 'add' ? 'Salle ajoutée avec succès' : 'Salle modifiée', type: 'success' })
    } catch { showToast({ message: 'Erreur lors de la sauvegarde.', type: 'error' }) }
    finally { setSaving(false) }
  }

  const remove = (id, name) => {
    showConfirm({
      title: `Supprimer "${name}" ?`,
      message: 'Cette salle sera définitivement supprimée du système.',
      confirmLabel: 'Supprimer', cancelLabel: 'Annuler', danger: true,
      onConfirm: async () => {
        setSaving(true)
        try { await client.delete(`/rooms/${id}/`); await load(); showToast({ message: 'Salle supprimée', type: 'success' }) }
        finally { setSaving(false) }
      }
    })
  }

  if (loading) return <Loader message="Chargement des salles…" />

  return (
    <div>
      {saving && <Loader message="Sauvegarde…" />}
      <div className="page-header">
        <div>
          <h2>Gestion des Salles</h2>
          <div className="subtitle">{rooms.length} salles enregistrées</div>
        </div>
        <button className="btn btn-primary" onClick={openAdd}>+ Ajouter une salle</button>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div className="filter-chips" style={{ marginBottom: 0, flexWrap: 'wrap' }}>
          {allFilters.map(f => <span key={f} className={`chip ${active === f ? 'active' : ''}`} onClick={() => setActive(f)}>{f}</span>)}
        </div>
        <input className="topbar-search" type="text" placeholder="Rechercher…" value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <table className="data-table">
          <thead>
            <tr><th>Salle</th><th>Bâtiment</th><th>Étage</th><th>Type</th><th>Cap.</th><th>Équipements</th><th>Statut</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {filtered.map(r => (
              <tr key={r.id}>
                <td style={{ fontWeight: 600 }}>{r.name}</td>
                <td>{r.buildingName}</td>
                <td>{r.floor}</td>
                <td><span className="badge badge-blue">{r.type}</span></td>
                <td>{r.capacity}</td>
                <td>
                  <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                    {(r.equipment || []).map((e, j) => <span key={j} style={{ fontSize: 11, padding: '2px 6px', background: 'var(--bg)', borderRadius: 4, color: 'var(--text-muted)' }}>{e}</span>)}
                  </div>
                </td>
                <td>{statusBadge(r.status)}</td>
                <td>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button className="btn btn-primary btn-sm" onClick={() => openEdit(r)}>Edit</button>
                    <button className="btn btn-danger btn-sm" onClick={() => remove(r.id, r.name)}>Delete</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200 }}>
          <div className="card" style={{ width: 480, maxWidth: '95vw', maxHeight: '90vh', overflowY: 'auto' }}>
            <h3 style={{ marginBottom: 20, fontSize: 16, fontWeight: 600 }}>{modal.mode === 'add' ? '+ Nouvelle salle' : 'Modifier la salle'}</h3>
            <div className="grid-2">
              <div className="form-group"><label className="form-label">Nom</label><input className="form-input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="B204" /></div>
              <div className="form-group"><label className="form-label">Étage</label><input className="form-input" type="number" value={form.floor} onChange={e => setForm({ ...form, floor: +e.target.value })} /></div>
            </div>
            <div className="form-group">
              <label className="form-label">Bâtiment</label>
              <select className="form-select" value={form.building} onChange={e => setForm({ ...form, building: e.target.value })}>
                {buildings.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
            </div>
            <div className="grid-2">
              <div className="form-group"><label className="form-label">Type</label><select className="form-select" value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>{TYPE_OPTS.map(t => <option key={t}>{t}</option>)}</select></div>
              <div className="form-group"><label className="form-label">Capacité</label><input className="form-input" type="number" value={form.capacity} onChange={e => setForm({ ...form, capacity: +e.target.value })} /></div>
            </div>
            <div className="form-group"><label className="form-label">Statut</label><select className="form-select" value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>{STATUS_OPTS.map(s => <option key={s}>{s}</option>)}</select></div>
            <div className="form-group"><label className="form-label">Équipements (séparés par virgule)</label><input className="form-input" value={form.equipment} onChange={e => setForm({ ...form, equipment: e.target.value })} placeholder="PCs, Projecteur, Wi-Fi" /></div>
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
