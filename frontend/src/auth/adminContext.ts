import { createContext, useContext } from 'react'
import type { AdminUser } from '@/services/adminApi'

export type AdminState = {
  user: AdminUser | null
  loading: boolean
  error: string
  refresh: () => Promise<void>
  login: (username: string, password: string) => Promise<void>
  logout: () => Promise<void>
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>
}

export const AdminContext = createContext<AdminState | null>(null)
export function useAdmin() {
  const context = useContext(AdminContext)
  if (!context) throw new Error('AdminProvider is required')
  return context
}
