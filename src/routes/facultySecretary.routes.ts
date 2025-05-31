import { Router } from 'express';
import * as facultySecretaryController from '../controllers/facultySecretary.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { authorize } from '../middleware/role.middleware';
import { Role } from '@prisma/client';

const router = Router();

// Protect all routes with authentication
router.use(authMiddleware);
// Restrict access to faculty secretary only
router.use(authorize([Role.FACULTY_SECRETARY]));

/**
 * @swagger
 * /api/faculty-secretary/cover-letters:
 *   get:
 *     summary: Get all cover letters pending faculty secretary signature from department chairs
 *     tags: [Faculty Secretary]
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
 *         description: List of cover letters pending faculty secretary signature
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 coverLetters:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/FacultyCoverLetter'
 *                 total:
 *                   type: number
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Faculty Secretary role required
 *       500:
 *         description: Internal server error
 */
router.get('/cover-letters', 
  facultySecretaryController.getCoverLettersFromDepChairs
);

/**
 * @swagger
 * /api/faculty-secretary/cover-letters/{id}:
 *   get:
 *     summary: Get a specific cover letter by ID for faculty secretary review
 *     tags: [Faculty Secretary]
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
 *               $ref: '#/components/schemas/FacultyCoverLetter'
 *       400:
 *         description: Cover letter not available for faculty secretary review
 *       404:
 *         description: Cover letter not found
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Faculty Secretary role required
 *       500:
 *         description: Internal server error
 */
router.get('/cover-letters/:id', 
  facultySecretaryController.getCoverLetterById
);

/**
 * @swagger
 * /api/faculty-secretary/cover-letters/{id}/sign:
 *   post:
 *     summary: Sign a cover letter as faculty secretary and forward to student affairs
 *     tags: [Faculty Secretary]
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
 *         description: Cover letter signed successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 entry:
 *                   $ref: '#/components/schemas/FacultyCoverLetter'
 *       400:
 *         description: Cover letter cannot be signed (validation errors)
 *       404:
 *         description: Cover letter not found
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Faculty Secretary role required
 *       500:
 *         description: Internal server error
 */
router.post('/cover-letters/:id/sign', 
  facultySecretaryController.signCoverLetter
);

export default router;
