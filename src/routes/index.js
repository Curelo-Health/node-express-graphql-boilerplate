const express = require('express');
const userRoutes = require('./user.routes');

const router = express.Router();

// Register each REST resource's router here.
// This is the ONLY place other modules should import from for REST routes.
router.use('/users', userRoutes);

module.exports = router;
