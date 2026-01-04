import { Router } from 'express';
import { getUser, updateUser } from '../controllers/user.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.get('/:userId', authenticate, getUser);
router.put('/profile', authenticate, updateUser);

export default router;