import { useLanguage } from '@/i18n/languageContext'
import { useState } from 'react'
import type { FormEvent } from 'react'
import { Bike, CalendarDays, Info, MapPin, Menu, Search, X } from 'lucide-react'
import { NavLink, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { LanguageSelector } from './LanguageSelector'

const navigationItems = [
  { label: 'Beranda', path: '/' },
  { label: 'Motor', path: '/motor' },
  { label: 'Lokasi', path: '/location' },
  { label: 'Informasi', path: '/information' },
]

export function CustomerNavbar() {
  const { t } = useLanguage()
  const navigate = useNavigate()
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [keyword, setKeyword] = useState('')

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const searchKeyword = keyword.trim()

    navigate(
      searchKeyword
        ? `/motor?search=${encodeURIComponent(searchKeyword)}`
        : '/motor',
    )
    setIsMenuOpen(false)
  }

  return (
    <header className="sticky top-0 z-30 border-b border-neutral-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-20 w-full max-w-7xl items-center gap-2 px-4 sm:gap-4 sm:px-6 lg:px-8">
        <NavLink to="/" className="flex min-w-fit items-center gap-3">
          <div className="hidden size-10 place-items-center rounded-lg bg-[#0a0a0a] text-white min-[400px]:grid">
            <Bike className="size-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.24em] text-[#0a0a0a]">
              Snalfiann
            </p>
            <p className="text-xs font-semibold uppercase tracking-[0.32em] text-[#22c55e]">
              Rentbike
            </p>
          </div>
        </NavLink>

        <nav className="hidden shrink-0 items-center gap-1 xl:flex">
          {navigationItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              className={({ isActive }) =>
                cn(
                  'rounded-lg px-3 py-2 text-sm font-medium text-neutral-600 transition hover:bg-neutral-100 hover:text-[#0a0a0a]',
                  isActive && 'bg-[#0a0a0a] text-white hover:bg-[#0a0a0a] hover:text-white',
                )
              }
            >
              {t(item.label)}
            </NavLink>
          ))}
        </nav>

        <form
          className="ml-auto hidden h-10 min-w-0 max-w-48 flex-1 items-center gap-2 rounded-lg border border-neutral-200 bg-[#f5f5f5] px-3 xl:flex"
          onSubmit={submitSearch}
        >
          <Search className="size-4 text-neutral-400" aria-hidden="true" />
          <input
            type="search"
            value={keyword}
            placeholder={t("Cari motor")}
            className="h-full min-w-0 flex-1 bg-transparent text-sm text-[#0a0a0a] outline-none placeholder:text-neutral-400"
            onChange={(event) => setKeyword(event.target.value)}
          />
        </form>

        <Button
          type="button"
          className="hidden h-10 shrink-0 bg-[#22c55e] text-[#0a0a0a] hover:bg-[#16a34a] 2xl:inline-flex"
          onClick={() => navigate('/motor')}
        >
          <CalendarDays className="size-4" aria-hidden="true" />
          {t("Mulai Rental")}
        </Button>

        <div className="ml-auto xl:ml-0">
          <LanguageSelector />
        </div>

        <Button
          type="button"
          variant="outline"
          size="icon"
          className="shrink-0 border-neutral-200 bg-white xl:hidden"
          aria-label={t(isMenuOpen ? 'Close menu' : 'Open menu')}
          aria-expanded={isMenuOpen}
          aria-controls="customer-mobile-menu"
          onClick={() => setIsMenuOpen((current) => !current)}
        >
          {isMenuOpen ? (
            <X className="size-4" aria-hidden="true" />
          ) : (
            <Menu className="size-4" aria-hidden="true" />
          )}
        </Button>
      </div>

      {isMenuOpen ? (
        <div id="customer-mobile-menu" className="border-t border-neutral-200 bg-white px-4 py-4 shadow-sm xl:hidden">
          <form className="mb-3 flex h-10 items-center gap-2 rounded-lg border border-neutral-200 bg-[#f5f5f5] px-3" onSubmit={submitSearch}>
            <Search className="size-4 text-neutral-400" aria-hidden="true" />
            <input
              type="search"
              value={keyword}
              placeholder={t("Cari motor")}
              className="h-full min-w-0 flex-1 bg-transparent text-sm text-[#0a0a0a] outline-none placeholder:text-neutral-400"
              onChange={(event) => setKeyword(event.target.value)}
            />
          </form>
          <nav className="grid gap-1">
            {navigationItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                className={({ isActive }) =>
                  cn(
                    'rounded-lg px-3 py-2 text-sm font-medium text-neutral-600 transition hover:bg-neutral-100 hover:text-[#0a0a0a]',
                    isActive && 'bg-[#0a0a0a] text-white hover:bg-[#0a0a0a] hover:text-white',
                  )
                }
                onClick={() => setIsMenuOpen(false)}
              >
                {t(item.label)}
              </NavLink>
            ))}
          </nav>
        </div>
      ) : null}
    </header>
  )
}

export function CustomerFooter() {
  const { t } = useLanguage()
  return (
    <footer className="border-t border-neutral-200 bg-white">
      <div className="mx-auto grid w-full max-w-7xl gap-4 px-4 py-8 text-sm text-neutral-500 sm:px-6 lg:grid-cols-[1fr_auto_auto] lg:px-8">
        <div>
          <p className="font-semibold uppercase tracking-[0.2em] text-[#0a0a0a]">
            Snalfiann Rentbike
          </p>
          <p className="mt-2">{t("Rental motor customer website.")}</p>
        </div>
        <div className="flex items-center gap-2">
          <MapPin className="size-4 text-[#15803d]" aria-hidden="true" />
          <span>Jakarta - Tangerang</span>
        </div>
        <div className="flex items-center gap-2">
          <Info className="size-4 text-[#15803d]" aria-hidden="true" />
          <span>{t("Catalog kendaraan aktif")}</span>
        </div>
      </div>
    </footer>
  )
}
