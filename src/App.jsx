import { Routes, Route } from 'react-router-dom'
import MainLayout from './layouts/MainLayout'
import Dashboard from './pages/Dashboard'
import PetaRisiko from './pages/PetaRisiko'
import Peringatan from './pages/Peringatan'
import Pengaturan from './pages/Pengaturan'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<MainLayout />}>
        <Route index element={<Dashboard />} />
        <Route path="peta" element={<PetaRisiko />} />
        <Route path="peringatan" element={<Peringatan />} />
        <Route path="pengaturan" element={<Pengaturan />} />
      </Route>
    </Routes>
  )
}
