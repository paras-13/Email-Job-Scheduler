import {Router} from 'express';
import { composeEmail, fetchEmails } from '../controllers/Email.Controller.js';
const router = Router();
router.post('/compose', composeEmail);
router.post('/fetch', fetchEmails)
export default router; 