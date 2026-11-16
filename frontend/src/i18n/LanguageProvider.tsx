import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { translate } from './messages'
import type { Language } from './messages'
import { LanguageContext } from './languageContext'

const storageKey = 'snalfian-language'

function initialLanguage(): Language {
  try {
    return localStorage.getItem(storageKey) === 'en' ? 'en' : 'id'
  } catch {
    return 'id'
  }
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, updateLanguage] = useState<Language>(initialLanguage)
  const setLanguage = useCallback((next: Language) => {
    updateLanguage(next)
    try { localStorage.setItem(storageKey, next) } catch { /* Language still works when storage is blocked. */ }
  }, [])
  const t = useCallback((message: string, params?: Record<string, string | number>) => translate(message, language, params), [language])
  useEffect(() => {
    document.documentElement.lang = language
    document.title = language === 'id' ? 'Snalfiann Rentbike | Sewa Motor' : 'Snalfiann Rentbike | Motorcycle Rental'
  }, [language])
  const value = useMemo(() => ({ language, setLanguage, t }), [language, setLanguage, t])
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

