const { activeMotorcycleStatuses } = require('./motorcycleStatus')

function badRequest(message) {
  return Object.assign(new Error(message), { statusCode: 400 })
}

function positiveId(value, field = 'motorcycle id') {
  if (!/^\d+$/.test(String(value)) || !Number.isSafeInteger(Number(value)) || Number(value) < 1 || Number(value) > 2147483647) {
    throw badRequest(`Invalid ${field}`)
  }
  return Number(value)
}

function validateCatalog(body = {}) {
  const data = {}
  for (const field of ['name', 'category', 'brand', 'model', 'code']) {
    if (typeof body[field] !== 'string' || !body[field].trim()) throw badRequest(`${field} is required`)
    data[field] = body[field].trim()
  }
  data.category = data.category.toUpperCase()
  if (body.status !== undefined) {
    if (!activeMotorcycleStatuses.includes(body.status)) throw badRequest('Invalid motorcycle status')
    data.status = body.status
  }
  for (const field of ['engineCc', 'year', 'pricePerDay', 'weekendPrice', 'deposit']) {
    const value = body[field]
    const optional = field === 'year' || field === 'deposit'
    if (value === undefined || value === null || value === '') {
      if (!optional) throw badRequest(`${field} is required`)
      data[field] = null
      continue
    }
    if (!['string', 'number'].includes(typeof value) || !/^\d+(\.\d{1,2})?$/.test(String(value).trim())) {
      throw badRequest(`${field} must be a valid non-negative number`)
    }
    const number = Number(value)
    const integer = field === 'engineCc' || field === 'year'
    const max = field === 'year' ? 9999 : integer ? 2147483647 : 9999999999.99
    if (!Number.isFinite(number) || number > max || (integer && (!Number.isInteger(number) || number < 1)) || (!optional && number <= 0)) {
      throw badRequest(`Invalid ${field}`)
    }
    data[field] = number
  }
  for (const field of ['description', 'usageMode', 'serviceArea', 'note']) {
    if (body[field] != null && typeof body[field] !== 'string') throw badRequest(`Invalid ${field}`)
    data[field] = body[field]?.trim() || null
  }
  return data
}

function imageSelection(body = {}, files, existingImages = []) {
  let keepIds = existingImages.map(image => image.id)
  if (body.keepImageIds !== undefined) {
    try {
      keepIds = typeof body.keepImageIds === 'string' ? JSON.parse(body.keepImageIds) : body.keepImageIds
    } catch {
      throw badRequest('Invalid keepImageIds')
    }
    if (!Array.isArray(keepIds)) throw badRequest('Invalid keepImageIds')
    keepIds = keepIds.map(id => positiveId(id, 'image id'))
    if (new Set(keepIds).size !== keepIds.length || keepIds.some(id => !existingImages.some(image => image.id === id))) {
      throw badRequest('Invalid kept image selection')
    }
  }
  if (files.length + keepIds.length === 0) throw badRequest('At least one motorcycle image is required')
  if (files.length + keepIds.length > 8) throw badRequest('Maximum 8 motorcycle images allowed')
  const coverIndex = Number(body.coverIndex ?? 0)
  if (!Number.isInteger(coverIndex) || coverIndex < 0 || coverIndex >= Math.max(1, files.length)) throw badRequest('Invalid coverIndex')
  const coverExistingImageId = body.coverExistingImageId ? positiveId(body.coverExistingImageId, 'cover image id') : null
  if (coverExistingImageId && !keepIds.includes(coverExistingImageId)) throw badRequest('Cover image must be retained')
  return { keepIds, coverIndex, coverExistingImageId }
}

module.exports = { badRequest, positiveId, validateCatalog, imageSelection }
