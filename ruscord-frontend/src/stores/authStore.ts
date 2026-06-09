import { create } from "zustand";
import { AuthStore, User } from "../types";

export const useAuthStore = create<AuthStore>((set) => ({
  user: null,
  accessToken: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,

  setUser: (user) => set({ user }),
  setAccessToken: (token) => {
    set({ accessToken: token });
  },
  setIsAuthenticated: (value) => set({ isAuthenticated: value }),
  setIsLoading: (value) => set({ isLoading: value }),
  setError: (error) => set({ error }),
  logout: () => set({ user: null, accessToken: null, isAuthenticated: false }),
}));
