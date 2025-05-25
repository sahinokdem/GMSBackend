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

/**
 * @swagger
 * /api/advisor/graduation-applications/pending:
 *   get:
 *     summary: Get all pending applications
 *     tags: [Advisor - Graduation Applications]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Pending applications retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 applications:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/GraduationApplication'
 *                 total:
 *                   type: number
 */
router.get('/pending', graduationApplicationController.getPendingApplications);

/**
 * @swagger
 * /api/advisor/graduation-applications/status/{status}:
 *   get:
 *     summary: Get applications by status
 *     tags: [Advisor - Graduation Applications]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: status
 *         required: true
 *         schema:
 *           type: string
 *           enum: [PENDING, UNDER_REVIEW_BY_ADVISOR, APPROVED_BY_ADVISOR, UNDER_REVIEW_BY_DEPSEC, APPROVED_BY_DEPSEC, REJECTED, APPROVED, RETURNED_FOR_REVISION]
 *     responses:
 *       200:
 *         description: Applications retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 applications:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/GraduationApplication'
 *                 total:
 *                   type: number
 */
router.get('/status/:status', graduationApplicationController.getApplicationsByStatus);

/**
 * @swagger
 * /api/advisor/graduation-applications/{id}:
 *   get:
 *     summary: Get application details
 *     tags: [Advisor - Graduation Applications]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Application details retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/GraduationApplication'
 *       404:
 *         description: Application not found
 */
router.get('/:id', graduationApplicationController.getApplicationDetails);

/**
 * @swagger
 * /api/advisor/graduation-applications/review:
 *   post:
 *     summary: Review/approve/reject an application
 *     tags: [Advisor - Graduation Applications]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ApplicationReview'
 *     responses:
 *       200:
 *         description: Application reviewed successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 application:
 *                   $ref: '#/components/schemas/GraduationApplication'
 */
router.post('/review', graduationApplicationController.reviewApplication);

export default router;