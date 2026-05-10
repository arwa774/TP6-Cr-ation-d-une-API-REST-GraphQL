// src/resolvers/userResolver.js
const userService  = require('../services/userService');
const deviceService = require('../services/deviceService');

module.exports = {
  user:       ({ id }) => userService.getUserWithDevices(id),
  users: async () => {
    const all = await userService.getAllUsers();
    // Enrichir chaque user avec ses devices
    return Promise.all(all.map(u => userService.getUserWithDevices(u.id)));
  },
  addUser:    ({ name, email, password }) => userService.createUser({ name, email, password }),
  updateUser: (args) => userService.updateUser(args),
  deleteUser: ({ id }) => userService.deleteUser(id),
};