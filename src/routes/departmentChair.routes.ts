import { Router } from 'express';
import * as departmentChairController from '../controllers/departmentChair.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { authorize } from '../middleware/role.middleware';
import { Role } from '@prisma/client';

const router = Router();

// Protect all routes with authentication
router.use(authMiddleware);
// Restrict access to department chairs only
router.use(authorize([Role.DEPARTMENT_CHAIR]));

/**
 * @swagger
 * /api/department-chair/cover-letters:
 *   get:
 *     summary: Get all cover letters ready for department chair review
 *     description: Retrieves all graduation entries with COMPLETED status that are ready for department chair review and signing
 *     tags: [Department Chair - Cover Letters]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Cover letters retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 coverLetters:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/CoverLetter'
 *                 total:
 *                   type: number
 *                   description: Total number of cover letters
 *       401:
 *         description: Unauthorized - User not authenticated
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       403:
 *         description: Forbidden - User not authorized (must be DEPARTMENT_CHAIR)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/cover-letters', departmentChairController.getCoverLetters);

/**
 * @swagger
 * /api/department-chair/cover-letters/{id}:
 *   get:
 *     summary: Get a specific cover letter by ID
 *     description: Retrieves details of a specific cover letter for department chair review
 *     tags: [Department Chair - Cover Letters]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Graduation entry ID
 *     responses:
 *       200:
 *         description: Cover letter retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/CoverLetter'
 *       400:
 *         description: Bad request - Cover letter not generated yet
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Graduation entry not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Unauthorized - User not authenticated
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       403:
 *         description: Forbidden - User not authorized (must be DEPARTMENT_CHAIR)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/cover-letters/:id', departmentChairController.getCoverLetter);

/**
 * @swagger
 * /api/department-chair/cover-letters/{id}/sign:
 *   post:
 *     summary: Sign a cover letter
 *     description: Sign a cover letter for a graduation entry. The entry must have COMPLETED status (cover letter generated) and must not be already signed.
 *     tags: [Department Chair - Cover Letters]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Graduation entry ID
 *     responses:
 *       200:
 *         description: Cover letter signed successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SignCoverLetterResponse'
 *       400:
 *         description: Bad request - Cover letter not generated or validation error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             examples:
 *               notGenerated:
 *                 summary: Cover letter not generated
 *                 value:
 *                   message: "Cover letter must be generated before it can be signed"
 *       404:
 *         description: Graduation entry not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       409:
 *         description: Conflict - Cover letter already signed
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             examples:
 *               alreadySigned:
 *                 summary: Cover letter already signed
 *                 value:
 *                   message: "Cover letter has already been signed"
 *       401:
 *         description: Unauthorized - User not authenticated
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       403:
 *         description: Forbidden - User not authorized (must be DEPARTMENT_CHAIR)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post('/cover-letters/:id/sign', departmentChairController.signCoverLetter);

export default router;
