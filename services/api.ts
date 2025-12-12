import { User, UserRole, Video, DailyStat, SubscriptionPlan, AuthProvider } from '../types';

// Base URL for backend API (must point to Express)
const BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3000/api').replace(/\/$/, '');

// Helper to handle fetch errors
const fetchWithAuth = async (url: string, options: RequestInit = {}) => {
  try {
    const res = await fetch(url, options);
    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      if (res.status === 404) console.error(`[API] 404 Not Found: ${url}`);
      throw new Error(errData.error || `Request failed with status ${res.status}`);
    }
    return res;
  } catch (err) {
    const error = err as Error;
    if (error.name === 'TypeError' && error.message === 'Failed to fetch') {
      throw new Error(
        `Cannot connect to backend at ${url}. Ensure 'node backend/server.js' is running on port 3000.`
      );
    }
    throw err;
  }
};

export const ApiService = {
  // --- AUTH ---
  async login(email: string, password?: string, isSocial = false, name?: string, provider?: AuthProvider) {
    const res = await fetchWithAuth(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, isSocial, name, provider }),
    });
    return (await res.json()) as User;
  },

  async register(name: string, email: string, role: UserRole) {
    const res = await fetchWithAuth(`${BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, role }),
    });
    return (await res.json()) as User;
  },

  // --- USERS ---
  async getUsersPaginated(page: number, limit: number, filters?: any) {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
      ...(filters || {}),
    });
    const res = await fetchWithAuth(`${BASE_URL}/users?${params}`);
    return (await res.json()) as { data: User[]; total: number };
  },

  // helper for UI that needs all clients (Admin Console, video upload, etc.)
  async getAllUsers() {
    const res = await fetchWithAuth(`${BASE_URL}/users?limit=1000`);
    const json = await res.json();
    return json.data as User[];
  },

  async updateUser(id: string, updates: Partial<User>) {
    const res = await fetchWithAuth(`${BASE_URL}/users/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    });
    return (await res.json()) as User;
  },

  async deleteUser(id: string) {
    await fetchWithAuth(`${BASE_URL}/users/${id}`, { method: 'DELETE' });
  },

  // --- VIDEOS ---
  async getVideos(page: number, limit: number, userId?: string) {
    const params = new URLSearchParams({ page: page.toString(), limit: limit.toString() });
    if (userId) params.append('userId', userId);
    const res = await fetchWithAuth(`${BASE_URL}/videos?${params}`);
    return (await res.json()) as { data: Video[]; total: number };
  },

  async addVideo(videoData: Partial<Video>) {
    const res = await fetchWithAuth(`${BASE_URL}/videos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(videoData),
    });
    return await res.json();
  },

  async updateVideo(id: string, updates: Partial<Video>) {
    await fetchWithAuth(`${BASE_URL}/videos/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    });
  },

  async deleteVideo(id: string) {
    await fetchWithAuth(`${BASE_URL}/videos/${id}`, { method: 'DELETE' });
  },

  // --- STATS ---
  async getStats(userId?: string, startDate?: string, endDate?: string) {
    const params = new URLSearchParams();
    if (userId) params.append('userId', userId);
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);

    const res = await fetchWithAuth(`${BASE_URL}/stats?${params}`);
    return (await res.json()) as DailyStat[];
  },

  // --- SUBSCRIPTIONS ---
  async upgradeSubscription(userId: string, newPlan: SubscriptionPlan) {
    return this.updateUser(userId, { plan: newPlan });
  },

  async cancelSubscription(userId: string) {
    await this.updateUser(userId, { plan: SubscriptionPlan.FREE });
    return { success: true, message: 'Subscription cancelled' };
  },

  // --- TRACKING / SESSIONS ---
  async generateSession(partnerId: string, videoId: string) {
    const res = await fetchWithAuth(`${BASE_URL}/session`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ partnerId, videoId }),
    });
    return await res.json();
  },

  // --- CLOUDFLARE DIRECT UPLOAD ---
  async getDirectUploadUrl(title?: string) {
    const res = await fetchWithAuth(`${BASE_URL}/videos/direct-upload-url`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title }),
    });
    return (await res.json()) as { uploadUrl: string; uid: string };
  },

  async trackEvent(payload: any) {
    fetch(`${BASE_URL}/track`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      keepalive: true,
    }).catch((e) => console.error('Tracking Error:', e));
  },
};