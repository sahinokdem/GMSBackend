import { Router } from 'express';
import { GraduationStatusController } from '../controllers/graduationStatus.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { roleMiddleware } from '../middleware/role.middleware';

const router = Router();
const graduationStatusController = new GraduationStatusController();

router.get(
  '/status',
  authMiddleware,
  roleMiddleware(['STUDENT']),
  (req, res) => { graduationStatusController.getStatus(req, res); }
);

export default router; 