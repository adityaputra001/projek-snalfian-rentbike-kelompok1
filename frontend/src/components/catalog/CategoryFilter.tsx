import { useId } from 'react'
import { Combobox } from '@base-ui/react/combobox'
import { Check, ChevronsUpDown, Search } from 'lucide-react'
import { useLanguage } from '@/i18n/languageContext'

type CategoryFilterProps = {
  categories: string[]
  value: string
  onChange: (value: string) => void
  disabled?: boolean
}

export function CategoryFilter({ categories, value, onChange, disabled }: CategoryFilterProps) {
  const { t } = useLanguage()
  const id = useId()
  const items = [{ value: 'ALL', label: t('All categories') }, ...categories.map(category => ({ value: category, label: category }))]
  const selected = items.find(item => item.value === value) || items[0]

  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-2 block text-sm font-semibold">{t('Category')}</label>
      <Combobox.Root items={items} value={selected} onValueChange={item => onChange(item?.value || 'ALL')} isItemEqualToValue={(item, current) => item.value === current.value} disabled={disabled}>
        <Combobox.Trigger id={id} className="flex h-12 w-full min-w-0 items-center justify-between gap-3 rounded-lg border border-neutral-500 bg-white px-3 text-left text-base disabled:opacity-60">
          <span className="truncate"><Combobox.Value /></span>
          <ChevronsUpDown className="size-4 shrink-0 text-neutral-600" aria-hidden="true" />
        </Combobox.Trigger>
        <Combobox.Portal>
          <Combobox.Positioner sideOffset={8} align="start" className="z-50 max-w-[calc(100vw-2rem)]">
            <Combobox.Popup className="flex max-h-[min(24rem,var(--available-height,24rem))] w-[var(--anchor-width)] min-w-60 max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-xl border border-neutral-400 bg-white text-neutral-950 shadow-lg">
              <div className="relative shrink-0 border-b border-neutral-200 p-2">
                <Search className="pointer-events-none absolute left-5 top-1/2 size-4 -translate-y-1/2 text-neutral-600" aria-hidden="true" />
                <Combobox.Input aria-label={t('Search categories')} placeholder={t('Search categories')} className="h-11 w-full rounded-md border border-neutral-500 bg-white pl-9 pr-3 text-base" />
              </div>
              <Combobox.Empty className="px-4 py-5 text-sm text-neutral-600 empty:hidden">{t('No matching categories')}</Combobox.Empty>
              <Combobox.List className="max-h-64 min-h-0 overflow-y-auto overscroll-contain p-1">
                {(item: { value: string; label: string }) => (
                  <Combobox.Item key={item.value} value={item} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-md px-3 py-2 text-sm data-highlighted:bg-neutral-100 data-selected:font-semibold">
                    <span className="min-w-0 flex-1 break-words">{item.label}</span>
                    <Combobox.ItemIndicator><Check className="size-4 shrink-0 text-[#166534]" aria-hidden="true" /></Combobox.ItemIndicator>
                  </Combobox.Item>
                )}
              </Combobox.List>
            </Combobox.Popup>
          </Combobox.Positioner>
        </Combobox.Portal>
      </Combobox.Root>
    </div>
  )
}
