import { Languages } from 'lucide-react'
import { useLanguage } from '@/i18n/languageContext'

export function LanguageSelector() {
  const { language, setLanguage, t } = useLanguage()
  return (
    <label className="flex h-10 shrink-0 items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-2 text-neutral-600">
      <Languages className="size-4" aria-hidden="true" />
      <span className="sr-only">{t('Language')}</span>
      <select
        value={language}
        onChange={event => setLanguage(event.target.value === 'en' ? 'en' : 'id')}
        className="h-full min-w-0 cursor-pointer bg-transparent text-xs font-semibold text-neutral-800 outline-none focus-visible:ring-2 focus-visible:ring-green-500"
      >
        <option value="id" lang="id">Indonesia</option>
        <option value="en" lang="en">English</option>
      </select>
    </label>
  )
}
