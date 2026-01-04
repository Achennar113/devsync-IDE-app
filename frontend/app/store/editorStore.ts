import { create } from 'zustand';
import { EditorState, UserCursor } from '../types/editor.types';

interface EditorActions {
  setCode: (code: string) => void;
  setLanguage: (language: string) => void;
  setTheme: (theme: 'vs-dark' | 'vs-light') => void;
  setFontSize: (fontSize: number) => void;
  updateCursors: (cursors: UserCursor[]) => void;
  addCursor: (cursor: UserCursor) => void;
  removeCursor: (userId: string) => void;
  reset: () => void;
}

const initialState: EditorState = {
  code: '// Start coding together!\n\nfunction hello() {\n  console.log("Welcome to DevSync!");\n}\n\nhello();',
  language: 'javascript',
  theme: 'vs-dark',
  fontSize: 14,
  cursors: [],
};

export const useEditorStore = create<EditorState & EditorActions>((set) => ({
  ...initialState,

  setCode: (code) => set({ code }),
  
  setLanguage: (language) => set({ language }),
  
  setTheme: (theme) => set({ theme }),
  
  setFontSize: (fontSize) => set({ fontSize }),
  
  updateCursors: (cursors) => set({ cursors }),
  
  addCursor: (cursor) =>
    set((state) => ({
      cursors: [
        ...state.cursors.filter((c) => c.userId !== cursor.userId),
        cursor,
      ],
    })),
  
  removeCursor: (userId) =>
    set((state) => ({
      cursors: state.cursors.filter((c) => c.userId !== userId),
    })),

  reset: () => set(initialState),
}));
