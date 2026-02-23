const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

interface ApiOptions {
  method?: string;
  body?: any;
  headers?: Record<string, string>;
}

class ApiClient {
  private token: string | null = null;

  setToken(token: string) {
    this.token = token;
    if (typeof window !== "undefined") {
      localStorage.setItem("peaktrack_token", token);
    }
  }

  getToken(): string | null {
    if (this.token) return this.token;
    if (typeof window !== "undefined") {
      this.token = localStorage.getItem("peaktrack_token");
    }
    return this.token;
  }

  clearToken() {
    this.token = null;
    if (typeof window !== "undefined") {
      localStorage.removeItem("peaktrack_token");
      localStorage.removeItem("peaktrack_refresh_token");
      localStorage.removeItem("peaktrack_user");
    }
  }

  async request<T>(endpoint: string, options: ApiOptions = {}): Promise<T> {
    const { method = "GET", body, headers = {} } = options;

    const token = this.getToken();
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    if (body) {
      headers["Content-Type"] = "application/json";
    }

    const response = await fetch(`${API_BASE}${endpoint}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });

    if (response.status === 401) {
      this.clearToken();
      if (typeof window !== "undefined") {
        window.location.href = "/login";
      }
      throw new Error("Unauthorized");
    }

    if (!response.ok) {
      const error = await response.json().catch(() => ({ detail: "Request failed" }));
      throw new Error(error.detail || "Request failed");
    }

    if (response.status === 204) {
      return {} as T;
    }

    return response.json();
  }

  // Auth
  async register(data: { email: string; password: string; full_name: string }) {
    return this.request<any>("/auth/register", { method: "POST", body: data });
  }

  async login(data: { email: string; password: string }) {
    return this.request<any>("/auth/login", { method: "POST", body: data });
  }

  async getMe() {
    return this.request<any>("/auth/me");
  }

  async updateMe(data: any) {
    return this.request<any>("/auth/me", { method: "PUT", body: data });
  }

  async completeOnboarding(data: any) {
    return this.request<any>("/auth/onboarding", { method: "POST", body: data });
  }

  async changePassword(current_password: string, new_password: string) {
    return this.request<{ message: string }>("/auth/change-password", {
      method: "POST",
      body: { current_password, new_password },
    });
  }

  async forgotPassword(email: string) {
    const res = await fetch(`${API_BASE}/auth/forgot-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.detail || "Request failed");
    return data as { message: string; reset_token?: string };
  }

  async resetPassword(token: string, new_password: string) {
    const res = await fetch(`${API_BASE}/auth/reset-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, new_password }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.detail || "Request failed");
    return data as { message: string };
  }

  // Check-ins
  async createCheckin(data: any) {
    return this.request<any>("/checkins/", { method: "POST", body: data });
  }

  async getTodayCheckin() {
    return this.request<any>("/checkins/today");
  }

  async getCheckinHistory(days = 30) {
    return this.request<any[]>(`/checkins/history?days=${days}`);
  }

  async getCheckinSummary(days = 30) {
    return this.request<any>(`/checkins/summary?days=${days}`);
  }

  async updateCheckin(logDate: string, data: any) {
    return this.request<any>(`/checkins/${logDate}`, { method: "PUT", body: data });
  }

  // Habits
  async getHabits(includeArchived = false) {
    return this.request<any[]>(`/habits/?include_archived=${includeArchived}`);
  }

  async createHabit(data: any) {
    return this.request<any>("/habits/", { method: "POST", body: data });
  }

  async updateHabit(habitId: string, data: any) {
    return this.request<any>(`/habits/${habitId}`, { method: "PUT", body: data });
  }

  async deleteHabit(habitId: string) {
    return this.request<any>(`/habits/${habitId}`, { method: "DELETE" });
  }

  async logHabit(data: any) {
    return this.request<any>("/habits/log", { method: "POST", body: data });
  }

  // Goals
  async getGoals(status?: string) {
    const query = status ? `?status=${status}` : "";
    return this.request<any[]>(`/goals/${query}`);
  }

  async createGoal(data: any) {
    return this.request<any>("/goals/", { method: "POST", body: data });
  }

  async updateGoal(goalId: string, data: any) {
    return this.request<any>(`/goals/${goalId}`, { method: "PUT", body: data });
  }

  async addGoalProgress(goalId: string, value: number) {
    return this.request<any>(`/goals/${goalId}/progress`, { method: "POST", body: { value } });
  }

  async deleteGoal(goalId: string) {
    return this.request<any>(`/goals/${goalId}`, { method: "DELETE" });
  }

  // Analytics
  async getDashboard() {
    return this.request<any>("/analytics/dashboard");
  }

  async getAnalytics(days = 30) {
    return this.request<any>(`/analytics/data?days=${days}`);
  }

  async getBurnout() {
    return this.request<any>("/analytics/burnout");
  }

  async getInsights(unreadOnly = false) {
    return this.request<any[]>(`/analytics/insights?unread_only=${unreadOnly}`);
  }

  async updateInsight(insightId: string, data: any) {
    return this.request<any>(`/analytics/insights/${insightId}`, { method: "PUT", body: data });
  }

  async markAllInsightsRead() {
    return this.request<any>("/analytics/insights/mark-all-read", { method: "POST" });
  }

  // Events
  async trackEvent(eventType: string, category: string, data?: string) {
    return this.request<any>("/events/track", {
      method: "POST",
      body: { event_type: eventType, event_category: category, event_data: data },
    });
  }
}

export const api = new ApiClient();
