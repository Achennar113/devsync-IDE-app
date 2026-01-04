import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User, AuthState } from '../types/auth.types';
import { api } from '../lib/api';

interface AuthActions {
  setUser: (user: User | null) => void;
  setToken: (token: string | null) => void;
  login: (token: string) => Promise<void>;
  logout: () => void;
  checkAuth: () => Promise<void>;
}

export const useAuthStore = create<AuthState & AuthActions>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,

      setUser: (user) => set({ user, isAuthenticated: !!user }),
      
      setToken: (token) => {
        if (token) {
          localStorage.setItem('token', token);
        } else {
          localStorage.removeItem('token');
        }
        set({ token });
      },

      login: async (token) => {
        try {
          set({ isLoading: true });
          get().setToken(token);
          
          const response = await api.get('/auth/me');
          set({ 
            user: response.data.user, 
            isAuthenticated: true,
            isLoading: false 
          });
        } catch (error) {
          console.error('Login error:', error);
          get().logout();
        }
      },

      logout: () => {
        get().setToken(null);
        set({ user: null, isAuthenticated: false });
      },

      checkAuth: async () => {
        const token = get().token || localStorage.getItem('token');
        
        if (!token) {
          set({ isAuthenticated: false, isLoading: false });
          return;
        }

        try {
          set({ isLoading: true });
          const response = await api.get('/auth/me');
          set({ 
            user: response.data.user, 
            token,
            isAuthenticated: true,
            isLoading: false 
          });
        } catch (error) {
          get().logout();
        }
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({ token: state.token }),
    }
  )
);
