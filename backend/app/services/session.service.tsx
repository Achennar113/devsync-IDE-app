import { Session, ISession } from '../models/Session';
import { redisService } from './redis.service';
import { nanoid } from 'nanoid';

export class SessionService {
  async createSession(
    ownerId: string,
    name: string,
    language: string = 'javascript'
  ): Promise<ISession> {
    const sessionId = nanoid(10);

    const session = await Session.create({
      sessionId,
      name,
      owner: ownerId,
      language,
      participants: [
        {
          user: ownerId,
          joinedAt: new Date(),
        },
      ],
      isActive: true,
    });

    // Initialize in Redis
    await redisService.setSessionLanguage(sessionId, language);
    await redisService.setSessionCode(sessionId, `// Welcome to ${name}\n\n`);

    return session;
  }

  async getSessionById(sessionId: string): Promise<ISession | null> {
    return await Session.findOne({ sessionId })
      .populate('owner', 'name email avatar')
      .populate('participants.user', 'name email avatar');
  }

  async getUserSessions(userId: string): Promise<ISession[]> {
    return await Session.find({
      'participants.user': userId,
      isActive: true,
    })
      .populate('owner', 'name email avatar')
      .sort({ updatedAt: -1 });
  }

  async addParticipant(sessionId: string, userId: string): Promise<ISession | null> {
    const session = await Session.findOne({ sessionId });
    if (!session) return null;

    const alreadyJoined = session.participants.some(
      (p) => p.user.toString() === userId && !p.leftAt
    );

    if (!alreadyJoined) {
      session.participants.push({
        user: userId as any,
        joinedAt: new Date(),
      });
      await session.save();
    }

    return session;
  }

  async removeParticipant(sessionId: string, userId: string): Promise<ISession | null> {
    const session = await Session.findOne({ sessionId });
    if (!session) return null;

    const participant = session.participants.find(
      (p) => p.user.toString() === userId && !p.leftAt
    );

    if (participant) {
      participant.leftAt = new Date();
      await session.save();
    }

    return session;
  }

  async updateSessionActivity(sessionId: string): Promise<void> {
    await Session.findOneAndUpdate(
      { sessionId },
      { updatedAt: new Date() }
    );
    await redisService.incrementSessionActivity(sessionId);
  }

  async deactivateSession(sessionId: string): Promise<void> {
    await Session.findOneAndUpdate({ sessionId }, { isActive: false });
    await redisService.invalidateSession(sessionId);
  }

  async getActiveSessionCount(): Promise<number> {
    return await Session.countDocuments({ isActive: true });
  }

  async getSessionStats(sessionId: string) {
    const session = await this.getSessionById(sessionId);
    if (!session) return null;

    const activeParticipants = session.participants.filter((p) => !p.leftAt).length;
    const activity = await redisService.getSessionActivity(sessionId);

    return {
      sessionId,
      name: session.name,
      owner: session.owner,
      participantCount: activeParticipants,
      activityCount: activity,
      createdAt: session.createdAt,
      lastActive: session.updatedAt,
    };
  }
}

export const sessionService = new SessionService();