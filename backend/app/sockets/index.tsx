import { Server, Socket } from 'socket.io';
import { verifyToken } from '../utils/jwt';
import { User } from '../models/User';
import { codeSocketHandlers } from './code.socket';
import { whiteboardSocketHandlers } from './whiteboard.socket';
import { chatSocketHandlers } from './chat.socket';

interface AuthenticatedSocket extends Socket {
  userId?: string;
  userName?: string;
  userAvatar?: string;
}

export const initializeSocketHandlers = (io: Server) => {
  // Authentication middleware
  io.use(async (socket: AuthenticatedSocket, next) => {
    try {
      const token = socket.handshake.auth.token;

      if (!token) {
        return next(new Error('Authentication required'));
      }

      const decoded = verifyToken(token);
      const user = await User.findById(decoded.userId);

      if (!user) {
        return next(new Error('User not found'));
      }

      socket.userId = user._id.toString();
      socket.userName = user.name;
      socket.userAvatar = user.avatar;

      next();
    } catch (error) {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket: AuthenticatedSocket) => {
    console.log(`✅ User connected: ${socket.userName} (${socket.id})`);

    // Handle joining a session
    socket.on('join-session', async ({ sessionId }) => {
      socket.join(sessionId);
      
      // Notify others
      socket.to(sessionId).emit('user-joined', {
        userId: socket.userId,
        userName: socket.userName,
        userAvatar: socket.userAvatar,
      });

      // Send current participants
      const sockets = await io.in(sessionId).fetchSockets();
      const participants = sockets.map((s: any) => ({
        userId: s.userId,
        userName: s.userName,
        userAvatar: s.userAvatar,
        socketId: s.id,
      }));

      socket.emit('session-participants', { participants });

      console.log(`👥 ${socket.userName} joined session: ${sessionId}`);
    });

    // Handle leaving a session
    socket.on('leave-session', ({ sessionId }) => {
      socket.leave(sessionId);
      socket.to(sessionId).emit('user-left', {
        userId: socket.userId,
        userName: socket.userName,
      });
      console.log(`👋 ${socket.userName} left session: ${sessionId}`);
    });

    // Register handlers
    codeSocketHandlers(io, socket as AuthenticatedSocket);
    whiteboardSocketHandlers(io, socket as AuthenticatedSocket);
    chatSocketHandlers(io, socket as AuthenticatedSocket);

    // Handle disconnection
    socket.on('disconnect', () => {
      console.log(`❌ User disconnected: ${socket.userName} (${socket.id})`);
    });
  });
};