import { Router } from 'express';
import * as graduationController from '../controllers/graduation.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { authorize } from '../middleware/role.middleware';
import { Role } from '@prisma/client';
import multer from 'multer';

const router = Router();

// Configure multer for file uploads
const storage = multer.memoryStorage();
const upload = multer({ storage });

router.use(authMiddleware);
router.use(authorize([Role.DEPARTMENT_SECRETARY]));

router.post('/', upload.single('file'), graduationController.createGraduationList);

router.get('/:id', graduationController.getGraduationList);

router.get('/', graduationController.getAllGraduationLists);

router.post('/export', graduationController.exportGraduationList);

// Updated: Now using path parameter for entry ID
router.put('/entries/:id', graduationController.updateGraduationEntry);

router.delete('/entries/:id', graduationController.deleteGraduationEntry);

router.post('/entries/validate', graduationController.validateGraduationEntryFields);

router.post('/approve/:graduationListId', graduationController.approveGraduationList);

export default router;
