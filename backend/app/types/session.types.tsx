export interface SessionData {
  sessionId: string;
  name: string;
  owner: string;
  language: string;
  participants: ParticipantData[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface ParticipantData {
  userId: string;
  userName: string;
  userEmail: string;
  userAvatar?: string;
  joinedAt: Date;
  leftAt?: Date;
}

export interface CodeChangeData {
  sessionId: string;
  code: string;
  cursor: CursorPosition;
  userId: string;
  timestamp: number;
}

export interface CursorPosition {
  line: number;
  column: number;
}

export interface DrawingData {
  id: string;
  type: 'path' | 'rect' | 'circle' | 'text';
  points?: { x: number; y: number }[];
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  radius?: number;
  text?: string;
  color: string;
  strokeWidth: number;
  userId: string;
  userName: string;
  timestamp: number;
}

export interface ChatMessageData {
  id: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  message: string;
  timestamp: string;
}

export interface ExecutionResult {
  output: string;
  status: 'success' | 'error';
  executionTime?: number;
  error?: string;
}

export interface SessionStats {
  sessionId: string;
  name: string;
  participantCount: number;
  activityCount: number;
  createdAt: Date;
  lastActive: Date;
}
