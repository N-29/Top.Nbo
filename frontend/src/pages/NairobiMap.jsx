import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { apiFetch } from '../api.js'
import { useAuth } from '../auth.jsx'
import { INCIDENTS } from '../data/nairobiData.js'

const NAIROBI_CENTER = [-1.2921, 36.8219]

export default function NairobiMap() {
  const { user } = useAuth()
  const [mapMeta, setMapMeta] = useState(null)
  const [simplifiedUrl, setSimplifiedUrl] = useState('')
  const [detailedUrl, setDetailedUrl] = useState('')
  const [layerMode, setLayerMode] = useState('osm')
  const [opacity, setOpacity] = useState(0.75)
  const [subscribed, setSubscribed] = useState(false)
  const [notice, setNotice] = useState('')

  const mapContainerRef = useRef(null)
  const mapInstanceRef = useRef(null)
  const overlayRef = useRef(null)

  useEffect(() => {
    let cancelled = false
    const createdUrls = []

    async function checkProcessedMaps() {
      if (!user) {
        setSubscribed(false)
        setMapMeta(null)
        return
      }
      try {
        const metaRes = await apiFetch('/map/')
        if (!metaRes.ok) {
          setSubscribed(false)
          setMapMeta(null)
          return
        }
        const meta = await metaRes.json()
        if (cancelled) return
        setMapMeta(meta)
        setSubscribed(true)
        setLayerMode('simplified')

        const simpRes = await apiFetch('/map/image/simplified/')
        if (simpRes.ok) {
          const url = URL.createObjectURL(await simpRes.blob())
          createdUrls.push(url)
          if (!cancelled) setSimplifiedUrl(url)
        }

        if (meta.has_detailed) {
          const detRes = await apiFetch('/map/image/detailed/')
          if (detRes.ok) {
            const url = URL.createObjectURL(await detRes.blob())
            createdUrls.push(url)
            if (!cancelled) setDetailedUrl(url)
          }
        }
      } catch {
        setSubscribed(false)
      }
    }

    checkProcessedMaps()
    return () => {
      cancelled = true
      createdUrls.forEach((u) => URL.revokeObjectURL(u))
    }
  }, [user])

  useEffect(() => {
    if (!mapContainerRef.current) return

    const map = L.map(mapContainerRef.current).setView(NAIROBI_CENTER, 12)
    mapInstanceRef.current = map

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map)

    INCIDENTS.forEach((i) => {
      L.circleMarker([i.lat, i.lng], {
        radius: 9,
        color: '#ffffff',
        weight: 2,
        fillColor: '#ef4444',
        fillOpacity: 0.9,
      })
        .addTo(map)
        .bindPopup(`<strong>${i.name}</strong><br>${i.detail}`)
    })

    return () => {
      map.remove()
      mapInstanceRef.current = null
      overlayRef.current = null
    }
  }, [])

  useEffect(() => {
    const map = mapInstanceRef.current
    if (!map) return

    if (overlayRef.current) {
      overlayRef.current.remove()
      overlayRef.current = null
    }

    if (!mapMeta || !subscribed) return

    const activeUrl =
      layerMode === 'simplified'
        ? simplifiedUrl
        : layerMode === 'detailed'
        ? detailedUrl
        : ''

    if (!activeUrl) return

    const bounds = [
      [mapMeta.bounds.south, mapMeta.bounds.west],
      [mapMeta.bounds.north, mapMeta.bounds.east],
    ]
    map.fitBounds(bounds)
    overlayRef.current = L.imageOverlay(activeUrl, bounds, { opacity }).addTo(map)
  }, [mapMeta, subscribed, layerMode, simplifiedUrl, detailedUrl, opacity])

  const selectLayer = (mode) => {
    if (mode !== 'osm' && !subscribed) {
      setNotice('To access professionally processed Simplified and Detailed Nairobi maps, subscribe for KES 100.')
      return
    }
    setNotice('')
    setLayerMode(mode)
  }

  return (
    <section className="page">
      <div className="page-header">
        <h1>Nairobi Map</h1>
        <p className="muted" style={{ maxWidth: '64ch' }}>
          Explore Nairobi freely with OpenStreetMap, or unlock our professionally processed
          Simplified and Detailed terrain maps with a subscription.
        </p>
      </div>

      <div className="map-toolbar">
        <div className="tab-group">
          <button
            type="button"
            className={`tab-btn ${layerMode === 'osm' ? 'active' : ''}`}
            onClick={() => selectLayer('osm')}
          >
            OpenStreetMap
          </button>
          <button
            type="button"
            className={`tab-btn ${layerMode === 'simplified' ? 'active' : ''}`}
            onClick={() => selectLayer('simplified')}
          >
            Simplified Map {subscribed ? '' : '(Locked)'}
          </button>
          <button
            type="button"
            className={`tab-btn ${layerMode === 'detailed' ? 'active' : ''}`}
            onClick={() => selectLayer('detailed')}
          >
            Detailed Map {subscribed ? '' : '(Locked)'}
          </button>
        </div>

        {subscribed && layerMode !== 'osm' && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem', minWidth: '220px' }}>
            <span className="small muted">Opacity: {Math.round(opacity * 100)}%</span>
            <input
              type="range"
              min="0.1"
              max="1"
              step="0.05"
              value={opacity}
              onChange={(e) => setOpacity(Number(e.target.value))}
            />
          </div>
        )}
      </div>

      {notice && (
        <div className="card-highlight" style={{ marginBottom: '1rem' }}>
          <p style={{ marginBottom: '0.75rem' }}>{notice}</p>
          <Link to={user ? '/subscribe' : '/login'} className="btn btn-small">
            {user ? 'Subscribe for KES 100' : 'Log in to Subscribe'}
          </Link>
        </div>
      )}

      <div ref={mapContainerRef} className="osm-map osm-map-tall" />

      {!subscribed && (
        <div className="section card-highlight">
          <h2>Professionally Processed Nairobi Maps</h2>
          <p className="muted" style={{ maxWidth: '62ch' }}>
            OpenStreetMap is always free to explore. To view our professionally processed Simplified
            elevation relief map and Detailed street map, subscribe for KES 100 per month.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
            <Link to={user ? '/subscribe' : '/login'} className="btn">
              {user ? 'Subscribe (KES 100)' : 'Log in to Subscribe'}
            </Link>
          </div>
        </div>
      )}

      {subscribed && (
        <div className="section grid-3">
          <div className="card">
            <h3>Lowland Basins (1606 to 1650 m)</h3>
            <p className="muted small" style={{ marginBottom: 0 }}>
              Blue areas such as Eastleigh and Makongeni sit lower along river basins where rainwater collects.
            </p>
          </div>
          <div className="card">
            <h3>Mid Slopes (1651 to 1715 m)</h3>
            <p className="muted small" style={{ marginBottom: 0 }}>
              Green zones like CBD, Upper Hill, and South C sit on sloping ground requiring strong drainage.
            </p>
          </div>
          <div className="card">
            <h3>Western Ridges (1716 to 1799 m)</h3>
            <p className="muted small" style={{ marginBottom: 0 }}>
              Orange and red zones such as Kilimani and Spring Valley sit higher with faster surface runoff.
            </p>
          </div>
        </div>
      )}
    </section>
  )
}
