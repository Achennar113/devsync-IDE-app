import { Server, Socket } from 'socket.io';
import { redisClient, setRedisValue, getRedisValue } from '../config/redis';
import { verifyToken } from '../utils/jwt';

interface UserSocket extends Socket {
  userId?: string;
  username?: string;
  workspaceId?: string;
}

export const setupSocketHandlers = (io: Server) => {
  io.use((socket: UserSocket, next) => {
    const token = socket.handshake.auth.token;
    if (!token) {
      return next(new Error('Authentication error'));
    }
    
    const decoded = verifyToken(token);
    if (!decoded) {
      return next(new Error('Authentication error'));
    }
    
    socket.userId = decoded.userId;
    next();
  });

  io.on('connection', (socket: UserSocket) => {
    console.log(`User connected: ${socket.userId}`);

    socket.on('join-workspace', async (workspaceId: string, username: string) => {
      socket.workspaceId = workspaceId;
      socket.username = username;
      socket.join(workspaceId);

      // Get current code from Redis or DB
      const cachedCode = await getRedisValue(`workspace:${workspaceId}:code`);
      if (cachedCode) {
        socket.emit('code-update', cachedCode);
      }

      // Notify others
      socket.to(workspaceId).emit('user-joined', {
        userId: socket.userId,
        username: socket.username
      });

      // Send active users
      const sockets = await io.in(workspaceId).fetchSockets();
      const activeUsers = sockets.map((s: any) => ({
        userId: s.userId,
        username: s.username
      }));
      io.to(workspaceId).emit('active-users', activeUsers);
    });

    socket.on('code-change', async (data: { workspaceId: string; code: string }) => {
      // Cache in Redis
      await setRedisValue(`workspace:${data.workspaceId}:code`, data.code, 3600);
      
      // Broadcast to others
      socket.to(data.workspaceId).emit('code-update', data.code);
    });

    socket.on('cursor-move', (data: { workspaceId: string; position: any }) => {
      socket.to(data.workspaceId).emit('cursor-update', {
        userId: socket.userId,
        username: socket.username,
        position: data.position
      });
    });

    socket.on('whiteboard-draw', (data: { workspaceId: string; drawData: any }) => {
      socket.to(data.workspaceId).emit('whiteboard-update', {
        userId: socket.userId,
        drawData: data.drawData
      });
    });

    socket.on('note-change', (data: { workspaceId: string; noteId: string; content: string }) => {
      socket.to(data.workspaceId).emit('note-update', {
        noteId: data.noteId,
        content: data.content
      });
    });

    socket.on('disconnect', () => {
      if (socket.workspaceId) {
        socket.to(socket.workspaceId).emit('user-left', {
          userId: socket.userId,
          username: socket.username
        });
      }
      console.log(`User disconnected: ${socket.userId}`);
    });
  });
};