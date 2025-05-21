import { Router } from 'express';
import multer from 'multer';
import { importCurriculum } from '../controllers/curriculum.controller';

const router = Router();
const upload = multer(); // For handling file uploads in memory

router.post('/import', upload.single('file'), importCurriculum);

export default router;
