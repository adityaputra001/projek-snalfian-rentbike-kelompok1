require('dotenv').config()

const { PrismaPg } = require('@prisma/adapter-pg')
const { PrismaClient } = require('@prisma/client')

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
}, { schema: new URL(process.env.DATABASE_URL).searchParams.get('schema') || 'public' })

const prisma = new PrismaClient({ adapter })

module.exports = prisma
