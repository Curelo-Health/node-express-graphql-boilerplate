import express from 'express';
import userRoutes from './user.routes.js';

const router = express.Router();

// Register each REST resource's router here.
// This is the ONLY place other modules should import from for REST routes.
router.use('/users', userRoutes);

export default router;
