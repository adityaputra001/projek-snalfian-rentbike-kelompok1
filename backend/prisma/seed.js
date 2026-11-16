require('dotenv').config()

const { PrismaPg } = require('@prisma/adapter-pg')
const { PrismaClient, MotorcycleStatus } = require('@prisma/client')

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
})

const prisma = new PrismaClient({ adapter })

const xmaxCatalogs = [
  {
    name: 'XMAX TECHMAX 250 ABS 2026',
    brand: 'Yamaha',
    model: 'XMAX',
    category: 'XMAX',
    year: 2026,
    engineCc: 250,
    code: 'VBQ',
    pricePerDay: 500000,
    weekendPrice: 500000,
    deposit: 1000000,
    description:
      'Unit XMAX premium untuk perjalanan nyaman dengan tampilan modern dan karakter touring yang kuat. Dilengkapi fitur canggih untuk pengalaman berkendara yang optimal.',
    usageMode: null,
    serviceArea: 'KHUSUS PAKAI JAKARTA - TANGERANG',
    note: '(Luar JAKARTA ada biaya tambahan)',
    images: ['/images/catalog/XMAX/XMAX VBQ.jpeg'],
  },
  {
    name: 'XMAX NEW CONNECTED 2026',
    brand: 'Yamaha',
    model: 'XMAX',
    category: 'XMAX',
    year: 2026,
    engineCc: 250,
    code: 'VBV',
    pricePerDay: 500000,
    weekendPrice: 500000,
    deposit: 1000000,
    description:
      'XMAX Connected dengan desain elegan. Posisi berkendara santai dan nyaman. Cocok untuk mobilitas harian maupun liburan.',
    usageMode: 'MODIF PROPER TOURING',
    serviceArea: 'KHUSUS PAKAI JAKARTA - TANGERANG',
    note: '(Luar JAKARTA ada biaya tambahan)',
    images: ['/images/catalog/XMAX/XMAX VBV.jpeg'],
  },
  {
    name: 'XMAX NEW CONNECTED 2026',
    brand: 'Yamaha',
    model: 'XMAX',
    category: 'XMAX',
    year: 2026,
    engineCc: 250,
    code: 'BIRU',
    pricePerDay: 500000,
    weekendPrice: 500000,
    deposit: 1000000,
    description:
      'Varian warna biru dari XMAX Connected 2026. Karakter clean, sporty, dan tetap nyaman digunakan. Cocok untuk perjalanan dalam kota maupun touring santai.',
    usageMode: 'MODIF PROPER TOURING',
    serviceArea: 'KHUSUS PAKAI JAKARTA - TANGERANG',
    note: '(Luar JAKARTA ada biaya tambahan)',
    images: [
      '/images/catalog/XMAX/XMAX BIRU 2.jpg',
      '/images/catalog/XMAX/XMAX BIRU 1.jpg',
      '/images/catalog/XMAX/XMAX BIRU 3.jpeg',
      '/images/catalog/XMAX/XMAX BIRU 4.jpeg',
    ],
  },
]

async function upsertCatalog(locationId, catalog) {
  const existingCatalog = await prisma.motorcycle.findFirst({
    where: {
      code: catalog.code,
    },
  })
  const data = {
    name: catalog.name,
    brand: catalog.brand,
    model: catalog.model,
    category: catalog.category,
    year: catalog.year,
    engineCc: catalog.engineCc,
    code: catalog.code,
    pricePerDay: catalog.pricePerDay,
    weekendPrice: catalog.weekendPrice,
    deposit: catalog.deposit,
    description: catalog.description,
    usageMode: catalog.usageMode,
    serviceArea: catalog.serviceArea,
    note: catalog.note,
    imageUrl: catalog.images[0],
    status: MotorcycleStatus.AVAILABLE,
    locationId,
  }
  const motorcycle = existingCatalog
    ? await prisma.motorcycle.update({
        where: {
          id: existingCatalog.id,
        },
        data,
      })
    : await prisma.motorcycle.create({
        data,
      })

  await prisma.motorcycleImage.deleteMany({
    where: {
      motorcycleId: motorcycle.id,
    },
  })
  await prisma.motorcycleImage.createMany({
    data: catalog.images.map((imageUrl, index) => ({
      motorcycleId: motorcycle.id,
      imageUrl,
      isCover: index === 0,
      sortOrder: index,
    })),
  })
}

async function main() {
  const location = await prisma.location.upsert({
    where: {
      name: 'Main Location',
    },
    update: {},
    create: {
      name: 'Main Location',
      address: 'Default rental location',
    },
  })

  for (const catalog of xmaxCatalogs) {
    await upsertCatalog(location.id, catalog)
  }
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (error) => {
    console.error(error)
    await prisma.$disconnect()
    process.exit(1)
  })
