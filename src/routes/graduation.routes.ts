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
 * /api/graduation/approved-applications:
 *   get:
 *     summary: Get all applications approved by advisor
 *     description: Retrieves all graduation applications that have been approved by advisors and are ready for department secretary review
 *     tags: [Graduation Lists]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Approved applications retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 applications:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/ApprovedApplication'
 *                 total:
 *                   type: number
 *                   description: Total number of approved applications
 *       401:
 *         description: Unauthorized - User not authenticated
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       403:
 *         description: Forbidden - User not authorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/approved-applications', graduationController.getApprovedApplications);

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

/**
 * @swagger
 * /api/graduation/export:
 *   post:
 *     summary: Export graduation list to CSV file
 *     tags: [Graduation Lists]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               graduationListId:
 *                 type: string
 *                 format: uuid
 *                 description: ID of the graduation list to export
 *               includeHeaders:
 *                 type: boolean
 *                 description: Whether to include headers in the CSV file
 *             required:
 *               - graduationListId
 *     responses:
 *       200:
 *         description: CSV file download initiated
 *         content:
 *           text/csv:
 *             schema:
 *               type: string
 *               format: binary
 *         headers:
 *           Content-Disposition:
 *             description: Attachment filename
 *             schema:
 *               type: string
 *       400:
 *         description: Bad request
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Graduation list not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post('/export', graduationController.exportGraduationList);

/**
 * @swagger
 * /api/graduation/entries/{id}:
 *   put:
 *     summary: Update graduation entry
 *     description: Update graduation entry details. Status can only be changed to UNDER_REVIEW or PENDING_ISSUES.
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
 *             type: object
 *             properties:
 *               studentId:
 *                 type: string
 *               studentName:
 *                 type: string
 *               studentLastName:
 *                 type: string
 *               gpa:
 *                 type: number
 *                 minimum: 2.5
 *                 maximum: 4
 *               graduationDate:
 *                 type: string
 *                 format: date
 *                 description: Must be between June 2025 and September 2025
 *               department:
 *                 type: string
 *               creditsEarned:
 *                 type: number
 *                 minimum: 140
 *               status:
 *                 type: string
 *                 enum: [UNDER_REVIEW, PENDING_ISSUES]
 *                 description: Can only be updated to UNDER_REVIEW or PENDING_ISSUES
 *               notes:
 *                 type: string
 *     responses:
 *       200:
 *         description: Graduation entry updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 entry:
 *                   $ref: '#/components/schemas/GraduationEntry'
 *       400:
 *         description: Bad request or validation error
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
 */
router.put('/entries/:id', graduationController.updateGraduationEntry);

/**
 * @swagger
 * /api/graduation/entries/{id}:
 *   delete:
 *     summary: Delete graduation entry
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
 *         description: Graduation entry deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *       400:
 *         description: Bad request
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
 */
router.delete('/entries/:id', graduationController.deleteGraduationEntry);

/**
 * @swagger
 * /api/graduation/entries/validate:
 *   post:
 *     summary: Validate graduation entry fields
 *     description: Validate graduation entry data without saving. Used for frontend validation.
 *     tags: [Graduation Lists]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               gpa:
 *                 type: number
 *                 minimum: 2.5
 *                 maximum: 4
 *               graduationDate:
 *                 type: string
 *                 format: date
 *               creditsEarned:
 *                 type: number
 *                 minimum: 140
 *     responses:
 *       200:
 *         description: Validation result
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 isValid:
 *                   type: boolean
 *                 errors:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       field:
 *                         type: string
 *                       message:
 *                         type: string
 *       400:
 *         description: Bad request
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post('/entries/validate', graduationController.validateGraduationEntryFields);

/**
 * @swagger
 * /api/graduation/approve/{graduationListId}:
 *   post:
 *     summary: Approve graduation list
 *     description: Approve all entries in a graduation list. All entries must pass validation before approval.
 *     tags: [Graduation Lists]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: graduationListId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Graduation list ID
 *     responses:
 *       200:
 *         description: Graduation list approved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *       400:
 *         description: Bad request or validation errors
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 invalidEntries:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: string
 *                         format: uuid
 *                       studentId:
 *                         type: string
 *                       studentName:
 *                         type: string
 *                       studentLastName:
 *                         type: string
 *                       errors:
 *                         type: array
 *                         items:
 *                           type: object
 *                           properties:
 *                             field:
 *                               type: string
 *                             message:
 *                               type: string
 *       404:
 *         description: Graduation list not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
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
 *               type: object
 *               properties:
 *                 studentId:
 *                   type: string
 *                 studentName:
 *                   type: string
 *                 studentLastName:
 *                   type: string
 *                 gpa:
 *                   type: number
 *                 graduationDate:
 *                   type: string
 *                   format: date
 *                 department:
 *                   type: string
 *                 creditsEarned:
 *                   type: number
 *                 status:
 *                   type: string
 *                   enum: ['NEW', 'UNDER_REVIEW', 'PENDING_ISSUES', 'APPROVED', 'REJECTED', 'COMPLETED']
 *                 notes:
 *                   type: string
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

/**
 * @swagger
 * /api/graduation/graduation-rankings/{id}:
 *   get:
 *     summary: Get graduation rankings list
 *     description: Retrieve all graduation entries ranked by GPA in descending order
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
 *         description: Graduation list ID (currently not used in implementation)
 *     responses:
 *       200:
 *         description: Graduation rankings retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   rank:
 *                     type: number
 *                     description: Student's rank based on GPA
 *                   studentId:
 *                     type: string
 *                     description: Student ID
 *                   studentName:
 *                     type: string
 *                     description: Student's first name
 *                   studentLastName:
 *                     type: string
 *                     description: Student's last name
 *                   gpa:
 *                     type: number
 *                     minimum: 0
 *                     maximum: 4
 *                     description: Student's GPA
 *                   department:
 *                     type: string
 *                     description: Student's department
 *                   graduationDate:
 *                     type: string
 *                     format: date-time
 *                     description: Student's graduation date
 *       400:
 *         description: Bad request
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
router.get('/graduation-rankings/:departmentId', graduationController.getGraduationRankingsByDepartment);



/**
 * @swagger
 * /api/graduation/map-application-to-graduation-entry:
 *   post:
 *     summary: Map single approved application to graduation entry
 *     description: Maps a single approved graduation application to a graduation entry in the selected graduation list. Application will be updated to APPROVED status and will no longer appear in approved-applications list.
 *     tags: [Graduation Lists]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/MapApplicationToEntryRequest'
 *     responses:
 *       200:
 *         description: Application successfully mapped to graduation entry
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MapApplicationToEntryResponse'
 *       400:
 *         description: Bad request - Invalid input or business logic error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             examples:
 *               missingApplicationId:
 *                 summary: Missing application ID
 *                 value:
 *                   message: "Application ID is required"
 *               missingGraduationListId:
 *                 summary: Missing graduation list ID
 *                 value:
 *                   message: "Graduation list ID is required"
 *               graduationListNotFound:
 *                 summary: Graduation list not found
 *                 value:
 *                   message: "Graduation list not found"
 *               applicationNotFound:
 *                 summary: Application not found
 *                 value:
 *                   message: "Approved application not found with the provided ID"
 *               alreadyMapped:
 *                 summary: Student already in graduation list
 *                 value:
 *                   message: "Student 12345 is already in a graduation list"
 *       401:
 *         description: Unauthorized - User not authenticated
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       403:
 *         description: Forbidden - User not authorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post('/map-application-to-graduation-entry', graduationController.mapApplicationToGraduationEntry);


/**
 * @swagger
 * /api/graduation/upload-curriculum:
 *   post:
 *     summary: Upload curriculum data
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
 *             required:
 *               - file
 *     responses:
 *       200:
 *         description: Curriculum processed successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 curriculumCourses:
 *                   type: array
 *                   items:
 *                     type: string
 *       400:
 *         description: Missing file or invalid data
 *       500:
 *         description: Internal server error
 */
router.post('/upload-curriculum', upload.single('file'), graduationController.uploadCurriculum);

export default router;
