import { useEffect, useState } from 'react'
import client from '../api/client'
import Loader from '../components/Loader'
import { showConfirm, showToast } from '../components/dialog'

const DAYS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi']
const SLOTS = ['08:00', '10:00', '14:00', '16:00']
const SLOT_LABELS = ['08:00–10:00', '10:00–12:00', '14:00–16:00', '16:00–18:00']
const EMPTY_COURSE = { subject: '', professor: '', room: '', day_of_week: 0, start_time: '08:00', end_time: '10:00', week_number: 10 }

export default function Schedule() {
  const [filiere, setFiliere] = useState('IL')
  const [semestre, setSemestre] = useState('S1')
  const [week, setWeek] = useState(10)
  const [grid, setGrid] = useState({})
  const [rooms, setRooms] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [modal, setModal] = useState(null)
  const [form, setForm] = useState(EMPTY_COURSE)

  const load = async () => {
    setLoading(true)
    try {
      const [sRes, rRes] = await Promise.all([
        client.get(`/schedule/weekly/?filiere=${filiere}&semestre=${semestre}&week=${week}`),
        client.get('/rooms/'),
      ])
      setGrid(sRes.data.data)
      setRooms(rRes.data.data)
    } finally { setLoading(false) }
  }
  useEffect(() => { load() }, [filiere, semestre, week])

  const getCellCourse = (dayIdx, slotIdx) => {
    const day = DAYS[dayIdx]
    const slot = SLOT_LABELS[slotIdx]
    return grid[day]?.[slot] || null
  }

  const openAdd = (dayIdx, slotIdx) => {
    setForm({ ...EMPTY_COURSE, filiere, semestre, day_of_week: dayIdx, start_time: SLOTS[slotIdx], end_time: SLOTS[slotIdx + 1] || '18:00', week_number: week, room: rooms[0]?.id || '' })
    setModal({ mode: 'add' })
  }

  const save = async () => {
    setSaving(true)
    try {
      await client.post('/schedule/', form)
      setModal(null)
      await load()
      showToast({ message: 'Cours ajouté avec succès', type: 'success' })
    } catch { showToast({ message: 'Erreur lors de la sauvegarde.', type: 'error' }) }
    finally { setSaving(false) }
  }

  const remove = (id) => {
    showConfirm({
      title: 'Supprimer ce cours ?',
      message: 'Ce créneau sera libéré dans l’emploi du temps.',
      confirmLabel: 'Supprimer', cancelLabel: 'Annuler', danger: true,
      onConfirm: async () => {
        setSaving(true)
        try { await client.delete(`/schedule/${id}/`); await load(); showToast({ message: 'Cours supprimé', type: 'success' }) }
        finally { setSaving(false) }
      }
    })
  }

  if (loading) return <Loader message="Chargement de l'emploi du temps…" />

  return (
    <div>
      {saving && <Loader message="Sauvegarde…" />}
      <div className="page-header">
        <div>
          <h2>Gestion des Emplois du Temps</h2>
          <div className="subtitle">Semaine {week}</div>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <label style={{ fontSize: 13, color: 'var(--text-muted)' }}>Semaine</label>
          <input type="number" className="form-input" style={{ width: 80 }} value={week} min={1} max={52} onChange={e => setWeek(+e.target.value)} />
        </div>
      </div>

      <div className="tabs">
        {['IL', 'SDBDIA', 'MGSI', 'SITCN'].map(f => <button key={f} className={`tab ${filiere === f ? 'active' : ''}`} onClick={() => setFiliere(f)}>{f}</button>)}
      </div>
      <div style={{ marginBottom: 16, display: 'flex', gap: 12, alignItems: 'center' }}>
        <label style={{ fontSize: 13, color: 'var(--text-muted)' }}>Semestre :</label>
        <select className="form-select" style={{ width: 120 }} value={semestre} onChange={e => setSemestre(e.target.value)}>
          {['S1', 'S2', 'S7', 'S8', 'S9', 'S10'].map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      <div className="schedule-grid">
        <div className="schedule-header" />
        {DAYS.map(d => <div key={d} className="schedule-header">{d}</div>)}
        {SLOTS.map((_, si) => (<>
          <div key={`t${si}`} className="schedule-time">{SLOT_LABELS[si]}</div>
          {DAYS.map((_, di) => {
            const course = getCellCourse(di, si)
            return (
              <div key={`${di}-${si}`} className="schedule-cell">
                {course ? (
                  <div className="schedule-filled" style={{ cursor: 'pointer' }} onClick={() => remove(course.id)}>
                    <div className="subj">{course.subject}</div>
                    <div className="room">{course.roomName || course.room} · {course.professor}</div>
                    <div style={{ fontSize: 10, color: 'var(--danger)', marginTop: 4 }}>Cliquer pour supprimer</div>
                  </div>
                ) : (
                  <div className="schedule-empty" onClick={() => openAdd(di, si)} title="Ajouter un cours">+</div>
                )}
              </div>
            )
          })}
        </>))}
      </div>

      {modal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200 }}>
          <div className="card" style={{ width: 460, maxWidth: '95vw' }}>
            <h3 style={{ marginBottom: 20, fontSize: 16, fontWeight: 600 }}>+ Ajouter un cours</h3>
            <div className="form-group"><label className="form-label">Matière</label><input className="form-input" value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })} placeholder="Algorithmique Avancée" /></div>
            <div className="form-group"><label className="form-label">Professeur</label><input className="form-input" value={form.professor} onChange={e => setForm({ ...form, professor: e.target.value })} placeholder="Pr. Rassam" /></div>
            <div className="form-group">
              <label className="form-label">Salle</label>
              <select className="form-select" value={form.room} onChange={e => setForm({ ...form, room: e.target.value })}>
                {rooms.map(r => <option key={r.id} value={r.id}>{r.name} ({r.buildingName})</option>)}
              </select>
            </div>
            <div className="grid-2">
              <div className="form-group"><label className="form-label">Heure début</label><input className="form-input" type="time" value={form.start_time} onChange={e => setForm({ ...form, start_time: e.target.value })} /></div>
              <div className="form-group"><label className="form-label">Heure fin</label><input className="form-input" type="time" value={form.end_time} onChange={e => setForm({ ...form, end_time: e.target.value })} /></div>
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
