
export enum UserRole {
  ADMIN = 'ADMIN',
  USER = 'USER',
}

export enum UserStatus {
  ACTIVE = 'ACTIVE',
  BLOCKED = 'BLOCKED',
}

export enum SubscriptionPlan {
  FREE = 'FREE',  // 20 mins
  BASIC = 'BASIC', // 1000 mins
  PRO = 'PRO',     // 10000 mins
}

export type AuthProvider = 'EMAIL' | 'GOOGLE' | 'FACEBOOK';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  websiteUrl: string;
  plan: SubscriptionPlan;
  usageMinutes: number; // Total minutes used in current period
  billingCycleStart: string;
  provider: AuthProvider;
  lastActive?: string;
}

export interface Video {
  id: string;
  cfUid: string; // Cloudflare Stream UID
  title: string;
  filename: string;
  accessType: 'PUBLIC' | 'RESTRICTED';
  allowedUserIds: string[]; // For restricted videos
  allowedOrigins: string[]; // Derived from allowed users
  uploadDate: string;
  duration: number; // in minutes
  status: 'ready' | 'processing' | 'error';
  thumbnailUrl?: string;
  playbackUrl?: string; // The public or signed URL
  localUrl?: string; // For locally uploaded files in the mock environment
  isOriginal: boolean; // True if this is the original video
  originalId?: string; // If this is a copy, the id of the original video
}

export interface DailyStat {
  date: string;
  minutes: number;
  site?: string;
  videoId?: string;
}

// --- Tracking System Architecture Types ---

export interface StreamSession {
  token_id: string; // UUID
  video_id: string;
  partner_id: string; // User ID
  issued_at: string;
  expires_at: string;
  signed_url: string;
}

export interface TrackingEvent {
  id: string;
  token_id: string;
  event: 'play' | 'pause' | 'timeupdate' | 'ended';
  current_time: number;
  server_timestamp: string;
}

// ------------------------------------------

export const PLAN_LIMITS = {
  [SubscriptionPlan.FREE]: 20,
  [SubscriptionPlan.BASIC]: 1000,
  [SubscriptionPlan.PRO]: 10000,
};

export const PLAN_PRICES = {
  [SubscriptionPlan.FREE]: 0,
  [SubscriptionPlan.BASIC]: 29,
  [SubscriptionPlan.PRO]: 99,
};
