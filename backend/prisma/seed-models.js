const models = require('./motorcycle-models.json')

async function seedModels(prisma) {
  // Upsert references only. Never create, delete or modify rental units.
  await prisma.$transaction(models.map(model => prisma.motorcycleModel.upsert({
    where: { slug: model.slug },
    create: model,
    update: model,
  })))
  return models.length
}

if (require.main === module) {
  const prisma = require('../src/lib/prisma')
  seedModels(prisma)
    .then(count => console.log(`Seeded ${count} motorcycle model references`))
    .catch(error => { console.error(error); process.exitCode = 1 })
    .finally(() => prisma.$disconnect())
}

module.exports = { seedModels }
