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
 *                 description: CSV file containing allowed users (email, role)
 *             required:
 *               - csvFile
 *     responses:
 *       200:
 *         description: Allowed users uploaded successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 totalProcessed:
 *                   type: number
 *                 created:
 *                   type: number
 *       400:
 *         description: Bad request or invalid CSV
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                 details:
 *                   type: string
 */
router.post('/upload-allowed-users', uploadCsvMiddleware, uploadAllowedUsers);

export default router;
