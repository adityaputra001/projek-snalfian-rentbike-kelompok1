const prisma = require('../lib/prisma')
const { validateCatalog, positiveId, imageSelection, badRequest } = require('../lib/catalogValidation')
const { removeUploads } = require('../lib/uploadFiles')
const { activeMotorcycleStatuses } = require('../lib/motorcycleStatus')

const include = { images: true, location: { select: { id: true, name: true, address: true } } }

function toMotorcycleResponse(motorcycle) {
  const images = [...motorcycle.images].sort((a, b) => Number(b.isCover) - Number(a.isCover) || a.sortOrder - b.sortOrder)
  return {
    ...motorcycle,
    category: motorcycle.category || motorcycle.model || motorcycle.brand,
    pricePerDay: Number(motorcycle.pricePerDay),
    weekendPrice: Number(motorcycle.weekendPrice ?? motorcycle.pricePerDay),
    deposit: motorcycle.deposit == null ? null : Number(motorcycle.deposit),
    imageUrl: images[0]?.imageUrl || motorcycle.imageUrl,
    images: images.map(({ id, imageUrl, isCover, sortOrder }) => ({ id, imageUrl, isCover, sortOrder })),
  }
}

async function getAllMotorcycles(managed = false) {
  const motorcycles = await prisma.motorcycle.findMany({
    ...(managed ? {} : { where: { status: { in: activeMotorcycleStatuses }, code: { not: null }, NOT: { code: '' } } }),
    include, orderBy: { createdAt: 'desc' },
  })
  return motorcycles.filter(unit => managed || unit.code?.trim()).map(toMotorcycleResponse)
}

async function createMotorcycle(body, files = []) {
  const data = validateCatalog(body)
  const selection = imageSelection(body, files)
  const images = files.map((file, index) => ({
    imageUrl: `/uploads/motorcycles/${file.filename}`,
    isCover: index === selection.coverIndex,
    sortOrder: index,
  }))
  const motorcycle = await prisma.$transaction(async tx => {
    const location = await tx.location.upsert({
      where: { name: 'Main Location' }, update: {},
      create: { name: 'Main Location', address: 'Default rental location' },
    })
    return tx.motorcycle.create({
      data: { ...data, locationId: location.id, imageUrl: images[selection.coverIndex].imageUrl, images: { create: images } },
      include,
    })
  })
  return toMotorcycleResponse(motorcycle)
}

async function updateMotorcycle(id, body, files = []) {
  const motorcycleId = positiveId(id)
  const data = validateCatalog(body)
  const result = await prisma.$transaction(async tx => {
    const current = await tx.motorcycle.findUnique({ where: { id: motorcycleId }, include: { images: true } })
    if (!current) throw Object.assign(new Error('Motorcycle not found'), { statusCode: 404 })
    if (!activeMotorcycleStatuses.includes(current.status) && !data.status) {
      throw badRequest('Confirm the unit condition and choose an active status')
    }
    const selection = imageSelection(body, files, current.images)
    const retained = selection.keepIds.map(imageId => current.images.find(image => image.id === imageId))
    // Preserve the current cover unless the caller explicitly selects a new one.
    const explicitNewCover = body.coverIndex !== undefined && !selection.coverExistingImageId
    const retainedCover = retained.find(image => image.id === selection.coverExistingImageId)
      || (!explicitNewCover && retained.find(image => image.isCover))
    if (selection.coverExistingImageId && !retainedCover) throw badRequest('Invalid cover image')

    await tx.motorcycleImage.deleteMany({ where: { motorcycleId, id: { notIn: selection.keepIds } } })
    for (const [index, image] of retained.entries()) {
      await tx.motorcycleImage.update({ where: { id: image.id }, data: { sortOrder: index, isCover: false } })
    }
    const uploaded = []
    for (const [index, file] of files.entries()) {
      uploaded.push(await tx.motorcycleImage.create({ data: {
        motorcycleId, imageUrl: `/uploads/motorcycles/${file.filename}`,
        sortOrder: retained.length + index, isCover: false,
      } }))
    }
    const cover = retainedCover || uploaded[selection.coverIndex] || retained[0]
    await tx.motorcycleImage.update({ where: { id: cover.id }, data: { isCover: true } })
    const motorcycle = await tx.motorcycle.update({
      where: { id: motorcycleId }, data: { ...data, imageUrl: cover.imageUrl }, include,
    })
    return { motorcycle, removedUrls: current.images.filter(image => !selection.keepIds.includes(image.id)).map(image => image.imageUrl) }
  }, { isolationLevel: 'Serializable' })

  // Only remove physical files after the database transaction commits, and never
  // delete an upload still referenced by another catalog or its legacy cover.
  try {
    const unusedUrls = []
    for (const url of result.removedUrls) {
      const [imageReference, coverReference] = await Promise.all([
        prisma.motorcycleImage.findFirst({ where: { imageUrl: url }, select: { id: true } }),
        prisma.motorcycle.findFirst({ where: { imageUrl: url }, select: { id: true } }),
      ])
      if (!imageReference && !coverReference) unusedUrls.push(url)
    }
    await removeUploads(unusedUrls)
  } catch (error) {
    // A cleanup failure must not turn a committed save into a failed request.
    console.error('Removed image cleanup failed:', error.message)
  }
  return toMotorcycleResponse(result.motorcycle)
}

module.exports = { getAllMotorcycles, createMotorcycle, updateMotorcycle }
