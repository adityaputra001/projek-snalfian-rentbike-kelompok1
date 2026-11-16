const fs = require('fs')
const path = require('path')
const multer = require('multer')
const { randomUUID } = require('node:crypto')
const { badRequest } = require('../lib/catalogValidation')
const { uploadDirectory } = require('../lib/uploadFiles')

const imageExtensions = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp', 'image/gif': '.gif' }

fs.mkdirSync(uploadDirectory, { recursive: true })

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDirectory)
  },
  filename: (req, file, cb) => {
    const extension = imageExtensions[file.mimetype]
    const safeName = path
      .basename(file.originalname, path.extname(file.originalname))
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
    const uniqueName = `${randomUUID()}-${safeName.slice(0, 80)}${extension}`

    cb(null, uniqueName)
  },
})

function fileFilter(req, file, cb) {
  if (!imageExtensions[file.mimetype]) {
    cb(badRequest('Only JPEG, PNG, WebP and GIF images are allowed'))
    return
  }

  cb(null, true)
}

const uploadMotorcycleImages = multer({
  storage,
  fileFilter,
  limits: {
    files: 8,
    fileSize: 5 * 1024 * 1024,
  },
})

module.exports = {
  uploadMotorcycleImages,
}
