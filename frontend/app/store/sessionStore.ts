import { create } from 'zustand';
import { Session, ActiveUser } from '../types/session.types';
import { ChatMessage } from '../types/chat.types';

interface SessionState {
  currentSession: Session | null;
  activeUsers: ActiveUser[];
  messages: ChatMessage[];
  isConnected: boolean;
}

interface SessionActions {
  setCurrentSession: (session: Session | null) => void;
  setActiveUsers: (users: ActiveUser[]) => void;
  addActiveUser: (user: ActiveUser) => void;
  removeActiveUser: (userId: string) => void;
  addMessage: (message: ChatMessage) => void;
  setMessages: (messages: ChatMessage[]) => void;
  setIsConnected: (isConnected: boolean) => void;
  reset: () => void;
}

const initialState: SessionState = {
  currentSession: null,
  activeUsers: [],
  messages: [],
  isConnected: false,
};

export const useSessionStore = create<SessionState & SessionActions>((set) => ({
  ...initialState,

  setCurrentSession: (session) => set({ currentSession: session }),

  setActiveUsers: (users) => set({ activeUsers: users }),

  addActiveUser: (user) =>
    set((state) => ({
      activeUsers: [
        ...state.activeUsers.filter((u) => u.userId !== user.userId),
        user,
      ],
    })),

  removeActiveUser: (userId) =>
    set((state) => ({
      activeUsers: state.activeUsers.filter((u) => u.userId !== userId),
    })),

  addMessage: (message) =>
    set((state) => ({ messages: [...state.messages, message] })),

  setMessages: (messages) => set({ messages }),

  setIsConnected: (isConnected) => set({ isConnected }),

  reset: () => set(initialState),
}));