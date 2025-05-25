import { Router } from 'express';
import { uploadAllowedUsers, uploadCsvMiddleware } from '../controllers/admin.controller';
import {authMiddleware} from "../middleware/auth.middleware";
import {authorize} from "../middleware/role.middleware";
import {Role} from "@prisma/client";

const router = Router();

router.use(authMiddleware);
router.use(authorize([Role.ADMIN]));

/**
 * @swagger
 * /api/admin/upload-allowed-users:
 *   post:
 *     summary: Upload allowed users from CSV file
 *     description: Upload allowed users from CSV. CSV must contain email, role, studentId (required for STUDENT role), and advisorEmail (required for STUDENT role). Duplicate emails will cause an error.
 *     tags: [Admin]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               csvFile:
 *                 type: string
 *                 format: binary
 *                 description: CSV file with columns - email, role, studentId (required for STUDENT role), advisorEmail (required for STUDENT role)
 *             required:
 *               - csvFile
 *     responses:
 *       200:
 *         description: Allowed users uploaded successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AllowedUserUpload'
 *       400:
 *         description: Bad request - invalid CSV, missing required fields, duplicate emails, or validation errors
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AllowedUserUploadError'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       403:
 *         description: Forbidden - Admin access required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post('/upload-allowed-users', uploadCsvMiddleware, uploadAllowedUsers);

export default router;
