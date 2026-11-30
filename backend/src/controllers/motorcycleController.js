const motorcycleService = require('../services/motorcycleService')

async function getMotorcycles(req, res, next) {
  try {
    res.json({ status: 'ok', data: await motorcycleService.getAllMotorcycles() })
  } catch (error) {
    next(error)
  }
}

async function createMotorcycle(req, res, next) {
  try {
    const motorcycle = await motorcycleService.createMotorcycle(req.body, req.files || [])
    res.status(201).json({ status: 'ok', data: motorcycle })
  } catch (error) {
    next(error)
  }
}

async function getManagedMotorcycles(req, res, next) {
  try {
    res.set('Cache-Control', 'no-store')
    res.json({ status: 'ok', data: await motorcycleService.getAllMotorcycles(true) })
  } catch (error) { next(error) }
}

async function updateMotorcycle(req, res, next) {
  try {
    const motorcycle = await motorcycleService.updateMotorcycle(req.params.id, req.body, req.files || [])
    res.json({ status: 'ok', data: motorcycle })
  } catch (error) {
    next(error)
  }
}

module.exports = { getMotorcycles, getManagedMotorcycles, createMotorcycle, updateMotorcycle }
