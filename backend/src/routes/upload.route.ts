import {Router} from 'express'
import { uploadCsv } from '../controllers/Upload.Controller.js'
import { upload } from '../middleware/upload.js'
const router = Router()
router.post('/csv', upload.single("file"), uploadCsv)
export default router;