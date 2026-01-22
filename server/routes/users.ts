import { Router } from 'express';
import { getUserData, saveUserData } from '../controllers/usersController.js';

const router = Router();

router.get('/me', getUserData);
router.post('/me', saveUserData);

export default router;