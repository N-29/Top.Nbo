import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { API } from '../api.js'
import { COLLAPSE_GALLERY, INCIDENTS } from '../data/nairobiData.js'

function IncidentMap() {
  const ref = useRef(null)

  useEffect(() => {
    const map = L.map(ref.current).setView([-1.2921, 36.8219], 11)
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map)

    INCIDENTS.forEach((i) => {
      L.circleMarker([i.lat, i.lng], {
        radius: 10,
        color: '#ffffff',
        weight: 2,
        fillColor: '#1e3a8a',
        fillOpacity: 0.92,
      })
        .addTo(map)
        .bindPopup(`<strong>${i.name}</strong><br>${i.detail}`)
    })

    return () => map.remove()
  }, [])

  return <div ref={ref} className="osm-map" />
}

export default function Home() {
  const [stats, setStats] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    fetch(`${API}/stats/`)
      .then((res) => {
        if (!res.ok) throw new Error('bad response')
        return res.json()
      })
      .then((data) => setStats(data))
      .catch(() => setError('Could not load statistics right now. Please try again shortly.'))
  }, [])

  return (
    <>
      <section className="hero">
        <h1>See the land. Spot the risk. Speak up.</h1>
        <p>
          Top.Nbo delivers Nairobi terrain maps in clear language so every resident can understand
          the ground they live on and report structural concerns early.
        </p>
        <div className="actions">
          <Link to="/report" className="btn">File a report</Link>
          <Link to="/nairobi" className="btn btn-outline">View Nairobi map</Link>
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <h2>Key Figures</h2>
          <p className="muted">Tracked Nairobi collapses and citizen submissions.</p>
        </div>
        {error && <p className="error">{error}</p>}
        {!stats && !error && <p className="muted">Loading statistics…</p>}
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
          </div>
        )}
        <p className="muted small" style={{ marginTop: '0.9rem' }}>
          Reported collapses between 23 Oct and 14 Nov 2026 from Citizen Digital KE, Nation Africa,
          AP, and Reuters.{' '}
          <Link to="/statistics" style={{ color: '#4f7be0', textDecoration: 'underline' }}>
            View statistics
          </Link>
        </p>
      </section>

      <section className="section">
        <div className="section-head">
          <h2>Recent Collapse Sites</h2>
          <p className="muted">Field scenes showing why early reporting matters.</p>
        </div>
        <div className="grid-3">
          {COLLAPSE_GALLERY.map((item) => (
            <article className="gallery-card" key={item.src}>
              <img src={item.src} alt={item.title} />
              <div className="caption">
                <h3 style={{ fontSize: '1.05rem' }}>{item.title}</h3>
                <p className="muted small" style={{ marginBottom: 0 }}>{item.caption}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <h2>Nairobi Incident Map</h2>
          <p className="muted">Click any marker on the OpenStreetMap view for details.</p>
        </div>
        <IncidentMap />
      </section>

      <section className="section">
        <div className="section-head">
          <h2>How Top.Nbo Works</h2>
        </div>
        <div className="grid-3">
          <div className="card">
            <h3>Understand</h3>
            <p className="muted">Explore OpenStreetMap and simplified Nairobi relief layers with no GIS training needed.</p>
          </div>
          <div className="card">
            <h3>Report</h3>
            <p className="muted">Photograph wall cracks or dampness and pin your location in seconds.</p>
          </div>
          <div className="card">
            <h3>Connect</h3>
            <p className="muted">Route reports directly to Kenyan construction and safety authorities.</p>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="card-highlight">
          <h2>Why I Built Top.Nbo</h2>
          <p className="muted" style={{ maxWidth: '64ch' }}>
            As a trained astrophysicist, I learned that people only embrace an idea once they truly
            understand it. Top.Nbo brings that same clarity to Nairobi terrain and building safety.
          </p>
          <Link to="/about" className="btn btn-white btn-small">Read our story</Link>
        </div>
      </section>
    </>
  )
}
