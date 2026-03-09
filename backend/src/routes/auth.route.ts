import { Router } from 'express'
import { googleAuth } from '../controllers/Auth.Controller.js'

const router = Router()
router.post('/google', googleAuth)

export default router
