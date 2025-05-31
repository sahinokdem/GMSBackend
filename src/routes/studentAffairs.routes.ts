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
 *       - bearerAuth: []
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
 *       - bearerAuth: []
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
 *       - bearerAuth: []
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

export default router;