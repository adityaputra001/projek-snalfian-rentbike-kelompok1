const fs = require('node:fs/promises')
const path = require('node:path')

const uploadDirectory = path.resolve(__dirname, '../../uploads/motorcycles')

async function removeUploads(urls) {
  for (const url of new Set(urls)) {
    if (!url?.startsWith('/uploads/motorcycles/')) continue
    const filename = url.slice('/uploads/motorcycles/'.length)
    const target = path.resolve(uploadDirectory, filename)
    if (!filename || path.dirname(target) !== uploadDirectory) continue
    try {
      await fs.unlink(target)
    } catch (error) {
      if (error.code !== 'ENOENT') console.error('Upload cleanup failed:', target, error.message)
    }
  }
}

function removeRequestUploads(files = []) {
  return removeUploads(files.map(file => `/uploads/motorcycles/${file.filename}`))
}

module.exports = { uploadDirectory, removeUploads, removeRequestUploads }
