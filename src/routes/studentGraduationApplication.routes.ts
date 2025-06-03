import { Router } from 'express';
import * as studentGraduationApplicationController from '../controllers/studentGraduationApplication.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { authorize } from '../middleware/role.middleware';
import { Role } from '@prisma/client';
import multer from 'multer';
const upload = multer();

const router = Router();

router.use(authMiddleware);
router.use(authorize([Role.STUDENT]));

/**
 * @swagger
 * /api/student/graduation-applications/submit:
 *   post:
 *     summary: Submit graduation application with transcript PDF
 *     tags: [Student - Graduation Applications]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               departmentName:
 *                 type: string
 *                 description: Name of the department
 *               transcript:
 *                 type: string
 *                 format: binary
 *                 description: Transcript PDF file
 *             required:
 *               - departmentName
 *               - transcript
 *     responses:
 *       201:
 *         description: Application submitted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 application:
 *                   $ref: '#/components/schemas/GraduationApplication'
 *       400:
 *         description: Bad request or validation error
 *       500:
 *         description: Internal server error
 */
router.post(
    '/submit',
    upload.single('transcript'),
    studentGraduationApplicationController.submitApplication
);

/**
 * @swagger
 * /api/student/graduation-applications/my-application:
 *   get:
 *     summary: Get current student's application details
 *     tags: [Student - Graduation Applications]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Application details retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/GraduationApplication'
 *       404:
 *         description: Application not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/my-application', studentGraduationApplicationController.getApplicationDetails);

export default router;
