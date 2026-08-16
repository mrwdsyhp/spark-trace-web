import { NavLink, Outlet } from 'react-router-dom'
import {
  Bell,
  Zap,
  Search,
  LayoutDashboard,
  MapPinned,
  Siren,
  Settings,
} from 'lucide-react'

export default function MainLayout() {
  function NavItem({ to, icon: Icon, label }) {
    return (
      <NavLink
        to={to}
        className={({ isActive }) =>
          `flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-sm font-semibold transition ${
            isActive ? 'bg-blue-50 text-blue-700' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
          }`
        }
        end={to === '/'}
      >
        <Icon className="h-5 w-5" />
        <span>{label}</span>
      </NavLink>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800">
      <div className="flex min-h-screen flex-col lg:flex-row">
        <aside className="w-full shrink-0 border-b border-slate-200 bg-white lg:w-64 lg:border-b-0 lg:border-r">
          <div className="flex h-full flex-col px-6 py-8">
            <div className="mb-10">
              <p className="text-2xl font-bold text-blue-600">Spark Trace Admin</p>
              <p className="mt-2 text-sm text-slate-500">Dashboard mitigasi korsleting listrik rumah tangga</p>
            </div>

            <nav className="space-y-2">
              <NavItem to="/" icon={LayoutDashboard} label="Dashboard" />
              <NavItem to="/peta" icon={MapPinned} label="Peta Risiko" />
              <NavItem to="/peringatan" icon={Siren} label="Data Peringatan" />
              <NavItem to="/pengaturan" icon={Settings} label="Pengaturan" />
            </nav>

            <div className="mt-8 rounded-2xl bg-blue-600 p-5 text-white">
              <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15">
                <Zap className="h-5 w-5" />
              </div>
              <p className="text-sm font-semibold">Mode Respon Cepat Aktif</p>
              <p className="mt-2 text-sm text-blue-100">3 area prioritas tinggi menunggu tindak lanjut petugas.</p>
            </div>
          </div>
        </aside>

        <main className="flex-1">
          <header className="border-b border-slate-200 bg-white px-4 py-4 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <label className="relative w-full max-w-xl">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Cari area, lokasi, atau ID sensor..."
                  className="w-full rounded-full border border-transparent bg-slate-100 py-3 pl-12 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-200 focus:bg-white focus:ring-2 focus:ring-blue-100"
                />
              </label>

              <div className="flex items-center justify-between gap-3 lg:justify-end">
                <button
                  type="button"
                  className="relative inline-flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-600 transition hover:bg-slate-200"
                >
                  <Bell className="h-5 w-5" />
                  <span className="absolute right-3 top-3 h-2.5 w-2.5 rounded-full bg-red-500" />
                </button>

                <div className="flex items-center gap-3 rounded-full border border-slate-200 bg-white px-3 py-2">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-600 text-sm font-semibold text-white">AD</div>
                  <div className="hidden text-left sm:block">
                    <p className="text-sm font-semibold text-slate-800">Admin Damkar</p>
                    <p className="text-xs text-slate-500">Pusat Kendali Spark Trace</p>
                  </div>
                </div>
              </div>
            </div>
          </header>

          <Outlet />
        </main>
      </div>
    </div>
  )
}
