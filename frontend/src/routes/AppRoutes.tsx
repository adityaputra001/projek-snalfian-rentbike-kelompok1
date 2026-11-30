import { Navigate, Route, Routes } from 'react-router-dom'
import { MainLayout } from '@/components/layout/MainLayout'
import { CatalogDetailPage } from '@/pages/CatalogDetailPage'
import { CatalogFormPage } from '@/pages/CatalogFormPage'
import { Dashboard } from '@/pages/Dashboard'
import { Information } from '@/pages/Information'
import { Location } from '@/pages/Location'
import { Motor } from '@/pages/Motor'
import { AdminProvider } from '@/auth/AdminProvider'
import { RequireAdmin } from '@/auth/RequireAdmin'
import { AdminLogin } from '@/pages/AdminLogin'
import { ManageCatalog } from '@/pages/ManageCatalog'

export function AppRoutes() {
  return (
    <AdminProvider>
    <Routes>
      <Route element={<MainLayout />}>
        <Route index element={<Dashboard />} />
        <Route path="motor" element={<Motor />} />
        <Route path="motor/:id" element={<CatalogDetailPage />} />
        <Route element={<RequireAdmin />}>
          <Route path="motor/manage" element={<ManageCatalog />} />
          <Route path="motor/new" element={<CatalogFormPage />} />
          <Route path="motor/:id/edit" element={<CatalogFormPage />} />
        </Route>
        <Route path="admin/login" element={<AdminLogin />} />
        <Route path="admin/password" element={<AdminLogin passwordChange />} />
        <Route path="availability" element={<Navigate to="/motor" replace />} />
        <Route path="booking" element={<Navigate to="/motor" replace />} />
        <Route path="booking-status" element={<Navigate to="/motor" replace />} />
        <Route path="location" element={<Location />} />
        <Route path="information" element={<Information />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    </AdminProvider>
  )
}
