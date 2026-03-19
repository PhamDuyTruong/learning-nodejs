import { Router } from 'express';
import {
  listPosts,
  getPost,
  createPost,
  updatePost,
  deletePost,
} from '../controllers/postController.js';
import { authMiddleware } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { createPostBodySchema, updatePostBodySchema } from '../schemas/postSchema.js';

const router = Router();

router.get('/', listPosts);
router.get('/:id', getPost);
router.post('/', authMiddleware, validate(createPostBodySchema), createPost);
router.patch('/:id', authMiddleware, validate(updatePostBodySchema), updatePost);
router.delete('/:id', authMiddleware, deletePost);

export default router;
