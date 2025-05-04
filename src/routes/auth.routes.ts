import { Router } from 'express';
import * as authController from '../controllers/auth.controller';

const router = Router();

router.post('/register', authController.register);

router.get('/verify-email/:token', authController.verifyEmail);

router.post('/login', authController.login);

router.post('/logout', authController.logout);

export default router;