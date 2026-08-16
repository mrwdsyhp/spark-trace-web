import 'leaflet/dist/leaflet.css'
import React, { useEffect, useState, useCallback } from 'react'
import L from 'leaflet'
import 'leaflet.heat' // plugin: adds L.heatLayer
import { MapContainer, TileLayer, useMap } from 'react-leaflet'

const CENTER = [-2.5489, 118.0149] // default center (Indonesia)

// Fallback mock data when backend is unavailable
const MOCK_HOUSES = [
  { id: 'M-1', name: 'Rumah Mock A', lat: -7.7938, lng: 110.3690, risk_score: 88 },
  { id: 'M-2', name: 'Rumah Mock B', lat: -7.7960, lng: 110.3720, risk_score: 58 },
  { id: 'M-3', name: 'Rumah Mock C', lat: -7.7975, lng: 110.3670, risk_score: 32 },
  { id: 'M-4', name: 'Rumah Mock D', lat: -7.7942, lng: 110.3665, risk_score: 90 },
  { id: 'M-5', name: 'Rumah Mock E', lat: -7.7925, lng: 110.3715, risk_score: 55 },
]

function HeatLayerFromHouses({ url = 'http://localhost:5000/api/houses' }) {
  const map = useMap()

  // Force Leaflet to recalc size after mount to avoid Canvas getImageData errors
  useEffect(() => {
    const t = setTimeout(() => {
      try {
        map.invalidateSize()
      } catch (e) {
        // ignore
      }
    }, 100)
    return () => clearTimeout(t)
  }, [map])

  useEffect(() => {
    let heatLayer = null
    let cancelled = false

    async function load() {
      try {
        const res = await fetch(url)
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        const data = await res.json()
        console.log("Data mentah dari backend:", data);
        if (cancelled) return

        const points = (Array.isArray(data) ? data : [])
          .filter(item => item && item.lat != null && item.lng != null)
          .map((r) => {
            const lat = parseFloat(r.lat)
            const lng = parseFloat(r.lng)
            const score = Number(r.risk_score ?? r.riskScore ?? r.score ?? 50) // default intensity 50
            if (!isFinite(lat) || !isFinite(lng)) return null
            return [lat, lng, score]
          })
          .filter(Boolean)

        console.log("Titik heatmap yang diproses:", points);

        // fallback to mock if no points
        const finalPoints = points.length ? points : MOCK_HOUSES.map((m) => [m.lat, m.lng, m.risk_score])

        heatLayer = L.heatLayer(finalPoints, {
          radius: 35,
          blur: 25,
          maxZoom: 18,
          // max corresponds to the maximum input intensity (risk_score max = 100)
          max: 100,
          gradient: {
            0.2: 'lime',
            0.5: 'yellow',
            0.8: 'orange',
            1.0: 'red',
          },
        }).addTo(map)
      } catch (err) {
        console.error('Error loading heat data', err)
        // add fallback mock layer
        const fallback = MOCK_HOUSES.map((m) => [m.lat, m.lng, m.risk_score])
        heatLayer = L.heatLayer(fallback, {
          radius: 35,
          blur: 25,
          maxZoom: 18,
          max: 100,
          gradient: { 0.2: 'lime', 0.5: 'yellow', 0.8: 'orange', 1.0: 'red' },
        }).addTo(map)
      }

    }

    load()

    return () => {
      cancelled = true
      if (heatLayer) {
        heatLayer.remove()
        heatLayer = null
      }
    }
  }, [map, url])

  return null
}

export default function MapWidget({ className = 'w-full h-[400px] z-0' }) {
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(true)

  // Trigger a quick health fetch to detect backend availability (non-blocking)
  const checkBackend = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('http://localhost:5000/api/houses')
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      setError(null)
    } catch (err) {
      setError(err.message || 'Backend unreachable')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { checkBackend() }, [checkBackend])

  return (
    <div className={`relative ${className}`}>
      <div className="absolute left-4 top-4 z-50 bg-white/80 px-3 py-2 rounded-md shadow-sm text-sm">
        <strong>Legend</strong>
        <div className="mt-2 text-xs">Warna: aman → berbahaya</div>
      </div>

      {error && (
        <div className="absolute left-1/2 top-4 z-50 -translate-x-1/2">
          <div className="bg-yellow-50 text-yellow-800 px-3 py-1 rounded-full shadow-sm text-sm">{error} — menampilkan data tiruan</div>
        </div>
      )}

      <MapContainer center={CENTER} zoom={5} scrollWheelZoom={true} className="w-full h-full">
        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <HeatLayerFromHouses url={'http://localhost:5000/api/houses'} />
      </MapContainer>
    </div>
  )
}
