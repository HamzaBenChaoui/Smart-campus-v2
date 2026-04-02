import { useLocation } from 'react-router-dom'
import { useTheme } from '../context/ThemeContext'

const pageTitles = {
  '/':              'Dashboard',
  '/batiments':     'Bâtiments',
  '/salles':        'Salles',
  '/emplois':       'Emplois du Temps',
  '/annonces':      'Annonces',
  '/etudiants':     'Étudiants',
  '/notifications': 'Notifications Push',
}

export default function Topbar() {
  const { pathname } = useLocation()
  const { theme, toggleTheme } = useTheme()
  const title = pageTitles[pathname] || 'Dashboard'

  return (
    <header className="topbar">
      <div className="topbar-left">
        <span className="breadcrumb">
          Admin › <span className="current">{title}</span>
        </span>
      </div>
      <div className="topbar-right">
        <input className="topbar-search" type="text" placeholder="Rechercher..." />
        <button className="topbar-theme-toggle" onClick={toggleTheme} title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}>
          <span className="theme-icon">{theme === 'dark' ? 'Light' : 'Dark'}</span>
        </button>
        <button className="topbar-bell">
          <span className="badge">3</span>
        </button>
      </div>
    </header>
  )
}
