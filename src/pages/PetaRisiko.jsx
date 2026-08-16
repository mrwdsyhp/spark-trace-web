import MapWidget from '../components/MapWidget'

export default function PetaRisiko() {
  return (
    <section className="flex flex-col gap-6 p-4 sm:p-6 lg:p-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Peta Risiko Kelistrikan</h1>
          <p className="mt-1 text-sm text-slate-500">Peta interaktif penuh untuk analisis dan respon lapangan.</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-0">
        <div className="w-full h-[calc(100vh-220px)] rounded-2xl overflow-hidden">
          <MapWidget className="w-full h-full" />
        </div>
      </div>
    </section>
  )
}
