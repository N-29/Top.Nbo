import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { API } from '../api.js'

// Approximate locations, for illustration only
const INCIDENTS = [
  { name: 'Eastleigh', detail: '12-storey building, 23 Oct 2026. 8 dead.', lat: -1.2745, lng: 36.8470 },
  { name: 'Syokimau', detail: '8-storey building, 13 Nov 2026. 6 dead.', lat: -1.3556, lng: 36.9393 },
  { name: 'Riverside Drive', detail: 'Retaining wall, 14 Nov 2026. 4 dead.', lat: -1.2685, lng: 36.8040 },
]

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
        radius: 10, color: '#ffffff', weight: 2,
        fillColor: '#3b6fe0', fillOpacity: 0.9,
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
      .catch(() => setError('Could not load statistics. Is the Django server running?'))
  }, [])

  return (
    <>
      <section className="hero">
        <h1>See the land. Spot the risk. Speak up.</h1>
        <p>
          Top.Nbo gives every Nairobi resident simple topographic and relief maps,
          so you can understand the ground you live on before you rent, buy or build,
          and report structural concerns straight to the right authority.
        </p>
        <div className="actions">
          <Link to="/report" className="btn">File a report</Link>
          <Link to="/nairobi" className="btn btn-outline">View the Nairobi map</Link>
        </div>
      </section>

      <section className="section">
        <h2>Why this matters</h2>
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
        <p className="muted small">
          Collapses between 23 Oct and 14 Nov 2026, from news reports (AP, Reuters,
          Nation Africa, Citizen Digital). Not an official government register.
        </p>
      </section>

      <section className="section">
        <h2>Where it happened</h2>
        <p className="muted">Click a marker. Positions are approximate.</p>
        <IncidentMap />
      </section>

      <section className="section">
        <h2>How it works</h2>
        <div className="grid">
          <div className="card"><h3>1. Understand</h3><p className="muted">Read simplified topographic and relief maps of Nairobi.</p></div>
          <div className="card"><h3>2. Report</h3><p className="muted">Photograph a crack or malpractice and send it with your location.</p></div>
          <div className="card"><h3>3. Act</h3><p className="muted">Your report goes straight to the authority that can intervene.</p></div>
        </div>
      </section>
    </>
  )
}