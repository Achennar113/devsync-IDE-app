import { redis } from '../config/redis';

export class RedisService {
  // Session code operations
  async setSessionCode(sessionId: string, code: string, ttl: number = 86400): Promise<void> {
    await redis.setex(`session:${sessionId}:code`, ttl, code);
  }

  async getSessionCode(sessionId: string): Promise<string | null> {
    return await redis.get(`session:${sessionId}:code`);
  }

  // Session language
  async setSessionLanguage(sessionId: string, language: string): Promise<void> {
    await redis.setex(`session:${sessionId}:language`, 86400, language);
  }

  async getSessionLanguage(sessionId: string): Promise<string | null> {
    return await redis.get(`session:${sessionId}:language`);
  }

  // Cursor positions
  async setCursorPosition(
    sessionId: string,
    userId: string,
    cursor: { line: number; column: number }
  ): Promise<void> {
    await redis.setex(
      `session:${sessionId}:cursor:${userId}`,
      300, // 5 minutes
      JSON.stringify(cursor)
    );
  }

  async getCursorPosition(sessionId: string, userId: string): Promise<any> {
    const cursor = await redis.get(`session:${sessionId}:cursor:${userId}`);
    return cursor ? JSON.parse(cursor) : null;
  }

  // Whiteboard drawings
  async addDrawing(sessionId: string, drawing: any): Promise<void> {
    await redis.rpush(`session:${sessionId}:drawings`, JSON.stringify(drawing));
    await redis.expire(`session:${sessionId}:drawings`, 86400);
  }

  async getDrawings(sessionId: string): Promise<any[]> {
    const drawings = await redis.lrange(`session:${sessionId}:drawings`, 0, -1);
    return drawings.map((d) => JSON.parse(d));
  }

  async clearDrawings(sessionId: string): Promise<void> {
    await redis.del(`session:${sessionId}:drawings`);
  }

  async removeLastDrawing(sessionId: string): Promise<void> {
    await redis.rpop(`session:${sessionId}:drawings`);
  }

  // Chat messages
  async addMessage(sessionId: string, message: any): Promise<void> {
    await redis.rpush(`session:${sessionId}:messages`, JSON.stringify(message));
    await redis.expire(`session:${sessionId}:messages`, 86400);
  }

  async getMessages(sessionId: string, start: number = 0, end: number = -1): Promise<any[]> {
    const messages = await redis.lrange(`session:${sessionId}:messages`, start, end);
    return messages.map((m) => JSON.parse(m));
  }

  // Active users in session
  async addUserToSession(sessionId: string, userId: string, userData: any): Promise<void> {
    await redis.hset(`session:${sessionId}:users`, userId, JSON.stringify(userData));
    await redis.expire(`session:${sessionId}:users`, 86400);
  }

  async removeUserFromSession(sessionId: string, userId: string): Promise<void> {
    await redis.hdel(`session:${sessionId}:users`, userId);
  }

  async getSessionUsers(sessionId: string): Promise<any[]> {
    const users = await redis.hgetall(`session:${sessionId}:users`);
    return Object.values(users).map((u) => JSON.parse(u));
  }

  // Code execution results
  async setExecutionResult(sessionId: string, result: any): Promise<void> {
    await redis.setex(`session:${sessionId}:execution`, 300, JSON.stringify(result));
  }

  async getExecutionResult(sessionId: string): Promise<any> {
    const result = await redis.get(`session:${sessionId}:execution`);
    return result ? JSON.parse(result) : null;
  }

  // Session statistics
  async incrementSessionActivity(sessionId: string): Promise<void> {
    await redis.incr(`session:${sessionId}:activity`);
    await redis.expire(`session:${sessionId}:activity`, 86400);
  }

  async getSessionActivity(sessionId: string): Promise<number> {
    const activity = await redis.get(`session:${sessionId}:activity`);
    return activity ? parseInt(activity, 10) : 0;
  }

  // Cache invalidation
  async invalidateSession(sessionId: string): Promise<void> {
    const keys = await redis.keys(`session:${sessionId}:*`);
    if (keys.length > 0) {
      await redis.del(...keys);
    }
  }
}

export const redisService = new RedisService();