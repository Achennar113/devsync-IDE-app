import { useEffect, useCallback } from 'react';
import { Socket } from 'socket.io-client';
import { useSessionStore } from '../store/sessionStore';
import { useAuthStore } from '../store/authStore';

interface UseSessionProps {
  socket: Socket | null;
  sessionId: string;
}

export const useSession = ({ socket, sessionId }: UseSessionProps) => {
  const { user } = useAuthStore();
  const {
    setActiveUsers,
    addActiveUser,
    removeActiveUser,
    setIsConnected,
    addMessage,
    setMessages,
  } = useSessionStore();

  // Join session
  useEffect(() => {
    if (!socket || !sessionId) return;

    socket.emit('join-session', { sessionId });

    socket.on('session-participants', ({ participants }) => {
      setActiveUsers(participants);
      setIsConnected(true);
    });

    socket.on('user-joined', ({ userId, userName, userAvatar }) => {
      addActiveUser({ userId, userName, userAvatar, socketId: '' });
    });

    socket.on('user-left', ({ userId }) => {
      removeActiveUser(userId);
    });

    // Chat handlers
    socket.emit('get-chat-history', { sessionId });

    socket.on('chat-history', ({ messages }) => {
      setMessages(messages);
    });

    socket.on('new-message', (message) => {
      addMessage(message);
    });

    return () => {
      socket.emit('leave-session', { sessionId });
      socket.off('session-participants');
      socket.off('user-joined');
      socket.off('user-left');
      socket.off('chat-history');
      socket.off('new-message');
    };
  }, [
    socket,
    sessionId,
    setActiveUsers,
    addActiveUser,
    removeActiveUser,
    setIsConnected,
    addMessage,
    setMessages,
  ]);

  // Send message
  const sendMessage = useCallback(
    (message: string) => {
      if (!socket) return;
      socket.emit('send-message', { sessionId, message });
    },
    [socket, sessionId]
  );

  // Typing indicators
  const startTyping = useCallback(() => {
    if (!socket) return;
    socket.emit('typing-start', { sessionId });
  }, [socket, sessionId]);

  const stopTyping = useCallback(() => {
    if (!socket) return;
    socket.emit('typing-stop', { sessionId });
  }, [socket, sessionId]);

  return { sendMessage, startTyping, stopTyping };
};
