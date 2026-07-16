import express from 'express';
import authRoutes from './authRoutes.js';
import queueRoutes from './queueRoutes.js';
import tokenRoutes from './tokenRoutes.js';

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/queues', queueRoutes);
router.use('/tokens', tokenRoutes);

export default router;
