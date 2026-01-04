import { Router } from 'express';
import {
  createSession,
  getSession,
  getUserSessions,
  joinSession,
  leaveSession,
} from '../controllers/session.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.post('/', authenticate, createSession);
router.get('/:sessionId', authenticate, getSession);
router.get('/user/my-sessions', authenticate, getUserSessions);
router.post('/:sessionId/join', authenticate, joinSession);
router.post('/:sessionId/leave', authenticate, leaveSession);

export default router;