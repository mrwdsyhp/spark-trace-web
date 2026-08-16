import React, { useEffect, useState } from 'react'
import { ShieldCheck, TriangleAlert, Flame, Send, Search } from 'lucide-react'
import MapWidget from '../components/MapWidget'

const cardClass = 'bg-white rounded-2xl shadow-sm border border-slate-100 p-6'

function MetricCard({ title, value, subtitle, icon: Icon, accentClass, iconClass }) {
  return (
    <div className={cardClass}>
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-3">
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <div className="space-y-1">
            <h2 className={`text-4xl font-bold ${accentClass}`}>{value}</h2>
            <p className="text-sm text-slate-500">{subtitle}</p>
          </div>
        </div>
        <div className={`rounded-2xl p-3 ${iconClass}`}>
          <Icon className="h-6 w-6" />
        </div>
      </div>
    </div>
  )
}

function RiskBadge({ level }) {
  const styles = {
    Rendah: 'bg-emerald-100 text-emerald-700',
    Sedang: 'bg-amber-100 text-amber-700',
    Tinggi: 'bg-red-100 text-red-700',
  }

  return <span className={`rounded-full px-3 py-1 text-xs font-semibold ${styles[level]}`}>{level}</span>
}

export default function Dashboard() {
  const [houses, setHouses] = useState([])
  const [loadingHouses, setLoadingHouses] = useState(true)
  const [housesError, setHousesError] = useState(null)

  useEffect(() => {
    let cancelled = false
    async function load() {
      setLoadingHouses(true)
      try {
        const res = await fetch('http://localhost:5000/api/houses')
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        const data = await res.json()
        if (cancelled) return
        setHouses(Array.isArray(data) ? data : [])
        setHousesError(null)
      } catch (err) {
        console.error('Failed loading houses', err)
        setHousesError(err.message || 'Gagal memuat data')
      } finally {
        setLoadingHouses(false)
      }
    }
    load()
    return () => { cancelled = true }
  }, [])

  // compute metrics
  const totalTinggi = houses.filter(h => Number(h.risk_score) >= 75).length
  const totalSedang = houses.filter(h => Number(h.risk_score) >= 50 && Number(h.risk_score) < 75).length
  const totalRendah = houses.filter(h => Number(h.risk_score) < 50).length

  const metrics = [
    {
      title: 'Total Titik Rendah',
      value: totalRendah,
      subtitle: 'Zona aman dengan anomali minim',
      icon: ShieldCheck,
      accentClass: 'text-emerald-500',
      iconClass: 'bg-emerald-100 text-emerald-600',
    },
    {
      title: 'Total Titik Sedang',
      value: totalSedang,
      subtitle: 'Perlu pemantauan lanjutan',
      icon: TriangleAlert,
      accentClass: 'text-amber-500',
      iconClass: 'bg-amber-100 text-amber-600',
    },
    {
      title: 'Total Titik Tinggi',
      value: totalTinggi,
      subtitle: 'Prioritas respon cepat lapangan',
      icon: Flame,
      accentClass: 'text-red-500',
      iconClass: 'bg-red-100 text-red-600',
    },
  ]

  return (
    <section className="flex flex-col gap-6 p-4 sm:p-6 lg:p-8">
      <div className="flex flex-col gap-2">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-600">Dashboard Operasional</p>
        <div className="flex flex-col gap-2 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-800">Monitoring Risiko Korsleting Kelistrikan Rumah Tangga</h1>
            <p className="mt-2 text-sm text-slate-500">
              Pantau anomali, sebaran risiko, dan peringatan dini secara real-time.
            </p>
          </div>
          <button
            type="button"
            className="inline-flex items-center justify-center rounded-full bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            Sinkronisasi Data
          </button>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        {metrics.map((metric) => (
          <MetricCard key={metric.title} {...metric} />
        ))}
      </div>

      <div className={cardClass}>
        <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-800">Pemetaan Risiko Kelistrikan Spasial</h2>
            <p className="mt-1 text-sm text-slate-500">Visualisasi titik rumah dengan indikasi risiko kelistrikan.</p>
          </div>
          <div className="inline-flex items-center rounded-full bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700">
            Real-time Update
          </div>
        </div>

        <div className="flex h-[400px] items-stretch justify-center rounded-xl bg-slate-100 px-6 text-center">
          <div className="w-full">
            <MapWidget className="h-[400px] rounded-xl" />
          </div>
        </div>
      </div>

      <div className={cardClass}>
        <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-800">Peringatan Dini Terbaru</h2>
            <p className="mt-1 text-sm text-slate-500">Daftar anomali terbaru yang memerlukan verifikasi atau pengiriman tim.</p>
          </div>
          <button
            type="button"
            className="inline-flex items-center justify-center rounded-full bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-200"
          >
            Lihat Semua
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full border-separate border-spacing-0 text-left">
            <thead>
              <tr className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <th className="rounded-l-xl px-4 py-4">ID Area/Rumah</th>
                <th className="px-4 py-4">Alamat/Lokasi</th>
                <th className="px-4 py-4">Parameter Anomali</th>
                <th className="px-4 py-4">Tingkat Risiko</th>
                <th className="px-4 py-4">Waktu</th>
                <th className="rounded-r-xl px-4 py-4">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loadingHouses ? (
                <tr><td colSpan={6} className="px-4 py-4 text-sm text-slate-500">Memuat data...</td></tr>
              ) : housesError ? (
                <tr><td colSpan={6} className="px-4 py-4 text-sm text-red-600">{housesError}</td></tr>
              ) : (
                houses
                  .filter(item => Number(item.risk_score) >= 50)
                  .sort((a, b) => Number(b.risk_score) - Number(a.risk_score))
                  .slice(0, 5)
                  .map((item) => {
                    const level = Number(item.risk_score) >= 75 ? 'Tinggi' : 'Sedang'
                    const time = item.created_at
                      ? new Date(item.created_at).toLocaleString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
                      : '-'

                    return (
                      <tr key={item.id} className="text-sm text-slate-700">
                        <td className="border-b border-slate-100 px-4 py-4 font-semibold text-slate-800">{item.id}</td>
                        <td className="border-b border-slate-100 px-4 py-4">{`Wilayah ${item.rt_id || '-'}`}</td>
                        <td className="border-b border-slate-100 px-4 py-4">{`Indikasi Pra-Korsleting (Skor: ${item.risk_score}%)`}</td>
                        <td className="border-b border-slate-100 px-4 py-4">
                          {level === 'Tinggi' ? (
                            <span className="inline-flex items-center rounded-full bg-red-600 px-3 py-1 text-xs font-semibold text-white">Tinggi</span>
                          ) : (
                            <span className="inline-flex items-center rounded-full border border-orange-400 bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-700">Sedang</span>
                          )}
                        </td>
                        <td className="border-b border-slate-100 px-4 py-4 text-slate-500">{time}</td>
                        <td className="border-b border-slate-100 px-4 py-4">
                          {level === 'Tinggi' ? (
                            <button className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold bg-blue-600 text-white hover:bg-blue-700"><Send className="h-4 w-4" />Kirim Tim</button>
                          ) : (
                            <button className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"><Search className="h-4 w-4" />Detail</button>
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
