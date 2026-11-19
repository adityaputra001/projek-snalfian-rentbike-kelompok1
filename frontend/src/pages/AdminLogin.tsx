import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAdmin } from '@/auth/adminContext'
import { useLanguage } from '@/i18n/languageContext'
import { Button } from '@/components/ui/button'

export function AdminLogin({ passwordChange = false }: { passwordChange?: boolean }) {
  const { user, loading, login, changePassword } = useAdmin()
  const { t } = useLanguage()
  const navigate = useNavigate()
  const location = useLocation()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const requested = location.state?.returnTo
  const returnTo = typeof requested === 'string' && /^\/motor(?:\/|$)/.test(requested) ? requested : '/motor'

  if (loading) return <div role="status" className="py-10"><h1 className="text-xl font-semibold">{t('Checking admin access')}</h1></div>
  if (!passwordChange && user) return <Navigate to={user.mustChangePassword ? '/admin/password' : returnTo} replace />
  if (passwordChange && !user) return <Navigate to="/admin/login" replace />

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    if (passwordChange && newPassword !== confirmation) { setError('Passwords do not match'); return }
    setBusy(true)
    try {
      if (passwordChange) {
        await changePassword(password, newPassword)
        navigate('/motor', { replace: true })
      } else {
        await login(username, password)
      }
      setPassword('')
      setNewPassword('')
      setConfirmation('')
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Admin request failed')
    } finally { setBusy(false) }
  }

  return (
    <section className="mx-auto max-w-lg rounded-xl border border-neutral-200 bg-white p-6 sm:p-8">
      <h1 className="text-2xl font-semibold tracking-tight">{t(passwordChange ? 'Change admin password' : 'Admin login')}</h1>
      <p className="mt-3 text-sm leading-6 text-neutral-600">{t(passwordChange ? 'Admin password instructions' : 'Admin login instructions')}</p>
      <form onSubmit={submit} className="mt-6 space-y-5">
        {!passwordChange ? <label className="block space-y-2"><span className="text-sm font-semibold">{t('Username')}</span><input name="username" autoComplete="username" required maxLength={80} value={username} onChange={event => setUsername(event.target.value)} className="h-12 w-full rounded-lg border border-neutral-500 px-3" /></label> : null}
        <label className="block space-y-2"><span className="text-sm font-semibold">{t(passwordChange ? 'Current password' : 'Password')}</span><input name="password" type="password" autoComplete="current-password" required maxLength={256} value={password} onChange={event => setPassword(event.target.value)} className="h-12 w-full rounded-lg border border-neutral-500 px-3" /></label>
        {passwordChange ? <>
          <label className="block space-y-2"><span className="text-sm font-semibold">{t('New password')}</span><input name="newPassword" type="password" autoComplete="new-password" required minLength={12} maxLength={256} value={newPassword} onChange={event => setNewPassword(event.target.value)} className="h-12 w-full rounded-lg border border-neutral-500 px-3" /></label>
          <label className="block space-y-2"><span className="text-sm font-semibold">{t('Confirm new password')}</span><input name="confirmation" type="password" autoComplete="new-password" required minLength={12} maxLength={256} value={confirmation} onChange={event => setConfirmation(event.target.value)} className="h-12 w-full rounded-lg border border-neutral-500 px-3" /></label>
        </> : null}
        {error ? <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{t(error)}</p> : null}
        <Button type="submit" disabled={busy} className="w-full">{t(busy ? 'Please wait' : passwordChange ? 'Save new password' : 'Sign in')}</Button>
      </form>
      <Link to="/motor" className="mt-4 inline-flex min-h-11 items-center text-sm font-medium underline underline-offset-4">{t('Back to Catalog')}</Link>
    </section>
  )
}
