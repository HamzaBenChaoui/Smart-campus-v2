import { NavLink, useNavigate } from 'react-router-dom'
import { showConfirm } from './dialog'

const navItems = [
  { path: '/',              icon: '', label: 'Dashboard' },
  { path: '/batiments',     icon: '', label: 'Bâtiments' },
  { path: '/salles',        icon: '', label: 'Salles' },
  { path: '/emplois',       icon: '', label: 'Emplois du Temps' },
  { path: '/annonces',      icon: '', label: 'Annonces' },
  { path: '/etudiants',     icon: '', label: 'Étudiants' },
  { path: '/notifications', icon: '', label: 'Notifications Push' },
]

export default function Sidebar() {
  const navigate = useNavigate()
  const userStr = localStorage.getItem('admin_user')
  const user = userStr ? JSON.parse(userStr) : null
  const fullName = user && user.first_name
    ? `${user.first_name} ${user.last_name || ''}`.trim()
    : (user?.username || 'Admin')
  // avatar initials
  const initials = fullName.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)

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
        window.location.href = '/login'
      }
    })
  }

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <h1>Smart Campus</h1>
        <span>Admin Panel</span>
      </div>
      <nav className="sidebar-nav">
        {navItems.map(item => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/'}
            className={({ isActive }) => isActive ? 'active' : ''}
          >
            <span className="icon">{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
      </nav>

      {/* Admin profile card — clickable, goes to /compte */}
      <div className="sidebar-footer-wrap">
        <button className="sidebar-profile-card" onClick={() => navigate('/compte')}>
          <div className="sidebar-avatar-initials">{initials}</div>
          <div className="sidebar-profile-info">
            <div className="sidebar-profile-name">{fullName}</div>
            <div className="sidebar-profile-role">Administrateur · Mon profil →</div>
          </div>
        </button>
        <button className="sidebar-logout-btn" onClick={handleLogout}>
          Déconnexion
        </button>
      </div>
    </aside>
  )
}
