import { Request, Response, NextFunction } from 'express';
import { body, validationResult } from 'express-validator';

export const validateCreateSession = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Session name is required')
    .isLength({ min: 3, max: 100 })
    .withMessage('Session name must be between 3 and 100 characters'),
  body('language')
    .optional()
    .isIn(['javascript', 'typescript', 'python', 'java', 'cpp', 'go', 'rust'])
    .withMessage('Invalid language'),
  (req: Request, res: Response, next: NextFunction) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    next();
  },
];

export const validateCodeChange = [
  body('code')
    .isString()
    .withMessage('Code must be a string'),
  body('sessionId')
    .notEmpty()
    .withMessage('Session ID is required'),
  (req: Request, res: Response, next: NextFunction) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    next();
  },
];

export const validateMessage = [
  body('message')
    .trim()
    .notEmpty()
    .withMessage('Message cannot be empty')
    .isLength({ max: 1000 })
    .withMessage('Message too long'),
  (req: Request, res: Response, next: NextFunction) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    next();
  },
];