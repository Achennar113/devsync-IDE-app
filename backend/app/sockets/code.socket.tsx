import { Server } from 'socket.io';
import { redis } from '../config/redis';
import { CodeSnapshot } from '../models/CodeSnapshot';
import { CodeChangePayload, CursorMovePayload, LanguageChangePayload } from '../types/socket.types';

interface AuthenticatedSocket {
  id: string;
  userId?: string;
  userName?: string;
  userAvatar?: string;
  on: (event: string, handler: any) => void;
  to: (room: string) => any;
  emit: (event: string, data: any) => void;
}

export const codeSocketHandlers = (io: Server, socket: AuthenticatedSocket) => {
  // Handle code changes
  socket.on('code-change', async (payload: CodeChangePayload) => {
    try {
      const { sessionId, code, cursor } = payload;

      // Store in Redis with 24-hour expiration
      await redis.setex(`session:${sessionId}:code`, 86400, code);

      // Broadcast to others in the session
      socket.to(sessionId).emit('code-update', {
        code,
        userId: socket.userId,
        userName: socket.userName,
        cursor,
      });

      // Save snapshot to MongoDB (async, non-blocking)
      setImmediate(async () => {
        try {
          await CodeSnapshot.create({
            sessionId,
            code,
            language: 'javascript', // Get from session
            author: socket.userId,
          });
        } catch (error) {
          console.error('Failed to save code snapshot:', error);
        }
      });
    } catch (error) {
      console.error('Code change error:', error);
      socket.emit('error', { message: 'Failed to update code' });
    }
  });

  // Handle cursor movements
  socket.on('cursor-move', async (payload: CursorMovePayload) => {
    try {
      const { sessionId, cursor } = payload;

      // Store cursor position in Redis with 5-minute expiration
      await redis.setex(
        `session:${sessionId}:cursor:${socket.userId}`,
        300,
        JSON.stringify(cursor)
      );

      // Broadcast to others
      socket.to(sessionId).emit('cursor-update', {
        userId: socket.userId,
        userName: socket.userName,
        cursor,
      });
    } catch (error) {
      console.error('Cursor move error:', error);
    }
  });

  // Handle language changes
  socket.on('language-change', async (payload: LanguageChangePayload) => {
    try {
      const { sessionId, language } = payload;

      await redis.setex(`session:${sessionId}:language`, 86400, language);

      socket.to(sessionId).emit('language-update', {
        language,
        userId: socket.userId,
        userName: socket.userName,
      });
    } catch (error) {
      console.error('Language change error:', error);
    }
  });

  // Get initial session data
  socket.on('get-session-data', async ({ sessionId }) => {
    try {
      const code = await redis.get(`session:${sessionId}:code`) || '';
      const language = await redis.get(`session:${sessionId}:language`) || 'javascript';

      socket.emit('session-data', { code, language });
    } catch (error) {
      console.error('Get session data error:', error);
      socket.emit('error', { message: 'Failed to fetch session data' });
    }
  });

  // Execute code (simulated for now)
  socket.on('execute-code', async ({ sessionId, code, language }) => {
    try {
      // Simulate code execution
      // In production, use Docker containers or Judge0 API
      const output = `Executed ${language} code:\n${code.substring(0, 100)}...`;

      socket.emit('execution-result', {
        output,
        status: 'success',
      });

      socket.to(sessionId).emit('execution-broadcast', {
        userId: socket.userId,
        userName: socket.userName,
        output,
      });
    } catch (error) {
      console.error('Code execution error:', error);
      socket.emit('execution-result', {
        output: 'Execution failed',
        status: 'error',
      });
    }
  });
};