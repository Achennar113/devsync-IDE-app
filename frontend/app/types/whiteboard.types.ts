export interface Point {
  x: number;
  y: number;
}

export type DrawingTool = 'pen' | 'eraser' | 'rect' | 'circle' | 'text' | 'select';

export interface Drawing {
  id: string;
  type: 'path' | 'rect' | 'circle' | 'text';
  points?: Point[];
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

export interface WhiteboardState {
  drawings: Drawing[];
  currentTool: DrawingTool;
  currentColor: string;
  strokeWidth: number;
  isDrawing: boolean;
}