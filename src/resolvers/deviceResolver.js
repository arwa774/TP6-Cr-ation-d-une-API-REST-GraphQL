// src/resolvers/deviceResolver.js
const deviceService = require('../services/deviceService');

module.exports = {
  device:        ({ id })       => deviceService.getDeviceById(id),
  devicesByUser: ({ userId })   => deviceService.getAllDevicesByUser(userId),
  addDevice:     (args)         => deviceService.createDevice(args),
  updateDevice:  (args)         => deviceService.updateDevice(args),
  deleteDevice:  ({ id })       => deviceService.deleteDevice(id),
};