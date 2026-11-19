const express = require('express')
const path = require('path')
const cors = require('cors')
const multer = require('multer')
const { removeRequestUploads } = require('./lib/uploadFiles')
require('dotenv').config()

const motorcycleRoutes = require('./routes/motorcycleRoutes')
const adminRoutes = require('./routes/adminRoutes')
const { allowedOrigins } = require('./middleware/adminAuth')

const app = express()
const PORT = process.env.PORT || 5000

app.disable('x-powered-by')
app.use(cors({ origin: (origin, callback) => callback(null, !origin || allowedOrigins.has(origin)), credentials: true }))
app.use(express.json({ limit: '32kb' }))
app.use('/uploads', express.static(path.join(__dirname, '../uploads')))

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'backend',
  })
})

app.use('/api/motorcycles', motorcycleRoutes)
app.use('/api/admin', adminRoutes)

app.use(async (err, req, res, next) => {
  if (res.headersSent) return next(err)
  await removeRequestUploads(req.files)
  let status = err.statusCode || err.status || 500
  let message = err.message
  if (err instanceof multer.MulterError) {
    status = err.code === 'LIMIT_FILE_SIZE' ? 413 : 400
    message = err.code === 'LIMIT_FILE_SIZE'
      ? 'Each image must be at most 5 MiB'
      : 'Maximum 8 images allowed; use the images field'
  } else if (err.code === 'P2002') {
    status = 409
    message = 'Motorcycle code already exists'
  } else if (err.code === 'P2034') {
    status = 409
    message = 'Catalog was changed concurrently. Please retry.'
  }
  if (status >= 500) console.error(err)
  res.status(status).json({
    status: 'error',
    message: status >= 500 ? 'Internal server error' : message,
  })
})

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Backend server running on port ${PORT}`)
  })
}

module.exports = app
