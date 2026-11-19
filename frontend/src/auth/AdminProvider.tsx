import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { adminAction, getAdminSession } from '@/services/adminApi'
import type { AdminUser } from '@/services/adminApi'
import { AdminContext } from './adminContext'

export function AdminProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AdminUser | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const revision = useRef(0)
  const refresh = useCallback(async () => {
    const request = ++revision.current
    try {
      const session = await getAdminSession()
      if (request !== revision.current) return
      setUser(session)
      setError('')
    } catch {
      if (request !== revision.current) return
      setUser(null)
      setError('Unable to verify admin session')
    } finally {
      if (request === revision.current) setLoading(false)
    }
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    const request = ++revision.current
    getAdminSession(controller.signal).then(value => {
      if (!controller.signal.aborted && request === revision.current) { setUser(value); setLoading(false) }
    }).catch(() => {
      if (!controller.signal.aborted && request === revision.current) { setError('Unable to verify admin session'); setLoading(false) }
    })
    const expire = () => { revision.current++; setUser(null); setError('') }
    const onFocus = () => { void refresh() }
    window.addEventListener('admin-session-expired', expire)
    window.addEventListener('focus', onFocus)
    return () => {
      controller.abort()
      window.removeEventListener('admin-session-expired', expire)
      window.removeEventListener('focus', onFocus)
    }
  }, [refresh])

  const login = useCallback(async (username: string, password: string) => {
    const session = await adminAction('login', { username, password })
    revision.current++
    setUser(session)
    setError('')
  }, [])
  const logout = useCallback(async () => {
    await adminAction('logout')
    revision.current++
    setUser(null)
  }, [])
  const changePassword = useCallback(async (currentPassword: string, newPassword: string) => {
    const session = await adminAction('password', { currentPassword, newPassword })
    revision.current++
    setUser(session)
  }, [])
  const value = useMemo(() => ({ user, loading, error, refresh, login, logout, changePassword }), [user, loading, error, refresh, login, logout, changePassword])
  return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>
}
