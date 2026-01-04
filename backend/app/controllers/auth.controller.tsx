import { Request, Response } from 'express';
import { IUser } from '../models/User';
import { generateToken } from '../utils/jwt';
import { config } from '../config/environment';
import { AuthRequest } from '../middleware/auth.middleware';
import { User } from '../models/User';

export const googleAuthCallback = (req: Request, res: Response) => {
  const user = req.user as IUser;

  const token = generateToken({
    userId: user._id.toString(),
    email: user.email,
  });

  // Redirect to frontend with token
  res.redirect(`${config.FRONTEND_URL}/auth/callback?token=${token}`);
};

export const getCurrentUser = async (req: AuthRequest, res: Response) => {
  try {
    const user = await User.findById(req.userId).select('-__v');
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ user });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch user' });
  }
};

export const logout = (req: Request, res: Response) => {
  res.json({ message: 'Logged out successfully' });
};