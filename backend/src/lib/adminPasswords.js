const { randomBytes, scrypt, timingSafeEqual } = require('node:crypto')
const { promisify } = require('node:util')
const derive = promisify(scrypt)
const options = { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 }

async function hashPassword(password) {
  const salt = randomBytes(16).toString('hex')
  const key = await derive(password, salt, 64, options)
  return `scrypt:${salt}:${key.toString('hex')}`
}

async function verifyPassword(password, stored) {
  if (typeof password !== 'string' || password.length > 256) return false
  const [scheme, salt, hash] = String(stored).split(':')
  if (scheme !== 'scrypt' || !/^[a-f0-9]{32}$/.test(salt) || !/^[a-f0-9]{128}$/.test(hash)) return false
  const candidate = await derive(password, salt, 64, options)
  return timingSafeEqual(candidate, Buffer.from(hash, 'hex'))
}

module.exports = { hashPassword, verifyPassword }
