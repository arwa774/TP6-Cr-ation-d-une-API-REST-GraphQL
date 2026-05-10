// src/routes/deviceRoutes.js
const { Router } = require('express');
const deviceService = require('../services/deviceService');
const router = Router();

// GET /devices?userId=xxx  ou  GET /devices
router.get('/', async (req, res) => {
  const { userId } = req.query;
  if (userId) {
    const devices = await deviceService.getAllDevicesByUser(userId);
    return res.json(devices);
  }
  res.status(400).json({ error: 'Paramètre userId requis' });
});

router.get('/:id', async (req, res) => {
  const device = await deviceService.getDeviceById(req.params.id);
  if (!device) return res.status(404).json({ error: 'Device non trouvé' });
  res.json(device);
});

router.post('/', async (req, res) => {
  try {
    const created = await deviceService.createDevice(req.body);
    res.status(201).json(created);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const updated = await deviceService.updateDevice({ id: req.params.id, ...req.body });
    if (!updated) return res.status(404).json({ error: 'Device non trouvé' });
    res.json(updated);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

router.delete('/:id', async (req, res) => {
  const deleted = await deviceService.deleteDevice(req.params.id);
  if (!deleted) return res.status(404).json({ error: 'Device non trouvé' });
  res.json({ message: 'Device supprimé' });
});

module.exports = router;