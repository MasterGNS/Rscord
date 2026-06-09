import { create } from "zustand";

interface UIStore {
  sidebarOpen: boolean;
  toggleSidebar: () => void;
  setSidebarOpen: (value: boolean) => void;
  notificationCount: number;
  setNotificationCount: (count: number) => void;
}

export const useUIStore = create<UIStore>((set) => ({
  sidebarOpen: true,
  toggleSidebar: () =>
    set((state) => ({
      sidebarOpen: !state.sidebarOpen,
    })),
  setSidebarOpen: (value) => set({ sidebarOpen: value }),
  notificationCount: 0,
  setNotificationCount: (count) => set({ notificationCount: count }),
}));
