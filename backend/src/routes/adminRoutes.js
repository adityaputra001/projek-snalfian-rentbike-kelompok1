const express = require('express')
const { randomBytes, createHash } = require('node:crypto')
const prisma = require('../lib/prisma')
const { hashPassword, verifyPassword } = require('../lib/adminPasswords')
const { cookieName, cookieOptions, readToken, tokenHash, newSession, setSessionCookie, requireTrustedRequest, requireSession } = require('../middleware/adminAuth')

const router = express.Router()
const dummyHash = hashPassword(randomBytes(32).toString('hex'))
const publicUser = user => ({ username: user.username, mustChangePassword: user.mustChangePassword })
router.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next() })

router.get('/me', requireSession, (req, res) => res.json({ status: 'success', data: publicUser(req.admin) }))

router.post('/login', requireTrustedRequest, async (req, res) => {
  const { username, password } = req.body || {}
  if (typeof username !== 'string' || typeof password !== 'string' || username.length > 80 || !password || password.length > 256) {
    return res.status(400).json({ status: 'error', message: 'Enter username and password' })
  }
  const now = new Date()
  const key = createHash('sha256').update(req.ip).digest('hex')
  await prisma.adminLoginThrottle.deleteMany({ where: { expiresAt: { lte: now } } })
  const attempt = await prisma.adminLoginThrottle.upsert({ where: { key }, create: { key, attempts: 1, expiresAt: new Date(Date.now() + 15 * 60 * 1000) }, update: { attempts: { increment: 1 } } })
  if (attempt.attempts > 10) {
    res.set('Retry-After', String(Math.max(1, Math.ceil((attempt.expiresAt - now) / 1000))))
    return res.status(429).json({ status: 'error', message: 'Too many login attempts. Try again later.' })
  }
  const user = await prisma.adminUser.findUnique({ where: { username: username.trim().toLowerCase() } })
  const valid = await verifyPassword(password, user?.passwordHash || await dummyHash)
  if (!user || !valid) return res.status(401).json({ status: 'error', message: 'Incorrect username or password' })
  const session = newSession(user.id)
  const oldToken = readToken(req)
  await prisma.$transaction([
    prisma.adminSession.deleteMany({ where: { OR: [{ expiresAt: { lte: now } }, ...(oldToken ? [{ tokenHash: tokenHash(oldToken) }] : [])] } }),
    prisma.adminSession.create({ data: session.data }),
    prisma.adminLoginThrottle.deleteMany({ where: { key } }),
  ])
  setSessionCookie(res, session.token)
  res.json({ status: 'success', data: publicUser(user) })
})

router.post('/logout', requireTrustedRequest, async (req, res) => {
  const token = readToken(req)
  if (token) await prisma.adminSession.deleteMany({ where: { tokenHash: tokenHash(token) } })
  res.clearCookie(cookieName, cookieOptions)
  res.json({ status: 'success' })
})

router.post('/password', requireTrustedRequest, requireSession, async (req, res) => {
  const { currentPassword, newPassword } = req.body || {}
  if (typeof newPassword !== 'string' || newPassword.length < 12 || newPassword.length > 256 || newPassword === currentPassword) {
    return res.status(400).json({ status: 'error', message: 'Use a different password with 12 to 256 characters' })
  }
  if (!await verifyPassword(currentPassword, req.admin.passwordHash)) return res.status(401).json({ status: 'error', message: 'Current password is incorrect' })
  const passwordHash = await hashPassword(newPassword)
  const session = newSession(req.admin.id)
  await prisma.$transaction([
    prisma.adminUser.update({ where: { id: req.admin.id }, data: { passwordHash, mustChangePassword: false } }),
    prisma.adminSession.deleteMany({ where: { userId: req.admin.id } }),
    prisma.adminSession.create({ data: session.data }),
  ])
  setSessionCookie(res, session.token)
  res.json({ status: 'success', data: publicUser({ ...req.admin, mustChangePassword: false }) })
})

module.exports = router
