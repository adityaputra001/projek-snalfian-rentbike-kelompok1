import { useLanguage } from '@/i18n/languageContext'
import { useEffect, useRef, useState } from 'react'
import { Bike, Menu, X } from 'lucide-react'
import { NavLink, Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { LanguageSelector } from './LanguageSelector'
import { rentalInformation } from '@/data/rentalInformation'

const navigationItems = [
  { label: 'Beranda', path: '/' },
  { label: 'Motor', path: '/motor' },
  { label: 'Lokasi', path: '/location' },
  { label: 'Informasi', path: '/information' },
]

export function CustomerNavbar() {
  const { t } = useLanguage()
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const menuButton = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!isMenuOpen) return
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsMenuOpen(false)
        menuButton.current?.focus()
      }
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [isMenuOpen])

  const navStyle = (active: boolean) => cn('inline-flex min-h-11 items-center rounded-lg px-3 text-sm font-medium transition-colors hover:bg-neutral-100', active ? 'bg-neutral-950 font-semibold text-white hover:bg-neutral-800' : 'text-neutral-600')

  return (
    <header className="sticky top-0 z-30 border-b border-neutral-200 bg-white">
      <div className="mx-auto flex h-[72px] max-w-7xl items-center gap-2 px-4 sm:gap-3 sm:px-6 lg:gap-7 lg:px-8">
        <NavLink to="/" onClick={() => setIsMenuOpen(false)} className="mr-auto flex min-h-11 shrink-0 items-center gap-2.5">
          <span className="hidden size-10 items-center justify-center rounded-lg bg-neutral-950 text-white sm:inline-flex"><Bike className="size-5" aria-hidden="true" /></span>
          <span><span className="block text-sm font-bold tracking-[0.14em]">SNALFIANN</span><span className="block text-xs font-semibold tracking-[0.18em] text-[#166534]">RENTBIKE</span></span>
        </NavLink>
        <nav aria-label={t('Main navigation')} className="hidden items-center gap-1 lg:flex">
          {navigationItems.map(item => <NavLink key={item.path} to={item.path} end={item.path === '/'} className={({ isActive }) => navStyle(isActive)}>{t(item.label)}</NavLink>)}
        </nav>
        <LanguageSelector />
        <Button ref={menuButton} variant="outline" className="h-11 flex-col gap-0 px-2 min-[360px]:flex-row min-[360px]:gap-2 min-[360px]:px-3 lg:hidden" aria-label={t(isMenuOpen ? 'Close menu' : 'Open menu')} aria-expanded={isMenuOpen} aria-controls="customer-mobile-menu" onClick={() => setIsMenuOpen(value => !value)}>{isMenuOpen ? <X className="size-4" aria-hidden="true" /> : <Menu className="size-4" aria-hidden="true" />}<span className="text-[10px] min-[360px]:text-sm">{t('Menu')}</span></Button>
      </div>
      {isMenuOpen ? <nav id="customer-mobile-menu" aria-label={t('Main navigation')} className="grid gap-1 border-t border-neutral-200 bg-white px-4 py-3 lg:hidden">{navigationItems.map(item => <NavLink key={item.path} to={item.path} end={item.path === '/'} className={({ isActive }) => navStyle(isActive)} onClick={() => setIsMenuOpen(false)}>{t(item.label)}</NavLink>)}</nav> : null}
    </header>
  )
}

export function CustomerFooter() {
  const { t } = useLanguage()
  return (
    <footer className="border-t border-neutral-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col justify-between gap-5 px-4 py-8 text-sm sm:px-6 md:flex-row md:items-center lg:px-8">
        <div><p className="font-semibold">Snalfiann Rentbike</p><p className="mt-1 text-neutral-600">{t('Rental motor customer website.')}</p></div>
        <div className="flex flex-wrap gap-x-6 gap-y-2 text-neutral-600"><Link to="/location" className="inline-flex min-h-11 items-center underline-offset-4 hover:underline">{rentalInformation.serviceArea}</Link><a href={rentalInformation.whatsappUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center font-medium text-[#166534] underline-offset-4 hover:underline">WhatsApp {rentalInformation.phone}</a><Link to="/admin/login" className="inline-flex min-h-11 items-center underline-offset-4 hover:underline">{t('Admin login')}</Link></div>
      </div>
    </footer>
  )
}
