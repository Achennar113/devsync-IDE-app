import { Router } from 'express';
import passport from 'passport';
import { googleAuthCallback, getCurrentUser, logout } from '../controllers/auth.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.get(
  '/google',
  passport.authenticate('google', { scope: ['profile', 'email'] })
);

router.get(
  '/google/callback',
  passport.authenticate('google', { session: false }),
  googleAuthCallback
);

router.get('/me', authenticate, getCurrentUser);
router.post('/logout', authenticate, logout);

export default router;