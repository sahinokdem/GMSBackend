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
router.get('/', graduationController.getAllGraduationLists);
router.get('/:id', graduationController.getGraduationList);
//router.post('/export', graduationController.exportGraduationList);

router.get('/:id/cover-letter', graduationController.getCoverLetterData);
router.post('/:id/cover-letter', graduationController.generateCoverLetter);


export default router;
