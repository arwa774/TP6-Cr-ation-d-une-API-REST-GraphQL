// src/services/userService.js
const dbPromise = require('../db');

async function getAllUsers() {
  const { users } = await dbPromise;
  const docs = await users.find().exec();
  return docs.map(d => d.toJSON());
}

async function getUserById(id) {
  const { users } = await dbPromise;
  const doc = await users.findOne(id).exec();
  return doc ? doc.toJSON() : null;
}

async function ensureUniqueEmail(usersCollection, email, excludedId = null) {
  const existing = await usersCollection.findOne({ selector: { email } }).exec();
  if (existing && existing.primary !== excludedId) {
    throw new Error('Adresse e-mail déjà utilisée');
  }
}

async function createUser({ name, email, password }) {
  const { users, persistUsers, createId } = await dbPromise;
  await ensureUniqueEmail(users, email);
  const doc = await users.insert({ id: createId(), name, email, password });
  await persistUsers();
  return doc.toJSON();
}

async function updateUser({ id, name, email, password }) {
  const { users, persistUsers } = await dbPromise;
  const doc = await users.findOne(id).exec();
  if (!doc) return null;
  await ensureUniqueEmail(users, email, id);
  const updated = await doc.incrementalPatch({ name, email, password });
  await persistUsers();
  return updated.toJSON();
}

async function deleteUser(id) {
  const { users, devices, persistUsers, persistDevices } = await dbPromise;

  const doc = await users.findOne(id).exec();
  if (!doc) return false;

  // Suppression en cascade des devices
  const userDevices = await devices.find({ selector: { userId: id } }).exec();
  await Promise.all(userDevices.map(d => d.remove()));

  await doc.remove();
  await persistUsers();
  await persistDevices();
  return true;
}

async function getUserWithDevices(id) {
  const { users, devices } = await dbPromise;
  const userDoc = await users.findOne(id).exec();
  if (!userDoc) return null;
  const userObj = userDoc.toJSON();
  const deviceDocs = await devices.find({ selector: { userId: id } }).exec();
  userObj.devices = deviceDocs.map(d => d.toJSON());
  return userObj;
}

module.exports = { getAllUsers, getUserById, createUser, updateUser, deleteUser, getUserWithDevices };