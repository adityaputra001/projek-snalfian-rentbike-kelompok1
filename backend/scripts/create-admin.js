const { randomBytes } = require('node:crypto')
const fs = require('node:fs/promises')
const path = require('node:path')
const prisma = require('../src/lib/prisma')
const { hashPassword } = require('../src/lib/adminPasswords')

async function createInitialAdmin() {
  if (await prisma.adminUser.count()) throw new Error('An admin already exists. Existing credentials were not changed.')
  const username = 'admin'
  const password = randomBytes(24).toString('base64url')
  const passwordHash = await hashPassword(password)
  const file = path.resolve(__dirname, '../.admin-initial.local')
  await fs.writeFile(file, [
    'Snalfiann Rentbike - initial admin login (local only)',
    `Username: ${username}`,
    `Password: ${password}`,
    'Login: http://localhost:5173/admin/login',
    'Change this password at first login, then delete this file.',
    '',
  ].join('\n'), { flag: 'wx', mode: 0o600 })
  try {
    await prisma.adminUser.create({ data: { username, passwordHash, mustChangePassword: true } })
  } catch (error) {
    await fs.unlink(file)
    throw error
  }
  console.log('Admin created. Open backend/.admin-initial.local locally for initial credentials. Password change is required at first login.')
}

createInitialAdmin().catch(error => { console.error(error.message); process.exitCode = 1 }).finally(() => prisma.$disconnect())
