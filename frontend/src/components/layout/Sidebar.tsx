import { useLanguage } from '@/i18n/languageContext'
import {
  Bike,
  Gauge,
  Info,
  MapPin,
} from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { cn } from '@/lib/utils'

const navigationItems = [
  { label: 'Dashboard', path: '/', icon: Gauge },
  { label: 'Motor', path: '/motor', icon: Bike },
  { label: 'Lokasi', path: '/location', icon: MapPin },
  { label: 'Informasi', path: '/information', icon: Info },
]

export function Sidebar() {
  const { t } = useLanguage()
  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col bg-[#0a0a0a] text-white lg:flex">
      <div className="flex h-20 items-center gap-3 px-5">
        <div className="grid size-10 place-items-center rounded-lg bg-white text-[#0a0a0a]">
          <Bike className="size-5" aria-hidden="true" />
        </div>
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.24em]">
            Snalfiann
          </p>
          <p className="text-xs font-semibold uppercase tracking-[0.32em] text-[#22c55e]">
            Rentbike
          </p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-5">
        {navigationItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/'}
            className={({ isActive }) =>
              cn(
                'flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium text-neutral-300 transition hover:bg-white/10 hover:text-white',
                isActive && 'bg-[#22c55e] text-[#0a0a0a] hover:bg-[#22c55e] hover:text-[#0a0a0a]',
              )
            }
          >
            <item.icon className="size-4" aria-hidden="true" />
            {t(item.label)}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-white/10 p-5 text-xs text-neutral-400">
        <p className="font-semibold text-white">{t("Rental Motor")}</p>
        <p className="mt-2">{t("Frontend visual prototype")}</p>
      </div>
    </aside>
  )
}
