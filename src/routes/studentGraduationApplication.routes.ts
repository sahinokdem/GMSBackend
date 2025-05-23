import { Router } from 'express';
import * as studentGraduationApplicationController from '../controllers/studentGraduationApplication.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { authorize } from '../middleware/role.middleware';
import { Role } from '@prisma/client';

const router = Router();

router.use(authMiddleware);
router.use(authorize([Role.STUDENT]));

// Submit a graduation application
router.post('/', studentGraduationApplicationController.submitApplication);

// Get current student's application details
router.get('/my-application', studentGraduationApplicationController.getApplicationDetails);

export default router;
