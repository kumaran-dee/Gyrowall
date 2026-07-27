import { Router } from 'express';
import { uploadImage } from '../controllers/uploadController';
import { uploadMiddleware } from '../middleware/upload';
import { authMiddleware } from '../middleware/auth';
import { uploadLimiter } from '../middleware/rateLimiter';

const router = Router();

router.post('/', authMiddleware, uploadLimiter, uploadMiddleware.single('image'), uploadImage);

export default router;
