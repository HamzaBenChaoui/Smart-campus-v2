import { useEffect, useState } from 'react'
import client from '../api/client'
import Loader from '../components/Loader'

export default function Dashboard() {
  const [stats, setStats] = useState(null)
  const [activity, setActivity] = useState([])
  const [occupation, setOccupation] = useState({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        const [sRes, aRes, oRes] = await Promise.all([
          client.get('/dashboard/stats/'),
          client.get('/dashboard/activity/'),
          client.get('/dashboard/occupation/'),
        ])
        setStats(sRes.data.data)
        setActivity(aRes.data.data)
        setOccupation(oRes.data.data)
      } catch (e) {
        console.error(e)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  if (loading) return <Loader message="Chargement du tableau de bord…" />

  const statCards = stats ? [
    { icon: '', value: stats.totalRooms, label: 'Salles totales', change: '' },
    { icon: '', value: stats.activeStudents, label: 'Étudiants actifs', change: `IL: ${stats.ilStudents} · SDBDIA: ${stats.sdbdiaStudents} · MGSI: ${stats.mgsiStudents} · SITCN: ${stats.sitcnStudents}` },
    { icon: '', value: stats.coursesToday, label: "Cours aujourd'hui", change: `${stats.roomsUsedToday} salles utilisées` },
  ] : []

  return (
    <div>
      <div className="stats-row" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
        {statCards.map((s, i) => (
          <div key={i} className="stat-card">
            <div className="stat-icon">{s.icon}</div>
            <div className="stat-value">{s.value}</div>
            <div className="stat-label">{s.label}</div>
            {s.change && <div className="stat-change">{s.change}</div>}
          </div>
        ))}
      </div>

      <div className="grid-2" style={{ marginTop: 4 }}>
        {/* Occupation */}
        <div className="card">
          <h3 style={{ marginBottom: 16, fontSize: 15, fontWeight: 600 }}>Occupation aujourd'hui</h3>
          {Object.keys(occupation).length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>Aucun cours aujourd'hui.</p>
          ) : Object.entries(occupation).map(([room, slots], i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10 }}>
              <span style={{ width: 80, fontSize: 12, color: 'var(--text-muted)', textAlign: 'right' }}>{room}</span>
              <div style={{ flex: 1, display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                {slots.map((s, j) => (
                  <span key={j} style={{ fontSize: 10, padding: '2px 8px', background: 'rgba(59,130,246,0.15)', color: 'var(--primary)', borderRadius: 4 }}>
                    {s.start}–{s.end}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Student breakdown */}
        <div className="card">
          <h3 style={{ marginBottom: 16, fontSize: 15, fontWeight: 600 }}>Répartition étudiants</h3>
          {stats && (<>
            <div style={{ marginBottom: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 6 }}>
                <span>IL – Ingénierie Logicielle</span>
                <span style={{ fontWeight: 700, color: 'var(--primary)' }}>{stats.ilStudents}</span>
              </div>
              <div style={{ height: 8, background: 'var(--bg)', borderRadius: 4, overflow: 'hidden' }}>
                <div style={{ width: `${Math.round(stats.ilStudents / stats.activeStudents * 100)}%`, height: '100%', background: 'var(--primary)', borderRadius: 4 }} />
              </div>
            </div>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 6 }}>
                <span>SDBDIA</span>
                <span style={{ fontWeight: 700, color: 'var(--success)' }}>{stats.sdbdiaStudents}</span>
              </div>
              <div style={{ height: 8, background: 'var(--bg)', borderRadius: 4, overflow: 'hidden' }}>
                <div style={{ width: `${Math.round(stats.sdbdiaStudents / stats.activeStudents * 100)}%`, height: '100%', background: 'var(--success)', borderRadius: 4 }} />
              </div>
            </div>
            <div style={{ textAlign: 'center', marginTop: 24, fontSize: 32, fontWeight: 700 }}>
              {stats.activeStudents}
              <div style={{ fontSize: 13, color: 'var(--text-muted)', fontWeight: 400 }}>Total étudiants</div>
            </div>
          </>)}
        </div>
      </div>

      {/* Activity */}
      <div className="card" style={{ marginTop: 20 }}>
        <h3 style={{ marginBottom: 12, fontSize: 15, fontWeight: 600 }}>Activité récente</h3>
        {activity.map((a, i) => (
          <div key={i} className="activity-item">
            <span className="activity-text">{a.text}</span>
            <span className="activity-time">{a.time}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
