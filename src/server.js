// src/server.js
const fs      = require('fs');
const path    = require('path');
const express = require('express');
const { buildSchema } = require('graphql');
const { createHandler } = require('graphql-http/lib/use/express');

const userResolver   = require('./resolvers/userResolver');
const deviceResolver = require('./resolvers/deviceResolver');
const userRoutes     = require('./routes/userRoutes');
const deviceRoutes   = require('./routes/deviceRoutes');

const app    = express();
const PORT   = 5000;

// ─── Schéma GraphQL ───────────────────────────────────────────────────────────
const schema = buildSchema(
  fs.readFileSync(path.join(__dirname, 'schema.gql'), 'utf8')
);

const rootValue = { ...userResolver, ...deviceResolver };

// ─── Middlewares ──────────────────────────────────────────────────────────────
app.use(express.json());

// ─── GraphQL ──────────────────────────────────────────────────────────────────
app.all('/graphql', createHandler({ schema, rootValue }));

// ─── REST ─────────────────────────────────────────────────────────────────────
app.use('/users',   userRoutes);
app.use('/devices', deviceRoutes);

// ─── Index ────────────────────────────────────────────────────────────────────
app.get('/', (req, res) => {
  res.json({
    message: 'TP6 — REST/GraphQL avec RxDB',
    rest: {
      users:   'GET|POST /users  —  GET|PUT|DELETE /users/:id',
      devices: 'GET /devices?userId=  —  POST /devices  —  GET|PUT|DELETE /devices/:id'
    },
    graphql: 'POST /graphql'
  });
});

app.listen(PORT, () => {
  console.log(`✅ Serveur : http://localhost:${PORT}`);
  console.log(`📡 GraphQL : http://localhost:${PORT}/graphql`);
});