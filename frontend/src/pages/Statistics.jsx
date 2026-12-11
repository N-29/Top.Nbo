import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { API } from '../api.js'
import { COLLAPSE_GALLERY, INCIDENTS } from '../data/nairobiData.js'

export default function Statistics() {
  const [stats, setStats] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    fetch(`${API}/stats/`)
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load')
        return res.json()
      })
      .then((data) => setStats(data))
      .catch(() => setError('Could not load statistics right now. Please try again shortly.'))
  }, [])

  const maxFatalities = Math.max(...INCIDENTS.map((i) => i.fatalities))

  return (
    <section className="page">
      <div className="page-header">
        <h1>Building Collapse Statistics</h1>
        <p className="muted" style={{ maxWidth: '66ch' }}>
          Recorded Nairobi collapses and fatalities referenced from Citizen Digital KE, Nation Africa,
          AP, and Reuters.
        </p>
      </div>

      {error && <p className="error">{error}</p>}

      {stats && (
        <div className="grid">
          {stats.statistics.map((s) => (
            <div className="card" key={s.label}>
              <div className="stat-value">{s.value}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          ))}
          <div className="card">
            <div className="stat-value">{stats.reports_filed}</div>
            <div className="stat-label">Reports filed on Top.Nbo</div>
          </div>
          <div className="card">
            <div className="stat-value">{stats.active_subscribers}</div>
            <div className="stat-label">Active map subscribers</div>
          </div>
        </div>
      )}

      <div className="section grid-2">
        <div className="card">
          <h2>Fatalities by Incident</h2>
          <div style={{ marginTop: '1rem' }}>
            {INCIDENTS.map((inc) => (
              <div className="bar-row" key={inc.name}>
                <div className="bar-meta">
                  <span><strong>{inc.name}</strong> ({inc.date})</span>
                  <span>{inc.fatalities} lives lost</span>
                </div>
                <div className="bar-track">
                  <div
                    className="bar-fill"
                    style={{ width: `${Math.round((inc.fatalities / maxFatalities) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h2>Data Sources</h2>
          <p className="muted">
            Incident tallies on this page reflect public reporting from Citizen Digital KE, Nation
            Africa, Associated Press, and Reuters.
          </p>
          <div className="disclaimer-box">
            <strong>Note:</strong> These figures are compiled for public safety awareness and do not
            replace official statutory registers.
          </div>
        </div>
      </div>

      <div className="section card">
        <h2>Incident Log</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Location</th>
                <th>Date</th>
                <th>Structure</th>
                <th>Lives Lost</th>
                <th>Terrain Context</th>
              </tr>
            </thead>
            <tbody>
              {INCIDENTS.map((inc) => (
                <tr key={inc.name}>
                  <td><strong>{inc.name}</strong></td>
                  <td>{inc.date}</td>
                  <td>{inc.structure}</td>
                  <td><span className="badge badge-danger">{inc.fatalities}</span></td>
                  <td className="muted">{inc.terrainNote}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="section">
        <h2>Field Documentation</h2>
        <div className="grid-3">
          {COLLAPSE_GALLERY.map((item) => (
            <article className="gallery-card" key={item.src}>
              <img src={item.src} alt={item.title} />
              <div className="caption">
                <h3 style={{ fontSize: '1rem' }}>{item.title}</h3>
                <p className="muted small" style={{ marginBottom: 0 }}>{item.caption}</p>
              </div>
            </article>
          ))}
        </div>
      </div>

      <div className="section" style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem' }}>
        <Link to="/report" className="btn">Report a Concern</Link>
        <Link to="/nairobi" className="btn btn-outline">Open Nairobi Map</Link>
      </div>
    </section>
  )
}
