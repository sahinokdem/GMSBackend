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
 * /api/advisor/graduation-applications/my-students:
 *   get:
 *     summary: Get students assigned to the current advisor
 *     tags: [Advisor - Graduation Applications]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: List of assigned students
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
router.get('/my-students', graduationApplicationController.getMyStudents);

/**
 * @swagger
 * /api/advisor/graduation-applications/search:
 *   get:
 *     summary: Search for students
 *     tags: [Advisor - Graduation Applications]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: query
 *         schema:
 *           type: string
 *         description: Search query for student id, name, or department
 *       - in: query
 *         name: departmentId
 *         schema:
 *           type: string
 *         description: Filter by department ID
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Number of items per page
 *     responses:
 *       200:
 *         description: List of students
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
 *                 page:
 *                   type: number
 *                 limit:
 *                   type: number
 */
router.get('/search', graduationApplicationController.searchStudents);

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

// ...existing code...

/**
 * @swagger
 * /api/advisor/graduation-applications/{id}/update-info:
 *   patch:
 *     summary: Update student graduation application information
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
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - reason
 *             properties:
 *               studentName:
 *                 type: string
 *               studentLastName:
 *                 type: string
 *               gpaOverall:
 *                 type: number
 *                 format: float
 *               departmentName:
 *                 type: string
 *               departmentId:
 *                 type: string
 *               facultyName:
 *                 type: string
 *               facultyId:
 *                 type: string
 *               totalCredits:
 *                 type: integer
 *               missingCourses0:
 *                 type: string
 *               missingCourses1:
 *                 type: string
 *               missingCourses2:
 *                 type: string
 *               reason:
 *                 type: string
 *                 description: Reason for making the changes
 *     responses:
 *       200:
 *         description: Student information updated successfully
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
 *         description: Invalid input or validation error
 *       404:
 *         description: Application not found
 *       500:
 *         description: System error or maintenance
 */

router.patch('/:id/update-info', graduationApplicationController.updateStudentInfo);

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