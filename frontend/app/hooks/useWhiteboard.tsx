import { useEffect, useCallback } from 'react';
import { Socket } from 'socket.io-client';
import { useWhiteboardStore } from '../store/whiteboardStore';
import { Drawing } from '../types/whiteboard.types';

interface UseWhiteboardProps {
  socket: Socket | null;
  sessionId: string;
}

export const useWhiteboard = ({ socket, sessionId }: UseWhiteboardProps) => {
  const { addDrawing, clearDrawings, setDrawings } = useWhiteboardStore();

  const emitDraw = useCallback(
    (drawing: Drawing) => {
      if (!socket) return;
      socket.emit('whiteboard-draw', { sessionId, drawing });
    },
    [socket, sessionId]
  );

  const emitClear = useCallback(() => {
    if (!socket) return;
    socket.emit('whiteboard-clear', { sessionId });
    clearDrawings();
  }, [socket, sessionId, clearDrawings]);

  const emitUndo = useCallback(() => {
    if (!socket) return;
    socket.emit('whiteboard-undo', { sessionId });
  }, [socket, sessionId]);

  useEffect(() => {
    if (!socket) return;

    // Get initial whiteboard state
    socket.emit('get-whiteboard-state', { sessionId });

    socket.on('whiteboard-state', ({ drawings }) => {
      setDrawings(drawings);
    });

    socket.on('whiteboard-update', ({ drawing }) => {
      addDrawing(drawing);
    });

    socket.on('whiteboard-cleared', () => {
      clearDrawings();
    });

    socket.on('whiteboard-undo-broadcast', () => {
      // Handle undo from other users
    });

    return () => {
      socket.off('whiteboard-state');
      socket.off('whiteboard-update');
      socket.off('whiteboard-cleared');
      socket.off('whiteboard-undo-broadcast');
    };
  }, [socket, sessionId, addDrawing, clearDrawings, setDrawings]);

  return { emitDraw, emitClear, emitUndo };
};