import { create } from "zustand";
import { api } from "./api";

interface User {
  id: string;
  email: string;
  full_name: string;
  timezone: string;
  role: string;
  onboarding_completed: boolean;
  work_type?: string;
  work_hours_target?: number;
  sleep_target?: number;
  primary_goal?: string;
  experience_level?: string;
  daily_reminder_time?: string;
  weekly_report_enabled: boolean;
  notification_enabled: boolean;
  last_checkin?: string;
  created_at?: string;
}

interface AppState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  sidebarCollapsed: boolean;

  // Actions
  setUser: (user: User | null) => void;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, fullName: string) => Promise<void>;
  logout: () => void;
  loadUser: () => Promise<void>;
  toggleSidebar: () => void;
}

export const useStore = create<AppState>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,
  sidebarCollapsed: false,

  setUser: (user) => set({ user, isAuthenticated: !!user }),

  login: async (email, password) => {
    const response = await api.login({ email, password });
    api.setToken(response.access_token);
    localStorage.setItem("peaktrack_refresh_token", response.refresh_token);
    localStorage.setItem("peaktrack_user", JSON.stringify(response.user));
    set({ user: response.user, isAuthenticated: true });
  },

  register: async (email, password, fullName) => {
    const response = await api.register({ email, password, full_name: fullName });
    api.setToken(response.access_token);
    localStorage.setItem("peaktrack_refresh_token", response.refresh_token);
    localStorage.setItem("peaktrack_user", JSON.stringify(response.user));
    set({ user: response.user, isAuthenticated: true });
  },

  logout: () => {
    api.clearToken();
    set({ user: null, isAuthenticated: false });
  },

  loadUser: async () => {
    try {
      const token = api.getToken();
      if (!token) {
        set({ isLoading: false });
        return;
      }
      const user = await api.getMe();
      set({ user, isAuthenticated: true, isLoading: false });
    } catch {
      api.clearToken();
      set({ user: null, isAuthenticated: false, isLoading: false });
    }
  },

  toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
}));
