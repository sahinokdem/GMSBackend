import { Router } from "express";
import { authMiddleware } from "../middleware/auth.middleware";
import { authorize } from "../middleware/role.middleware";
import { Role } from "@prisma/client";
import { updateGraduationStatusHandler } from "../controllers/status.controller";
import * as studentAffairsController from '../controllers/studentAffairs.controller';


const router = Router();

router.use(authMiddleware);
router.use(authorize([Role.STUDENT_AFFAIRS]));

/**
 * @swagger
 * /api/student-affairs/{id}/status:
 *   patch:
 *     summary: Update graduation status to COMPLETED or REJECTED
 *     tags:
 *       - Graduation
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: integer
 *         required: true
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [COMPLETED, REJECTED]
 *     responses:
 *       200:
 *         description: Status updated successfully
 *       404:
 *         description: Graduation entry not found
 */

router.patch(
  '/:id/status',
  updateGraduationStatusHandler
);

/**
 * @swagger
 * /api/student-affairs/cover-letters:
 *   get:
 *     summary: Get all cover letters pending student affairs signature from faculty secretaries
 *     tags: [Student Affairs]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: department
 *         schema:
 *           type: string
 *         description: Filter by specific department (optional)
 *     responses:
 *       200:
 *         description: List of cover letters pending student affairs signature
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 coverLetters:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/StudentAffairsCoverLetter'
 *                 total:
 *                   type: number
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Student Affairs role required
 *       500:
 *         description: Internal server error
 */
router.get('/cover-letters', 
  studentAffairsController.getCoverLettersFromFaculties
);

/**
 * @swagger
 * /api/student-affairs/cover-letters/{id}:
 *   get:
 *     summary: Get a specific cover letter by ID for student affairs review
 *     tags: [Student Affairs]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: The graduation entry ID
 *     responses:
 *       200:
 *         description: Cover letter details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/StudentAffairsCoverLetter'
 *       400:
 *         description: Cover letter not available for student affairs review
 *       404:
 *         description: Cover letter not found
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Student Affairs role required
 *       500:
 *         description: Internal server error
 */
router.get('/cover-letters/:id', 
  studentAffairsController.getCoverLetterById
);

/**
 * @swagger
 * /api/student-affairs/cover-letters/{id}/sign:
 *   post:
 *     summary: Sign a cover letter as student affairs - final signature
 *     tags: [Student Affairs]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: The graduation entry ID
 *     responses:
 *       200:
 *         description: Cover letter signed successfully - fully completed
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 entry:
 *                   $ref: '#/components/schemas/StudentAffairsCoverLetter'
 *       400:
 *         description: Cover letter cannot be signed (validation errors)
 *       404:
 *         description: Cover letter not found
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Student Affairs role required
 *       500:
 *         description: Internal server error
 */
router.post('/cover-letters/:id/sign', 
  studentAffairsController.signCoverLetter
);

/**
 * @swagger
 * /api/student-affairs/graduation-rankings:
 *   get:
 *     summary: Get all graduation rankings
 *     description: Retrieve all graduation entries ranked by GPA in descending order
 *     tags: [Graduation Lists]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: All graduation rankings retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       rank:
 *                         type: number
 *                         description: Student's rank based on GPA
 *                       studentId:
 *                         type: string
 *                         description: Student ID
 *                       studentName:
 *                         type: string
 *                         description: Student's first name
 *                       studentLastName:
 *                         type: string
 *                         description: Student's last name
 *                       gpa:
 *                         type: number
 *                         minimum: 0
 *                         maximum: 4
 *                         description: Student's GPA
 *                       department:
 *                         type: string
 *                         description: Student's department
 *                       graduationDate:
 *                         type: string
 *                         format: date-time
 *                         description: Student's graduation date
 *                 meta:
 *                   type: object
 *                   properties:
 *                     total:
 *                       type: number
 *                       description: Total number of students
 *       401:
 *         description: Unauthorized access
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       403:
 *         description: Insufficient permissions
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
router.get('/graduation-rankings', studentAffairsController.getAllGraduationRankings);

export default router;