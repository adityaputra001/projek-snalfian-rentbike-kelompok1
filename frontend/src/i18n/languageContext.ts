import { createContext, useContext } from 'react'
import type { Language } from './messages'

export type LanguageContextValue = {
  language: Language
  setLanguage: (language: Language) => void
  t: (message: string, params?: Record<string, string | number>) => string
}
export const LanguageContext = createContext<LanguageContextValue | null>(null)

export function useLanguage() {
  const context = useContext(LanguageContext)
  if (!context) throw new Error('useLanguage must be used inside LanguageProvider')
  return context
}
