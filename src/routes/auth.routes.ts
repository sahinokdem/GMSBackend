import { Router } from 'express';
import { body } from 'express-validator';
import * as authController from '../controllers/auth.controller';
import { authMiddleware } from '../middleware/auth.middleware';

const router = Router();

router.post(
  '/register',
  authController.register
);

router.get('/verify-email/:token', authController.verifyEmail);

router.post(
  '/login',
  authController.login
);

// Logout
router.post('/logout', authController.logout);

// Protected route example
router.get('/me', authMiddleware, (req, res) => {
  res.status(200).json({ userId: req.userId });
});

export default router;