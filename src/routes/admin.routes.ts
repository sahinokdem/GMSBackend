import { Router } from 'express';
import { uploadAllowedUsers, uploadCsvMiddleware } from '../controllers/admin.controller';
import {authMiddleware} from "../middleware/auth.middleware";
import {authorize} from "../middleware/role.middleware";
import {Role} from "@prisma/client";

const router = Router();

router.use(authMiddleware);
router.use(authorize([Role.ADMIN]));

// Upload allowed users from CSV
router.post('/upload-allowed-users', uploadCsvMiddleware, uploadAllowedUsers);

export default router;
