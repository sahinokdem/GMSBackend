import { Router } from 'express';
import * as graduationStatusController from '../controllers/graduationStatus.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { authorize } from '../middleware/role.middleware';

const router = Router();

/**
 * @swagger
 * /api/student/graduation-status:
 *   get:
 *     summary: Get student's graduation list entry status
 *     tags: [Student - Graduation Status]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Graduation status retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/GraduationStatusResponse'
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
 *         description: No graduation entry found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/', authMiddleware, authorize(['STUDENT']), graduationStatusController.getStatus);

export default router; 