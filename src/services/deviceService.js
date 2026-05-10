// src/services/deviceService.js
const dbPromise = require('../db');

async function getAllDevicesByUser(userId) {
  const { devices } = await dbPromise;
  const docs = await devices.find({ selector: { userId } }).exec();
  return docs.map(d => d.toJSON());
}

async function getDeviceById(id) {
  const { devices } = await dbPromise;
  const doc = await devices.findOne(id).exec();
  return doc ? doc.toJSON() : null;
}

async function createDevice({ userId, name, type, serialNumber, status }) {
  const { users, devices, persistDevices, createId } = await dbPromise;

  // Vérifier que l'utilisateur existe (composition)
  const userDoc = await users.findOne(userId).exec();
  if (!userDoc) throw new Error(`Utilisateur ${userId} introuvable`);

  const doc = await devices.insert({
    id: createId(), userId, name, type, serialNumber, status
  });
  await persistDevices();
  return doc.toJSON();
}

async function updateDevice({ id, name, type, serialNumber, status }) {
  const { devices, persistDevices } = await dbPromise;
  const doc = await devices.findOne(id).exec();
  if (!doc) return null;

  const patch = {};
  if (name         !== undefined) patch.name = name;
  if (type         !== undefined) patch.type = type;
  if (serialNumber !== undefined) patch.serialNumber = serialNumber;
  if (status       !== undefined) patch.status = status;

  const updated = await doc.incrementalPatch(patch);
  await persistDevices();
  return updated.toJSON();
}

async function deleteDevice(id) {
  const { devices, persistDevices } = await dbPromise;
  const doc = await devices.findOne(id).exec();
  if (!doc) return false;
  await doc.remove();
  await persistDevices();
  return true;
}

module.exports = { getAllDevicesByUser, getDeviceById, createDevice, updateDevice, deleteDevice };