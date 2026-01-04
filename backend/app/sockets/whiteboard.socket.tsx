import { Server } from 'socket.io';
import { redis } from '../config/redis';
import { DrawPayload } from '../types/socket.types';

interface AuthenticatedSocket {
  id: string;
  userId?: string;
  userName?: string;
  on: (event: string, handler: any) => void;
  to: (room: string) => any;
  emit: (event: string, data: any) => void;
}

export const whiteboardSocketHandlers = (io: Server, socket: AuthenticatedSocket) => {
  // Handle drawing
  socket.on('whiteboard-draw', async (payload: DrawPayload) => {
    try {
      const { sessionId, drawing } = payload;

      // Store drawing in Redis
      const drawingData = JSON.stringify({
        ...drawing,
        userId: socket.userId,
        userName: socket.userName,
        timestamp: Date.now(),
      });

      await redis.rpush(`session:${sessionId}:drawings`, drawingData);
      await redis.expire(`session:${sessionId}:drawings`, 86400);

      // Broadcast to others
      socket.to(sessionId).emit('whiteboard-update', {
        drawing,
        userId: socket.userId,
        userName: socket.userName,
      });
    } catch (error) {
      console.error('Whiteboard draw error:', error);
    }
  });

  // Clear whiteboard
  socket.on('whiteboard-clear', async ({ sessionId }) => {
    try {
      await redis.del(`session:${sessionId}:drawings`);

      socket.to(sessionId).emit('whiteboard-cleared', {
        userId: socket.userId,
        userName: socket.userName,
      });
    } catch (error) {
      console.error('Whiteboard clear error:', error);
    }
  });

  // Get whiteboard state
  socket.on('get-whiteboard-state', async ({ sessionId }) => {
    try {
      const drawings = await redis.lrange(`session:${sessionId}:drawings`, 0, -1);
      const parsedDrawings = drawings.map((d) => JSON.parse(d));

      socket.emit('whiteboard-state', { drawings: parsedDrawings });
    } catch (error) {
      console.error('Get whiteboard state error:', error);
      socket.emit('error', { message: 'Failed to fetch whiteboard state' });
    }
  });

  // Undo last drawing
  socket.on('whiteboard-undo', async ({ sessionId }) => {
    try {
      await redis.rpop(`session:${sessionId}:drawings`);

      socket.to(sessionId).emit('whiteboard-undo-broadcast', {
        userId: socket.userId,
      });
    } catch (error) {
      console.error('Whiteboard undo error:', error);
    }
  });
};
