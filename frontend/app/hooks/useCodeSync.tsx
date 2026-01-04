import { useEffect, useCallback, useRef } from 'react';
import { Socket } from 'socket.io-client';
import { useEditorStore } from '../store/editorStore';
import { CursorPosition } from '../types/editor.types';
import { getUserColor } from '../lib/utils';

interface UseCodeSyncProps {
  socket: Socket | null;
  sessionId: string;
}

export const useCodeSync = ({ socket, sessionId }: UseCodeSyncProps) => {
  const { setCode, addCursor, removeCursor, setLanguage } = useEditorStore();
  const debounceTimer = useRef<NodeJS.Timeout | null>(null);

  // Emit code changes (debounced)
  const emitCodeChange = useCallback(
    (code: string, cursor: CursorPosition) => {
      if (!socket) return;

      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current);
      }

      debounceTimer.current = setTimeout(() => {
        socket.emit('code-change', { sessionId, code, cursor });
      }, 100); // 100ms debounce
    },
    [socket, sessionId]
  );

  // Emit cursor movements (throttled)
  const emitCursorMove = useCallback(
    (cursor: CursorPosition) => {
      if (!socket) return;
      socket.emit('cursor-move', { sessionId, cursor });
    },
    [socket, sessionId]
  );

  // Emit language change
  const emitLanguageChange = useCallback(
    (language: string) => {
      if (!socket) return;
      socket.emit('language-change', { sessionId, language });
    },
    [socket, sessionId]
  );

  // Listen for updates
  useEffect(() => {
    if (!socket) return;

    // Get initial session data
    socket.emit('get-session-data', { sessionId });

    socket.on('session-data', ({ code, language }) => {
      setCode(code);
      setLanguage(language);
    });

    socket.on('code-update', ({ code, userId, userName, cursor }) => {
      setCode(code);
      if (cursor) {
        addCursor({
          userId,
          userName,
          cursor,
          color: getUserColor(userId),
        });
      }
    });

    socket.on('cursor-update', ({ userId, userName, cursor }) => {
      addCursor({
        userId,
        userName,
        cursor,
        color: getUserColor(userId),
      });
    });

    socket.on('language-update', ({ language }) => {
      setLanguage(language);
    });

    socket.on('user-left', ({ userId }) => {
      removeCursor(userId);
    });

    return () => {
      socket.off('session-data');
      socket.off('code-update');
      socket.off('cursor-update');
      socket.off('language-update');
      socket.off('user-left');
    };
  }, [socket, sessionId, setCode, setLanguage, addCursor, removeCursor]);

  return { emitCodeChange, emitCursorMove, emitLanguageChange };
};