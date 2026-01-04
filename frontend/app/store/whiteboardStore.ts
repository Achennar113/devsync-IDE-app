import { create } from 'zustand';
import { WhiteboardState, Drawing, DrawingTool } from '../types/whiteboard.types';

interface WhiteboardActions {
  addDrawing: (drawing: Drawing) => void;
  clearDrawings: () => void;
  undoDrawing: () => void;
  setCurrentTool: (tool: DrawingTool) => void;
  setCurrentColor: (color: string) => void;
  setStrokeWidth: (width: number) => void;
  setIsDrawing: (isDrawing: boolean) => void;
  setDrawings: (drawings: Drawing[]) => void;
}

const initialState: WhiteboardState = {
  drawings: [],
  currentTool: 'pen',
  currentColor: '#000000',
  strokeWidth: 2,
  isDrawing: false,
};

export const useWhiteboardStore = create<WhiteboardState & WhiteboardActions>((set) => ({
  ...initialState,

  addDrawing: (drawing) =>
    set((state) => ({ drawings: [...state.drawings, drawing] })),

  clearDrawings: () => set({ drawings: [] }),

  undoDrawing: () =>
    set((state) => ({ drawings: state.drawings.slice(0, -1) })),

  setCurrentTool: (tool) => set({ currentTool: tool }),

  setCurrentColor: (color) => set({ currentColor: color }),

  setStrokeWidth: (width) => set({ strokeWidth: width }),

  setIsDrawing: (isDrawing) => set({ isDrawing }),

  setDrawings: (drawings) => set({ drawings }),
}));