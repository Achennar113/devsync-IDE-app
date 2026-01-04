import { CodeSnapshot } from '../models/CodeSnapshot';
import { redisService } from './redis.service';

export class CodeService {
  async saveCodeSnapshot(
    sessionId: string,
    code: string,
    language: string,
    authorId: string
  ): Promise<void> {
    await CodeSnapshot.create({
      sessionId,
      code,
      language,
      author: authorId,
    });
  }

  async getCodeHistory(sessionId: string, limit: number = 10) {
    return await CodeSnapshot.find({ sessionId })
      .sort({ createdAt: -1 })
      .limit(limit)
      .populate('author', 'name email avatar');
  }

  async getLatestCode(sessionId: string): Promise<string> {
    // Try Redis first
    const cachedCode = await redisService.getSessionCode(sessionId);
    if (cachedCode) return cachedCode;

    // Fallback to MongoDB
    const snapshot = await CodeSnapshot.findOne({ sessionId })
      .sort({ createdAt: -1 });

    return snapshot?.code || '';
  }

  async updateCode(sessionId: string, code: string): Promise<void> {
    await redisService.setSessionCode(sessionId, code);
  }

  async restoreFromSnapshot(sessionId: string, snapshotId: string): Promise<string> {
    const snapshot = await CodeSnapshot.findById(snapshotId);
    if (!snapshot) throw new Error('Snapshot not found');

    await redisService.setSessionCode(sessionId, snapshot.code);
    return snapshot.code;
  }

  async deleteSessionCode(sessionId: string): Promise<void> {
    await CodeSnapshot.deleteMany({ sessionId });
    await redisService.setSessionCode(sessionId, '');
  }

  async getCodeDiff(sessionId: string, fromTimestamp: Date, toTimestamp: Date) {
    const snapshots = await CodeSnapshot.find({
      sessionId,
      createdAt: { $gte: fromTimestamp, $lte: toTimestamp },
    })
      .sort({ createdAt: 1 })
      .populate('author', 'name email');

    return snapshots;
  }
}

export const codeService = new CodeService();