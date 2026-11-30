import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAdmin } from './adminContext'
import { useLanguage } from '@/i18n/languageContext'
import { Button } from '@/components/ui/button'
import { AdminAccessSkeleton } from './AdminAccessSkeleton'

export function RequireAdmin() {
  const { user, loading, error, refresh } = useAdmin()
  const { t } = useLanguage()
  const location = useLocation()
  if (loading) return <AdminAccessSkeleton />
  if (error) return <div role="alert" className="space-y-4 py-10"><h1 className="text-xl font-semibold">{t(error)}</h1><Button onClick={() => void refresh()}>{t('Retry')}</Button></div>
  if (!user) return <Navigate to="/admin/login" replace state={{ returnTo: location.pathname }} />
  if (user.mustChangePassword) return <Navigate to="/admin/password" replace />
  return <Outlet />
}
