import { create } from "zustand";
import { saveAuth, clearAuth, getToken, getSavedUser, type User } from "@/lib/auth";

interface AuthState {
  user: User | null;
  token: string | null;
  isLoaded: boolean;
  setAuth: (token: string, user: User) => void;
  logout: () => void;
  loadFromStorage: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  isLoaded: false,

  setAuth: (token, user) => {
    saveAuth(token, user);
    set({ token, user });
  },

  logout: () => {
    clearAuth();
    set({ user: null, token: null });
  },

  loadFromStorage: () => {
    const token = getToken();
    const user = getSavedUser();
    set({ token, user, isLoaded: true });
  },
}));
