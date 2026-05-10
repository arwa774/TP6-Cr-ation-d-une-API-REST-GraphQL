// src/db.js
const fs = require('fs/promises');
const path = require('path');
const { createHash, randomUUID } = require('crypto');
const { createRxDatabase } = require('rxdb');
const { getRxStorageMemory } = require('rxdb/plugins/storage-memory');
const { wrappedValidateAjvStorage } = require('rxdb/plugins/validate-ajv');

const DATA_DIR = path.join(__dirname, '..', 'data');

// ─── Schémas ────────────────────────────────────────────────────────────────

const userSchema = {
  title: 'user schema',
  version: 0,
  primaryKey: 'id',
  type: 'object',
  properties: {
    id:       { type: 'string', maxLength: 100 },
    name:     { type: 'string', minLength: 1, maxLength: 120 },
    email:    { type: 'string', minLength: 3, maxLength: 190 },
    password: { type: 'string', minLength: 1, maxLength: 255 }
  },
  required: ['id', 'name', 'email', 'password'],
  indexes: ['email']
};

const deviceSchema = {
  title: 'device schema',
  version: 0,
  primaryKey: 'id',
  type: 'object',
  properties: {
    id:           { type: 'string', maxLength: 100 },
    userId:       { type: 'string', maxLength: 100 },
    name:         { type: 'string', minLength: 1, maxLength: 120 },
    type:         { type: 'string', enum: ['laptop', 'smartphone', 'tablet', 'server'] },
    serialNumber: { type: 'string', minLength: 1, maxLength: 100 },
    status:       { type: 'string', enum: ['active', 'inactive', 'maintenance'] }
  },
  required: ['id', 'userId', 'name', 'type', 'serialNumber', 'status'],
  indexes: ['userId']
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

async function hashFunction(input) {
  if (input instanceof ArrayBuffer) input = Buffer.from(input);
  if (typeof Blob !== 'undefined' && input instanceof Blob)
    input = Buffer.from(await input.arrayBuffer());
  if (!Buffer.isBuffer(input)) input = Buffer.from(String(input));
  return createHash('sha256').update(input).digest('hex');
}

async function loadSnapshot(filename) {
  try {
    const raw = await fs.readFile(path.join(DATA_DIR, filename), 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    if (e.code === 'ENOENT') return [];
    throw e;
  }
}

async function persistCollection(collection, filename) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const docs = await collection.find().exec();
  await fs.writeFile(
    path.join(DATA_DIR, filename),
    JSON.stringify(docs.map(d => d.toJSON()), null, 2),
    'utf8'
  );
}

// ─── Init ─────────────────────────────────────────────────────────────────────

async function initDatabase() {
  const storage = wrappedValidateAjvStorage({ storage: getRxStorageMemory() });

  const db = await createRxDatabase({
    name: 'tp6-rxdb',
    storage,
    eventReduce: true,
    multiInstance: false,
    hashFunction
  });

  await db.addCollections({
    users:   { schema: userSchema },
    devices: { schema: deviceSchema }
  });

  // Charger les snapshots
  const savedUsers   = await loadSnapshot('users.json');
  const savedDevices = await loadSnapshot('devices.json');
  if (savedUsers.length)   await db.users.bulkInsert(savedUsers);
  if (savedDevices.length) await db.devices.bulkInsert(savedDevices);

  return {
    db,
    users:   db.users,
    devices: db.devices,
    persistUsers:   () => persistCollection(db.users,   'users.json'),
    persistDevices: () => persistCollection(db.devices, 'devices.json'),
    createId: () => randomUUID()
  };
}

module.exports = initDatabase();