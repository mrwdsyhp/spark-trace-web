import React, { useEffect, useState } from 'react'

export default function Peringatan() {
  const [alerts, setAlerts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let cancelled = false
    async function load() {
      setLoading(true)
      try {
        const res = await fetch('http://localhost:5000/api/houses')
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        const data = await res.json()
        if (cancelled) return
        // Ensure data format and filter/sort
        const filtered = (Array.isArray(data) ? data : [])
          .filter((item) => Number(item.risk_score) >= 50)
          .sort((a, b) => Number(b.risk_score) - Number(a.risk_score))
          .map((item) => ({
            id: item.id,
            rt_id: item.rt_id,
            risk_score: Number(item.risk_score),
            created_at: item.created_at,
          }))

        setAlerts(filtered)
        setError(null)
      } catch (err) {
        console.error('Failed loading alerts', err)
        setError(err.message || 'Gagal memuat data')
      } finally {
        setLoading(false)
      }
    }
    load()
    return () => { cancelled = true }
  }, [])

  function formatDate(ts) {
    if (!ts) return '-'
    const d = new Date(ts)
    if (Number.isNaN(d.getTime())) return ts
    const datePart = d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })
    const timePart = d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
    return `${datePart}, ${timePart}`
  }

  return (
    <section className="p-4 sm:p-6 lg:p-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-800">Peringatan Dini Terbaru</h1>
        <p className="text-sm text-slate-500">Menampilkan titik dengan skor risiko &ge; 50 (terurut).</p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left">
            <thead>
              <tr className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <th className="px-4 py-3">ID Area/Rumah</th>
                <th className="px-4 py-3">Alamat / Lokasi</th>
                <th className="px-4 py-3">Parameter Anomali</th>
                <th className="px-4 py-3">Tingkat Risiko</th>
                <th className="px-4 py-3">Waktu</th>
                <th className="px-4 py-3">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} className="px-4 py-4 text-sm text-slate-500">Memuat…</td></tr>
              ) : error ? (
                <tr><td colSpan={6} className="px-4 py-4 text-sm text-red-600">{error}</td></tr>
              ) : alerts.length === 0 ? (
                <tr><td colSpan={6} className="px-4 py-4 text-sm text-slate-500">Tidak ada peringatan</td></tr>
              ) : (
                alerts.map((item) => {
                  const level = item.risk_score >= 75 ? 'Tinggi' : 'Sedang'
                  return (
                    <tr key={item.id} className="border-b border-slate-100">
                      <td className="px-4 py-4 font-semibold text-slate-800">{item.id}</td>
                      <td className="px-4 py-4">{`Wilayah ${item.rt_id || '-'}`}</td>
                      <td className="px-4 py-4">{`Indikasi Pra-Korsleting (Skor: ${item.risk_score}%)`}</td>
                      <td className="px-4 py-4">
                        {level === 'Tinggi' ? (
                          <span className="inline-flex items-center rounded-full bg-red-600 px-3 py-1 text-xs font-semibold text-white">Tinggi</span>
                        ) : (
                          <span className="inline-flex items-center rounded-full border border-orange-400 bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-700">Sedang</span>
                        )}
                      </td>
                      <td className="px-4 py-4 text-sm text-slate-500">{formatDate(item.created_at)}</td>
                      <td className="px-4 py-4">
                        {level === 'Tinggi' ? (
                          <button className="inline-flex items-center rounded-md bg-blue-600 px-3 py-1 text-xs font-semibold text-white hover:bg-blue-700">Kirim Tim</button>
                        ) : (
                          <button className="inline-flex items-center rounded-md border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50">Detail</button>
                        )}
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  )
}
