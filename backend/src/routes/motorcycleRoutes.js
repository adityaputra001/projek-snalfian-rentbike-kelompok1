const express = require('express')
const motorcycleController = require('../controllers/motorcycleController')
const prisma = require('../lib/prisma')
const { uploadMotorcycleImages } = require('../middleware/upload')
const { requireSession, requireTrustedRequest, requirePasswordChanged } = require('../middleware/adminAuth')

const router = express.Router()

router.get('/models', async (req, res) => {
  const models = await prisma.motorcycleModel.findMany({ orderBy: [{ brand: 'asc' }, { model: 'asc' }] })
  res.json({ status: 'success', data: models })
})

router.get('/manage', requireSession, requirePasswordChanged, motorcycleController.getManagedMotorcycles)
router.get('/', motorcycleController.getMotorcycles)
router.post(
  '/',
  requireSession,
  requireTrustedRequest,
  requirePasswordChanged,
  uploadMotorcycleImages.array('images', 8),
  motorcycleController.createMotorcycle,
)
router.put(
  '/:id',
  requireSession,
  requireTrustedRequest,
  requirePasswordChanged,
  uploadMotorcycleImages.array('images', 8),
  motorcycleController.updateMotorcycle,
)

module.exports = router
