import { NavLink, Link } from 'react-router-dom'
import { useAuth } from '../auth.jsx'

const links = [
  ['/about', 'About Top.Nbo'],
  ['/statistics', 'Statistics'],
  ['/report', 'File a Report'],
  ['/authorities', 'Authorities'],
  ['/nairobi', 'Nairobi Map'],
  ['/subscribe', 'Subscribe'],
  ['/contact', 'Contact Us'],
]

export default function Navbar() {
  const { user, logout } = useAuth()

  return (
    <header className="nav">
      <Link to="/" className="brand">Top<span>.</span>Nbo</Link>
      <nav>
        {links.map(([to, label]) => (
          <NavLink key={to} to={to} className={({ isActive }) => (isActive ? 'active' : '')}>
            {label}
          </NavLink>
        ))}
      </nav>
      <div className="nav-auth">
        {user ? (
          <>
            <span className="user-pill" title={user.subscription_active ? 'Map subscription active' : 'Free account'}>
              <span className={`user-dot ${user.subscription_active ? 'active' : ''}`} />
              {user.username}
            </span>
            <button type="button" onClick={logout} className="btn btn-outline btn-small">
              Log out
            </button>
          </>
        ) : (
          <Link to="/login" className="btn btn-small">Log in</Link>
        )}
      </div>
    </header>
  )
}
