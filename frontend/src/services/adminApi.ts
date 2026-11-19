export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'
export type AdminUser = { username: string; mustChangePassword: boolean }

export async function adminFetch(path: string, options: RequestInit) {
  const headers = new Headers(options.headers)
  headers.set('X-Requested-With', 'Snalfiann-Admin')
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    credentials: 'include',
    headers,
  })
  if (response.status === 401) window.dispatchEvent(new Event('admin-session-expired'))
  return response
}

export async function getAdminSession(signal?: AbortSignal): Promise<AdminUser | null> {
  const response = await fetch(`${API_BASE_URL}/api/admin/me`, { signal, credentials: 'include', cache: 'no-store' })
  if (response.status === 401) return null
  if (!response.ok) throw new Error('Unable to verify admin session')
  const result = await response.json()
  return result.data
}

export async function adminAction(action: 'login' | 'logout' | 'password', data = {}): Promise<AdminUser | null> {
  const response = await fetch(`${API_BASE_URL}/api/admin/${action}`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'Snalfiann-Admin' },
    body: JSON.stringify(data),
  })
  const result = await response.json()
  if (!response.ok) throw new Error(result.message || 'Admin request failed')
  return result.data || null
}
