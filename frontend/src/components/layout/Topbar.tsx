import { useLanguage } from '@/i18n/languageContext'
import { Bell, PanelLeft, Search } from 'lucide-react'
import { useLocation } from 'react-router-dom'
import { Button } from '@/components/ui/button'

const pageTitles: Record<string, string> = {
  '/': 'Dashboard',
  '/motor': 'Motor',
  '/location': 'Lokasi',
  '/information': 'Informasi',
}

export function Topbar() {
  const { t } = useLanguage()
  const location = useLocation()
  const title = pageTitles[location.pathname] || 'SNALFIANN RENTBIKE'

  return (
    <header className="sticky top-0 z-20 border-b border-neutral-200 bg-white/95 backdrop-blur">
      <div className="flex h-20 items-center gap-4 px-4 sm:px-6 lg:px-8">
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="hidden border-neutral-200 bg-white lg:inline-flex"
        >
          <PanelLeft className="size-4" aria-hidden="true" />
        </Button>
        <h1 className="text-2xl font-semibold tracking-normal text-[#0a0a0a]">
          {t(title)}
        </h1>
        <div className="ml-auto hidden h-10 w-full max-w-sm items-center gap-2 rounded-lg border border-neutral-200 bg-[#f5f5f5] px-3 text-neutral-400 md:flex">
          <Search className="size-4" aria-hidden="true" />
          <span className="text-sm">{t("Search")}</span>
        </div>
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="border-neutral-200 bg-white"
        >
          <Bell className="size-4" aria-hidden="true" />
        </Button>
        <div className="grid size-10 place-items-center rounded-lg bg-[#0a0a0a] text-sm font-bold text-white">
          SR
        </div>
      </div>
    </header>
  )
}
