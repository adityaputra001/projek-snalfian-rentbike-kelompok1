const { createHash, randomBytes } = require('node:crypto')
const prisma = require('../lib/prisma')

const SESSION_MS = 8 * 60 * 60 * 1000
const cookieName = process.env.NODE_ENV === 'production' ? '__Secure-snalfiann_admin' : 'snalfiann_admin'
const cookieOptions = { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'strict', path: '/api' }
const allowedOrigins = new Set((process.env.FRONTEND_ORIGIN || 'http://localhost:5173').split(',').map(value => value.trim()).filter(Boolean))
const tokenHash = token => createHash('sha256').update(token).digest('hex')

function readToken(req) {
  const value = (req.headers.cookie || '').split(';').map(value => value.trim()).find(value => value.startsWith(`${cookieName}=`))?.slice(cookieName.length + 1)
  return value && /^[A-Za-z0-9_-]{43}$/.test(value) ? value : null
}

function requireTrustedRequest(req, res, next) {
  const origin = req.get('Origin')
  if (req.get('X-Requested-With') !== 'Snalfiann-Admin' || (origin && !allowedOrigins.has(origin))) {
    return res.status(403).json({ status: 'error', message: 'Request origin not allowed' })
  }
  next()
}

async function requireSession(req, res, next) {
  const token = readToken(req)
  const session = token ? await prisma.adminSession.findUnique({ where: { tokenHash: tokenHash(token) }, include: { user: true } }) : null
  if (!session || session.expiresAt <= new Date()) {
    return res.status(401).json({ status: 'error', message: 'Admin login required' })
  }
  req.admin = session.user
  req.adminSession = session
  next()
}

function requirePasswordChanged(req, res, next) {
  if (req.admin.mustChangePassword) return res.status(403).json({ status: 'error', message: 'Change your initial password first' })
  next()
}

function newSession(userId) {
  const token = randomBytes(32).toString('base64url')
  return { token, data: { tokenHash: tokenHash(token), userId, expiresAt: new Date(Date.now() + SESSION_MS) } }
}

function setSessionCookie(res, token) {
  res.cookie(cookieName, token, { ...cookieOptions, maxAge: SESSION_MS })
}

module.exports = { allowedOrigins, cookieName, cookieOptions, readToken, tokenHash, newSession, setSessionCookie, requireTrustedRequest, requireSession, requirePasswordChanged }
