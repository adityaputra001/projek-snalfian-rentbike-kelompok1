const express = require('express')
const motorcycleController = require('../controllers/motorcycleController')
const { uploadMotorcycleImages } = require('../middleware/upload')

const router = express.Router()

router.get('/', motorcycleController.getMotorcycles)
router.post(
  '/',
  uploadMotorcycleImages.array('images', 8),
  motorcycleController.createMotorcycle,
)
router.put(
  '/:id',
  uploadMotorcycleImages.array('images', 8),
  motorcycleController.updateMotorcycle,
)

module.exports = router
