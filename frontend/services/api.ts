import {
  User,
  UserRole,
  Video,
  DailyStat,
  SubscriptionPlan,
  AuthProvider,
} from "../types";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
} from "firebase/auth";
import { auth, googleProvider } from "./firebase";
// Base URL for backend API (must point to Express)
const BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:3000/api"
).replace(/\/$/, "");

// JWT Token management
let authToken: string | null = null;

export const setAuthToken = (token: string | null) => {
  authToken = token;
  if (token) {
    localStorage.setItem("authToken", token);
  } else {
    localStorage.removeItem("authToken");
  }
};

export const getAuthToken = (): string | null => {
  if (!authToken) {
    authToken = localStorage.getItem("authToken");
  }
  return authToken;
};

// Helper to handle fetch errors
const fetchWithAuth = async (url: string, options: RequestInit = {}) => {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };

  // Add JWT token if available
  const token = getAuthToken();
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  try {
    const res = await fetch(url, { ...options, headers });
    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      if (res.status === 404) console.error(`[API] 404 Not Found: ${url}`);
      throw new Error(
        errData.error || `Request failed with status ${res.status}`,
      );
    }
    return res;
  } catch (err) {
    const error = err as Error;
    if (error.name === "TypeError" && error.message === "Failed to fetch") {
      throw new Error(
        `Cannot connect to backend at ${url}. Ensure 'node backend/server.js' is running on port 3000.`,
      );
    }
    throw err;
  }
};

export const ApiService = {
  // --- AUTH ---

  async register(
    name: string,
    email: string,
    password: string,
    role: UserRole,
  ) {
    // 1. Реєстрація у Firebase
    const cred = await createUserWithEmailAndPassword(auth, email, password);

    // 2. Зберігаємо імʼя у Firebase
    await updateProfile(cred.user, { displayName: name });

    // 3. Отримуємо Firebase ID Token
    const firebaseToken = await cred.user.getIdToken(true);

    // 4. Передаємо token на backend
    const res = await fetch(`${BASE_URL}/auth/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${firebaseToken}`,
      },
    });

    if (!res.ok) {
      throw new Error("Backend auth failed");
    }

    const userData = (await res.json()) as User & { token: string };

    // 5. Зберігаємо JWT від бекенду
    if (userData.token) {
      setAuthToken(userData.token);
    }

    const { token, ...user } = userData;
    return user;
  },
  async logout() {
    // 1. Вийти з Firebase
    await auth.signOut();

    // 2. Очистити JWT
    setAuthToken(null);

    // 3. (опціонально) сказати бекенду
    // await fetch(`${BASE_URL}/auth/logout`, { method: "POST" });

    return true;
  },
  async loginWithGoogle() {
    const cred = await signInWithPopup(auth, googleProvider);
    const firebaseUser = cred.user;

    const idToken = await firebaseUser.getIdToken();

    const res = await fetch(`${BASE_URL}/auth/google`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${idToken}`,
      },
      body: JSON.stringify({
        name: firebaseUser.displayName,
        email: firebaseUser.email,
        firebaseUid: firebaseUser.uid,
        provider: "GOOGLE",
      }),
    });

    if (!res.ok) {
      throw new Error("Google login failed");
    }

    const userData = await res.json();
    setAuthToken(userData.token);
    return userData;
  },
  async getCurrentUser() {
    const res = await fetchWithAuth(`${BASE_URL}/auth/me`);
    return (await res.json()) as User;
  },
  async login(email: string, password: string) {
    // 1. Логін у Firebase
    const cred = await signInWithEmailAndPassword(auth, email, password);
    const firebaseUser = cred.user;

    // 2. Отримуємо Firebase ID Token
    const idToken = await firebaseUser.getIdToken();

    // 3. Відправляємо токен на бек
    const res = await fetch(`${BASE_URL}/auth/login`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${idToken}`,
      },
    });

    const userData = (await res.json()) as User & { token: string };

    // 4. Зберігаємо JWT бекенда
    if (userData.token) {
      setAuthToken(userData.token);
    }

    const { token, ...user } = userData;
    return user;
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
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updates),
    });
    return (await res.json()) as User;
  },

  async deleteUser(id: string) {
    await fetchWithAuth(`${BASE_URL}/users/${id}`, { method: "DELETE" });
  },

  // --- VIDEOS ---
  async getVideos(page: number, limit: number, userId?: string) {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
    });
    if (userId) params.append("userId", userId);
    const res = await fetchWithAuth(`${BASE_URL}/videos?${params}`);
    return (await res.json()) as { data: Video[]; total: number };
  },

  async addVideo(videoData: Partial<Video>) {
    const res = await fetchWithAuth(`${BASE_URL}/videos`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(videoData),
    });
    return await res.json();
  },

  async updateVideo(id: string, updates: Partial<Video>) {
    await fetchWithAuth(`${BASE_URL}/videos/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updates),
    });
  },

  async deleteVideo(id: string) {
    await fetchWithAuth(`${BASE_URL}/videos/${id}`, { method: "DELETE" });
  },

  // --- STATS ---
  async getStats(userId?: string, startDate?: string, endDate?: string) {
    const params = new URLSearchParams();
    if (userId) params.append("userId", userId);
    if (startDate) params.append("startDate", startDate);
    if (endDate) params.append("endDate", endDate);

    const res = await fetchWithAuth(`${BASE_URL}/stats?${params}`);
    return (await res.json()) as DailyStat[];
  },

  // --- SUBSCRIPTIONS ---
  async upgradeSubscription(userId: string, newPlan: SubscriptionPlan) {
    return this.updateUser(userId, { plan: newPlan });
  },

  async cancelSubscription(userId: string) {
    await this.updateUser(userId, { plan: SubscriptionPlan.FREE });
    return { success: true, message: "Subscription cancelled" };
  },

  // --- TRACKING / SESSIONS ---
  async generateSession(partnerId: string, videoId: string) {
    const res = await fetchWithAuth(`${BASE_URL}/session`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ partnerId, videoId }),
    });
    return await res.json();
  },

  // --- CLOUDFLARE DIRECT UPLOAD ---
  async getDirectUploadUrl(title?: string) {
    const res = await fetchWithAuth(`${BASE_URL}/videos/direct-upload-url`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: title }),
    });
    return (await res.json()) as { uploadUrl: string; uid: string };
  },

  async trackEvent(payload: any) {
    fetch(`${BASE_URL}/track`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      keepalive: true,
    }).catch((e) => console.error("Tracking Error:", e));
  },
};
