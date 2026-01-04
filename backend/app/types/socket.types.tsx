export interface CodeChangePayload {
  sessionId: string;
  code: string;
  cursor: {
    line: number;
    column: number;
  };
}

export interface CursorMovePayload {
  sessionId: string;
  cursor: {
    line: number;
    column: number;
  };
}

export interface DrawPayload {
  sessionId: string;
  drawing: {
    type: 'path' | 'rect' | 'circle' | 'text';
    points?: number[][];
    x?: number;
    y?: number;
    width?: number;
    height?: number;
    radius?: number;
    text?: string;
    color: string;
    strokeWidth: number;
  };
}

export interface ChatMessagePayload {
  sessionId: string;
  message: string;
}

export interface LanguageChangePayload {
  sessionId: string;
  language: string;
}

export interface SocketUser {
  userId: string;
  userName: string;
  userAvatar?: string;
  socketId: string;
  sessionId: string;
}