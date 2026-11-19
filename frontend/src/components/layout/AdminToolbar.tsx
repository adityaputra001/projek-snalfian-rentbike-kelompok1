import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAdmin } from '@/auth/adminContext'
import { useLanguage } from '@/i18n/languageContext'
import { Button } from '@/components/ui/button'

export function AdminToolbar() {
  const { user, logout } = useAdmin()
  const { t } = useLanguage()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  if (!user) return null

  async function signOut() {
    setBusy(true)
    setError('')
    try { await logout() } catch { setError('Unable to sign out. Try again.') } finally { setBusy(false) }
  }

  return (
    <aside aria-label={t('Admin area')} className="border-b border-neutral-200 bg-neutral-950 text-white">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-5 gap-y-1 px-4 py-2 text-sm sm:px-6 lg:px-8">
        <p className="mr-auto font-semibold">{t('Admin mode')} · {user.username}</p>
        <Link to="/admin/password" className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-green-200">{t('Change admin password')}</Link>
        <Button variant="outline" className="border-neutral-500 bg-neutral-950 text-white hover:bg-neutral-800 hover:text-white" disabled={busy} onClick={() => void signOut()}>{t(busy ? 'Please wait' : 'Sign out')}</Button>
        {error ? <p role="alert" className="w-full text-red-200">{t(error)}</p> : null}
      </div>
    </aside>
  )
}
