import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB } from '../src/config/db';
import { redisClient } from './config/redis';
import authRoutes from './routes/auth';
import workspaceRoutes from './routes/workspace';
import notesRoutes from './routes/notes';
import { setupSocketHandlers } from './socket/handlers';
import executeRoute from './routes/execute';

dotenv.config();

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: 'http://localhost:3000',
    credentials: true
  }
});

// Middleware
app.use(cors({ origin: 'http://localhost:3000', credentials: true }));
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/workspace', workspaceRoutes);
app.use('/api/notes', notesRoutes);
//execute route
app.use('/api/execute', executeRoute);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Setup Socket.IO
setupSocketHandlers(io);

// Connect to databases
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();
    await redisClient.connect();
    
    httpServer.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`📝 MongoDB connected`);
      console.log(`🔴 Redis connected`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();

export { io };