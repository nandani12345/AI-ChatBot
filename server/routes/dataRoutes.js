// routes/dataRoutes.js
import { Router } from 'express';
import { uploadData } from '../controllers/dataController.js';
import multer from 'multer';

const router = Router();
const upload = multer({ dest: 'uploads/' });

router.post('/', upload.single('file'), uploadData); // POST /api/data → handled

export default router;