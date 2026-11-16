import { Navigate, Route, Routes } from 'react-router-dom'
import { MainLayout } from '@/components/layout/MainLayout'
import { CatalogDetailPage } from '@/pages/CatalogDetailPage'
import { CatalogFormPage } from '@/pages/CatalogFormPage'
import { Dashboard } from '@/pages/Dashboard'
import { Information } from '@/pages/Information'
import { Location } from '@/pages/Location'
import { Motor } from '@/pages/Motor'

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route index element={<Dashboard />} />
        <Route path="motor" element={<Motor />} />
        <Route path="motor/:id" element={<CatalogDetailPage />} />
        <Route path="motor/new" element={<CatalogFormPage />} />
        <Route path="motor/:id/edit" element={<CatalogFormPage />} />
        <Route path="availability" element={<Navigate to="/motor" replace />} />
        <Route path="booking" element={<Navigate to="/motor" replace />} />
        <Route path="booking-status" element={<Navigate to="/motor" replace />} />
        <Route path="location" element={<Location />} />
        <Route path="information" element={<Information />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
