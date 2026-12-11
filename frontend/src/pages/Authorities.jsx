import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { apiFetch } from '../api.js'

export default function Authorities() {
  const [authorities, setAuthorities] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    apiFetch('/authorities/')
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load')
        return res.json()
      })
      .then((data) => setAuthorities(data))
      .catch(() => setError('Could not load authorities right now.'))
      .finally(() => setLoading(false))
  }, [])

  return (
    <section className="page">
      <div className="page-header">
        <h1>Authorities</h1>
        <p className="muted" style={{ maxWidth: '64ch' }}>
          Kenyan oversight agencies and emergency desks connected to Top.Nbo citizen reports.
        </p>
      </div>

      {loading && <p className="muted">Loading authorities…</p>}
      {error && <p className="error">{error}</p>}

      <div className="grid-2">
        {authorities.map((auth) => (
          <article className="card" key={auth.id}>
            {auth.code && <span className="badge badge-navy" style={{ marginBottom: '0.6rem' }}>{auth.code}</span>}
            <h3>{auth.name}</h3>
            <p className="muted small">{auth.focus}</p>
            <div style={{ borderTop: '1px solid var(--line)', paddingTop: '0.75rem', marginTop: '0.75rem', fontSize: '0.88rem' }}>
              <div><strong>Email:</strong> <span className="muted">{auth.email}</span></div>
              {auth.phone && (
                <div><strong>Phone:</strong> <span className="muted">{auth.phone.replace(' (Synthetic)', '')}</span></div>
              )}
            </div>
          </article>
        ))}
      </div>

      <div className="section disclaimer-box">
        <strong>Note:</strong> Official agency mandates are represented above, while contact emails and
        telephone numbers listed on this platform are placeholders for demonstration.
      </div>

      <div className="section">
        <Link to="/report" className="btn">File a Report</Link>
      </div>
    </section>
  )
}
