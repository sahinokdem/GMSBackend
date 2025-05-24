import { Router } from 'express';
import * as graduationController from '../controllers/graduation.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { authorize } from '../middleware/role.middleware';
import { Role } from '@prisma/client';
import multer from 'multer';

const router = Router();

const storage = multer.memoryStorage();
const upload = multer({ storage });

router.use(authMiddleware);
router.use(authorize([Role.DEPARTMENT_SECRETARY]));

/**
 * @swagger
 * /api/graduation:
 *   post:
 *     summary: Create graduation list from CSV file
 *     tags: [Graduation Lists]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *                 description: CSV file containing graduation data
 *               name:
 *                 type: string
 *                 description: Name of the graduation list
 *               description:
 *                 type: string
 *                 description: Description of the graduation list
 *             required:
 *               - file
 *               - name
 *     responses:
 *       201:
 *         description: Graduation list created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 id:
 *                   type: string
 *                   format: uuid
 *       400:
 *         description: Invalid CSV data or bad request
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 validationResults:
 *                   $ref: '#/components/schemas/ImportValidationResult'
 */
router.post('/', upload.single('file'), graduationController.createGraduationList);


/**
 * @swagger
 * /api/graduation:
 *   get:
 *     summary: Get all graduation lists
 *     tags: [Graduation Lists]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Graduation lists retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: string
 *                     format: uuid
 *                   name:
 *                     type: string
 *                   description:
 *                     type: string
 *                   createdAt:
 *                     type: string
 *                     format: date-time
 *                   entriesCount:
 *                     type: number
 */
router.get('/', graduationController.getAllGraduationLists);

/**
 * @swagger
 * /api/graduation/{id}:
 *   get:
 *     summary: Get graduation list by ID
 *     tags: [Graduation Lists]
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
 *         description: Graduation list retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/GraduationList'
 *       404:
 *         description: Graduation list not found
 */
router.get('/:id', graduationController.getGraduationList);

router.get('/', graduationController.getAllGraduationLists);

router.post('/export', graduationController.exportGraduationList);

// Updated: Now using path parameter for entry ID
router.put('/entries/:id', graduationController.updateGraduationEntry);

router.delete('/entries/:id', graduationController.deleteGraduationEntry);

router.post('/entries/validate', graduationController.validateGraduationEntryFields);

router.post('/approve/:graduationListId', graduationController.approveGraduationList);

/**
 * @swagger
 * /api/graduation/{id}/cover-letter:
 *   get:
 *     summary: Get cover letter data for graduation entry auto-fill
 *     description: Retrieves graduation entry data that can be used to auto-fill cover letter forms
 *     tags: [Graduation Lists]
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
 *         description: Cover letter data retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/CoverLetterData'
 *       404:
 *         description: Graduation entry not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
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
 */
router.get('/:id/cover-letter', graduationController.getCoverLetterData);

/**
 * @swagger
 * /api/graduation/{id}/cover-letter:
 *   post:
 *     summary: Generate cover letter and complete graduation process
 *     description: Generates a cover letter for the graduation entry and updates status to COMPLETED. Entry must be APPROVED to proceed.
 *     tags: [Graduation Lists]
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
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/GenerateCoverLetterRequest'
 *     responses:
 *       200:
 *         description: Cover letter generated and status updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/CoverLetterResponse'
 *       400:
 *         description: Bad request - Entry must be APPROVED or validation error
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
 */
router.post('/:id/cover-letter', graduationController.generateCoverLetter);


export default router;
