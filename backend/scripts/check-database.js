// Read-only check of the configured application's database.
const prisma = require('../src/lib/prisma')

async function main() {
  const motorcycles = await prisma.motorcycle.findMany({ select: { id: true, code: true } })
  console.log(JSON.stringify({ motorcycleCount: motorcycles.length, codedMotorcycleCount: motorcycles.filter(motorcycle => motorcycle.code).length }))
  await prisma.$disconnect()
}
main().catch(async error => {
  console.error(error.message)
  await prisma.$disconnect()
  process.exitCode = 1
})
