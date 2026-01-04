import { Response } from 'express';
import { Session } from '../models/Session';
import { AuthRequest } from '../middleware/auth.middleware';
import { nanoid } from 'nanoid';

export const createSession = async (req: AuthRequest, res: Response) => {
  try {
    const { name, language = 'javascript' } = req.body;

    const sessionId = nanoid(10);

    const session = await Session.create({
      sessionId,
      name,
      owner: req.userId,
      language,
      participants: [
        {
          user: req.userId,
          joinedAt: new Date(),
        },
      ],
    });

    res.status(201).json({ session });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create session' });
  }
};

export const getSession = async (req: AuthRequest, res: Response) => {
  try {
    const { sessionId } = req.params;

    const session = await Session.findOne({ sessionId })
      .populate('owner', 'name email avatar')
      .populate('participants.user', 'name email avatar');

    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    res.json({ session });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch session' });
  }
};

export const getUserSessions = async (req: AuthRequest, res: Response) => {
  try {
    const sessions = await Session.find({
      'participants.user': req.userId,
      isActive: true,
    })
      .populate('owner', 'name email avatar')
      .sort({ updatedAt: -1 });

    res.json({ sessions });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch sessions' });
  }
};

export const joinSession = async (req: AuthRequest, res: Response) => {
  try {
    const { sessionId } = req.params;

    const session = await Session.findOne({ sessionId });

    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    const alreadyJoined = session.participants.some(
      (p) => p.user.toString() === req.userId
    );

    if (!alreadyJoined) {
      session.participants.push({
        user: req.userId as any,
        joinedAt: new Date(),
      });
      await session.save();
    }

    res.json({ session });
  } catch (error) {
    res.status(500).json({ error: 'Failed to join session' });
  }
};

export const leaveSession = async (req: AuthRequest, res: Response) => {
  try {
    const { sessionId } = req.params;

    const session = await Session.findOne({ sessionId });

    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    const participant = session.participants.find(
      (p) => p.user.toString() === req.userId && !p.leftAt
    );

    if (participant) {
      participant.leftAt = new Date();
      await session.save();
    }

    res.json({ message: 'Left session successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to leave session' });
  }
};