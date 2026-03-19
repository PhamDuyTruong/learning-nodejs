import { Router } from 'express';
import authRoutes from './authRoutes.js';
import postRoutes from './postRoutes.js';

const router = Router();

router.use('/auth', authRoutes);
router.use('/posts', postRoutes);

// Health check (phỏng vấn: monitoring, load balancer)
router.get('/health', (_req, res) => {
  res.json({ success: true, message: 'API is running', timestamp: new Date().toISOString() });
});

export default router;
