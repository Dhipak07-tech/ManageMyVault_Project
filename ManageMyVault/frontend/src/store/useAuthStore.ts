import { create } from 'zustand';

interface User {
  id: string;
  email: string;
  roles: string[];
}

interface AuthState {
  token: string | null;
  refreshToken: string | null;
  user: User | null;
  setAuth: (token: string, refreshToken: string, user: User) => void;
  setToken: (token: string, refreshToken: string) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  token: null,
  refreshToken: localStorage.getItem('vault_refresh_token') || null,
  user: null,
  setAuth: (token, refreshToken, user) => {
    localStorage.setItem('vault_refresh_token', refreshToken);
    set({ token, refreshToken, user });
  },
  setToken: (token, refreshToken) => {
    localStorage.setItem('vault_refresh_token', refreshToken);
    set({ token, refreshToken });
  },
  logout: () => {
    localStorage.removeItem('vault_refresh_token');
    set({ token: null, refreshToken: null, user: null });
  },
}));
