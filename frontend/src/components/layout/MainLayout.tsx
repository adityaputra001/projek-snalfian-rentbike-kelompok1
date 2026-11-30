import { Outlet } from 'react-router-dom'
import { useLocation } from 'react-router-dom'
import { useLanguage } from '@/i18n/languageContext'
import { useEffect } from 'react'
import { AdminToolbar } from './AdminToolbar'
import {
  CustomerFooter,
  CustomerNavbar,
} from '@/components/layout/CustomerNavbar'

export function MainLayout() {
  const { t, language } = useLanguage()
  const location = useLocation()

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [location.pathname])

  useEffect(() => {
    const path = location.pathname
    const title = path === '/' ? 'Beranda' : path === '/motor' ? 'Available units' : path === '/motor/new' ? 'New Motorcycle Catalog' : path.endsWith('/edit') ? 'Edit Motorcycle Catalog' : path.startsWith('/motor/') ? 'Vehicle Detail' : path === '/location' ? 'Lokasi' : 'Informasi'
    const adminTitle = path === '/motor/manage' ? 'Manage all units' : path === '/admin/login' ? 'Admin login' : path === '/admin/password' ? 'Change admin password' : title
    document.title = `${t(adminTitle)} | Snalfiann Rentbike`
  }, [location.pathname, language, t])

  return (
    <div className="flex min-h-screen flex-col bg-neutral-200">
      <a href="#main-content" className="sr-only z-50 rounded-lg bg-white px-4 py-3 font-semibold text-[#166534] focus:not-sr-only focus:fixed focus:left-4 focus:top-4">{t('Skip to content')}</a>
      <CustomerNavbar />
      <AdminToolbar />
      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto w-full max-w-7xl flex-1 px-3 py-4 sm:px-6 sm:py-6 lg:px-8"
      >
        <div className="min-w-0 rounded-2xl border border-neutral-300 bg-neutral-50 p-3 sm:p-6 lg:p-8">
          <Outlet />
        </div>
      </main>
      <CustomerFooter />
    </div>
  )
}
