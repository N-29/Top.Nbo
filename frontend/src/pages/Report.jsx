import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { API, MEDIA_BASE, apiFetch, extractErrorMessage } from '../api.js'
import { useAuth } from '../auth.jsx'
import { SEVERITY_CODES } from '../data/nairobiData.js'

function LocationPickerMap({ lat, lng, onPick }) {
  const containerRef = useRef(null)
  const markerRef = useRef(null)

  useEffect(() => {
    const map = L.map(containerRef.current).setView([lat || -1.2921, lng || 36.8219], 12)
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map)

    if (lat && lng) {
      markerRef.current = L.circleMarker([lat, lng], {
        radius: 9,
        color: '#ffffff',
        weight: 2,
        fillColor: '#4f7be0',
        fillOpacity: 0.95,
      }).addTo(map)
    }

    map.on('click', (e) => {
      const nextLat = Number(e.latlng.lat.toFixed(5))
      const nextLng = Number(e.latlng.lng.toFixed(5))
      if (markerRef.current) {
        markerRef.current.setLatLng([nextLat, nextLng])
      } else {
        markerRef.current = L.circleMarker([nextLat, nextLng], {
          radius: 9,
          color: '#ffffff',
          weight: 2,
          fillColor: '#4f7be0',
          fillOpacity: 0.95,
        }).addTo(map)
      }
      onPick(nextLat, nextLng)
    })

    return () => map.remove()
  }, [])

  return <div ref={containerRef} className="osm-map" style={{ height: '250px' }} />
}

export default function Report() {
  const { user } = useAuth()
  const [authorities, setAuthorities] = useState([])
  const [reports, setReports] = useState([])
  const [authorityId, setAuthorityId] = useState('')
  const [issueType, setIssueType] = useState('Structural Crack')
  const [severityCode, setSeverityCode] = useState('3')
  const [locationText, setLocationText] = useState('')
  const [latitude, setLatitude] = useState('-1.2921')
  const [longitude, setLongitude] = useState('36.8219')
  const [description, setDescription] = useState('')
  const [imageFile, setImageFile] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    fetch(`${API}/authorities/`)
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        setAuthorities(data)
        if (data.length > 0) setAuthorityId(String(data[0].id))
      })
      .catch(() => {})
  }, [])

  const loadReports = () => {
    if (!user) return
    apiFetch('/reports/')
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => setReports(data))
      .catch(() => {})
  }

  useEffect(() => {
    loadReports()
  }, [user])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    if (!imageFile) {
      setError('Please attach a photo of the issue.')
      return
    }
    setSubmitting(true)
    try {
      const formData = new FormData()
      formData.append('authority', authorityId)
      formData.append('issue_type', issueType)
      formData.append('severity_code', severityCode)
      formData.append('location_text', locationText)
      if (latitude) formData.append('latitude', latitude)
      if (longitude) formData.append('longitude', longitude)
      formData.append('description', description)
      formData.append('image', imageFile)

      const res = await apiFetch('/reports/', {
        method: 'POST',
        body: formData,
      })
      if (!res.ok) {
        throw new Error(await extractErrorMessage(res, 'Could not submit report.'))
      }
      setSuccess('Your report has been submitted and forwarded to the selected authority.')
      setLocationText('')
      setDescription('')
      setImageFile(null)
      e.target.reset()
      loadReports()
    } catch (err) {
      setError(err.message || 'Submission failed.')
    } finally {
      setSubmitting(false)
    }
  }

  const resolveImageUrl = (img) => {
    if (!img) return ''
    if (img.startsWith('http')) return img
    return `${MEDIA_BASE}${img}`
  }

  return (
    <section className="page">
      <div className="page-header">
        <h1>File a Report</h1>
        <p className="muted" style={{ maxWidth: '64ch' }}>
          Report wall cracks, foundation dampness, or unsafe construction and send them to the relevant authority.
        </p>
      </div>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        <div className="card">
          <h2>New Report</h2>
          {!user ? (
            <div>
              <p className="muted">Log in to submit a report and track its status.</p>
              <Link to="/login" className="btn">Log in</Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              {error && <p className="error">{error}</p>}
              {success && <p className="success">{success}</p>}

              <label htmlFor="authority">Authority</label>
              <select
                id="authority"
                value={authorityId}
                onChange={(e) => setAuthorityId(e.target.value)}
                required
              >
                {authorities.map((a) => (
                  <option key={a.id} value={a.id}>{a.name}</option>
                ))}
              </select>

              <label htmlFor="issueType">Issue Type</label>
              <select
                id="issueType"
                value={issueType}
                onChange={(e) => setIssueType(e.target.value)}
              >
                <option value="Structural Crack">Structural Crack</option>
                <option value="Foundation Moisture & Mold">Foundation Moisture and Mold</option>
                <option value="Tilting / Settlement">Tilting or Ground Settlement</option>
                <option value="Unsafe Excavation">Unsafe Excavation</option>
                <option value="Unapproved Floors">Unapproved Additional Floors</option>
              </select>

              <label htmlFor="severityCode">Severity Level</label>
              <select
                id="severityCode"
                value={severityCode}
                onChange={(e) => setSeverityCode(e.target.value)}
              >
                {SEVERITY_CODES.map((s) => (
                  <option key={s.code} value={s.code}>{s.label}</option>
                ))}
              </select>

              <label htmlFor="locationText">Location</label>
              <input
                id="locationText"
                type="text"
                placeholder="e.g. South B, Kapiti Road"
                value={locationText}
                onChange={(e) => setLocationText(e.target.value)}
                required
              />

              <label>Pin on Map (Optional)</label>
              <LocationPickerMap
                lat={Number(latitude)}
                lng={Number(longitude)}
                onPick={(pickedLat, pickedLng) => {
                  setLatitude(String(pickedLat))
                  setLongitude(String(pickedLng))
                }}
              />

              <div className="grid-2" style={{ gap: '0.75rem' }}>
                <div>
                  <label htmlFor="latitude">Latitude</label>
                  <input
                    id="latitude"
                    type="number"
                    step="any"
                    value={latitude}
                    onChange={(e) => setLatitude(e.target.value)}
                  />
                </div>
                <div>
                  <label htmlFor="longitude">Longitude</label>
                  <input
                    id="longitude"
                    type="number"
                    step="any"
                    value={longitude}
                    onChange={(e) => setLongitude(e.target.value)}
                  />
                </div>
              </div>

              <label htmlFor="image">Photo</label>
              <input
                id="image"
                type="file"
                accept="image/*"
                onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                required
              />

              <label htmlFor="description">Description</label>
              <textarea
                id="description"
                rows={4}
                placeholder="Describe the crack, dampness, or site concern..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              />

              <button type="submit" className="btn" style={{ marginTop: '1rem', width: '100%' }} disabled={submitting}>
                {submitting ? 'Submitting…' : 'Submit Report'}
              </button>
            </form>
          )}
        </div>

        <div className="card">
          <h2>Your Submitted Reports</h2>
          {!user ? (
            <p className="muted">Log in to view reports you have submitted.</p>
          ) : reports.length === 0 ? (
            <p className="muted">No reports submitted yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {reports.map((r) => (
                <article className="card-black" key={r.id}>
                  {r.image && (
                    <img src={resolveImageUrl(r.image)} alt={r.location_text} className="report-thumb" />
                  )}
                  <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '0.5rem' }}>
                    <span className={`badge ${r.severity_code >= 4 ? 'badge-danger' : 'badge-navy'}`}>
                      Code {r.severity_code}
                    </span>
                    <span className="badge badge-ok">{r.status}</span>
                  </div>
                  <h3>{r.location_text}</h3>
                  <p className="muted small">{r.description}</p>
                  <p className="muted small" style={{ marginBottom: 0 }}>
                    {r.authority_name || 'Authority pending'}
                  </p>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="section">
        <div className="code5-report">
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.6rem', alignItems: 'center', marginBottom: '0.9rem' }}>
            <span className="badge badge-danger">Code 5: Very Dangerous</span>
            <span className="muted small">Ref: NCA-NBO-0419</span>
          </div>

          <h2>Sample NCA Preliminary Inspection Report</h2>
          <p className="muted">
            <strong>Customer Name:</strong> Jordan Amani &nbsp;|&nbsp;{' '}
            <strong>Status:</strong> Trained personnel dispatched to site
          </p>

          <p className="muted">
            Based on our findings, this crack is classified as <strong>Code 5 (Very Dangerous)</strong>.
            Trained personnel have been sent to inspect the structure. Preliminary observations point to
            a manufacturing defect in the concrete and mortar mix, alongside heavy mold growth driven by
            persistent ground moisture seeping into the wall pores. Together, weak material binding and
            internal moisture pressure reduce the wall&apos;s ability to carry weight safely.
          </p>

          <p className="muted">
            <strong>Recommended Action:</strong> Keep away from rooms next to the cracked wall until our
            inspection team completes on site safety checks.
          </p>

          <div className="disclaimer-box">
            <strong>Disclaimer:</strong> This is a synthetic sample report created for illustration on
            Top.Nbo and is not an official publication of the National Construction Authority.
          </div>
        </div>
      </div>
    </section>
  )
}
