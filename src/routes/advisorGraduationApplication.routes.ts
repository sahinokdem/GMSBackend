import { Router } from 'express';
import * as graduationApplicationController from '../controllers/advisorGraduationApplication.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { authorize } from '../middleware/role.middleware';
import { Role } from '@prisma/client';

const router = Router();

// Protect all routes with authentication
router.use(authMiddleware);
// Restrict access to advisors only
router.use(authorize([Role.ADVISOR]));

// Get all pending applications
router.get('/pending', graduationApplicationController.getPendingApplications);

// Get applications by status
router.get('/status/:status', graduationApplicationController.getApplicationsByStatus);

// Get application details
router.get('/:id', graduationApplicationController.getApplicationDetails);

// Review/approve/reject an application
router.post('/review', graduationApplicationController.reviewApplication);

export default router;