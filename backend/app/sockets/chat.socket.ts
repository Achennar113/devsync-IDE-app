import { Server } from 'socket.io';
import { redis } from '../config/redis';
import { ChatMessagePayload } from '../types/socket.types';

interface AuthenticatedSocket {
  id: string;
  userId?: string;
  userName?: string;
  userAvatar?: string;
  on: (event: string, handler: any) => void;
  to: (room: string) => any;
  emit: (event: string, data: any) => void;
}

export const chatSocketHandlers = (io: Server, socket: AuthenticatedSocket) => {
  // Handle chat messages
  socket.on('send-message', async (payload: ChatMessagePayload) => {
    try {
      const { sessionId, message } = payload;

      const chatMessage = {
        id: `${Date.now()}-${socket.userId}`,
        userId: socket.userId,
        userName: socket.userName,
        userAvatar: socket.userAvatar,
        message,
        timestamp: new Date().toISOString(),
      };

      // Store in Redis
      await redis.rpush(
        `session:${sessionId}:messages`,
        JSON.stringify(chatMessage)
      );
      await redis.expire(`session:${sessionId}:messages`, 86400);

      // Broadcast to all in session (including sender)
      io.to(sessionId).emit('new-message', chatMessage);
    } catch (error) {
      console.error('Send message error:', error);
      socket.emit('error', { message: 'Failed to send message' });
    }
  });

  // Get chat history
  socket.on('get-chat-history', async ({ sessionId }) => {
    try {
      const messages = await redis.lrange(`session:${sessionId}:messages`, 0, -1);
      const parsedMessages = messages.map((m) => JSON.parse(m));

      socket.emit('chat-history', { messages: parsedMessages });
    } catch (error) {
      console.error('Get chat history error:', error);
      socket.emit('error', { message: 'Failed to fetch chat history' });
    }
  });

  // Typing indicator
  socket.on('typing-start', ({ sessionId }) => {
    socket.to(sessionId).emit('user-typing', {
      userId: socket.userId,
      userName: socket.userName,
    });
  });

  socket.on('typing-stop', ({ sessionId }) => {
    socket.to(sessionId).emit('user-stopped-typing', {
      userId: socket.userId,
    });
  });
};