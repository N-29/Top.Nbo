import { NavLink, Link } from 'react-router-dom'

const links = [
  ['/about', 'About Top.Nbo'],
  ['/report', 'File a Report'],
  ['/contact', 'Contact Us'],
  ['/authorities', 'Authorities'],
  ['/nairobi', 'Nairobi'],
  ['/subscribe', 'Subscribe'],
]

export default function Navbar() {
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
      <Link to="/login" className="btn btn-small">Log in</Link>
    </header>
  )
}