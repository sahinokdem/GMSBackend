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
router.get('/graduation-rankings/:id', graduationController.getGraduationRankings);
//router.post('/export', graduationController.exportGraduationList);

export default router;
