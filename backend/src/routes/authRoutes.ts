/**
 * MVC - ROUTES (View layer trong API = mapping URL → Controller)
 * Phỏng vấn: Tách routes theo resource, dùng Router()
 */
import { Router } from 'express';
import { register, login, me } from '../controllers/authController.js';
import { validate } from '../middleware/validate.js';
import { authMiddleware } from '../middleware/auth.js';
import { registerBodySchema, loginBodySchema } from '../schemas/authSchema.js';

const router = Router();

router.post('/register', validate(registerBodySchema), register);
router.post('/login', validate(loginBodySchema), login);
router.get('/me', authMiddleware, me);

export default router;
