import { Router } from 'express';
import * as graduationStatusController from '../controllers/graduationStatus.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { authorize } from '../middleware/role.middleware';

const router = Router();

/**
 * @swagger
 * /api/student/graduation-status:
 *   get:
 *     summary: Get student's graduation application status
 *     tags: [Student - Graduation Status]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Graduation status retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: string
 *                   format: uuid
 *                 status:
 *                   type: string
 *                   enum: [PENDING, UNDER_REVIEW, APPROVED, REJECTED, RETURNED_FOR_REVISION]
 *                 submissionDate:
 *                   type: string
 *                   format: date-time
 *                 reviewDate:
 *                   type: string
 *                   format: date-time
 *                   nullable: true
 *                 feedback:
 *                   type: string
 *                   nullable: true
 *                 departmentName:
 *                   type: string
 *                 lastUpdated:
 *                   type: string
 *                   format: date-time
 *                 pendingTasks:
 *                   type: array
 *                   items:
 *                     type: string
 *                   nullable: true
 *                 departmentContactInfo:
 *                   type: object
 *                   properties:
 *                     email:
 *                       type: string
 *                     phone:
 *                       type: string
 *                       nullable: true
 *                     office:
 *                       type: string
 *                       nullable: true
 *       401:
 *         description: Unauthorized - User not authenticated
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       403:
 *         description: Forbidden - User not authorized to view this status
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: No graduation application found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/', authMiddleware, authorize(['STUDENT']), graduationStatusController.getStatus);

export default router; 