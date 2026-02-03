import { DailyStat } from "../../types";

// Environment variables
const CF_ACCOUNT_ID = import.meta.env.REACT_APP_CF_ACCOUNT_ID;
const CF_STREAM_DOMAIN = import.meta.env.REACT_APP_CF_STREAM_DOMAIN;

// The GraphQL query provided for analytics
const ANALYTICS_QUERY = `
query VideoAnalytics($uid: String!, $accountTag: String!, $start: Date!, $end: Date!) {
  viewer {
    accounts(filter: { accountTag: $accountTag }) {
      videoPlaybackEventsAdaptiveGroups(
        filter: { uid: $uid, date_geq: $start, date_leq: $end }
        limit: 100
      ) {
        sum { timeViewedMinutes }
        dimensions { uid }
      }
    }
  }
}
`;

// Mock Cloudflare Service
export const CloudflareService = {
  
  // 1. Upload Video (Direct Upload via Signed URL)
  async getDirectUploadUrl(): Promise<{ uploadUrl: string; uid: string }> {
    console.log("Fetching direct upload URL from Cloudflare...");
    return new Promise((resolve) => {
      setTimeout(() => {
        const uid = `cf-${Math.random().toString(36).substr(2, 9)}`;
        resolve({
          uploadUrl: `https://upload.videodelivery.net/${uid}`,
          uid: uid
        });
      }, 800);
    });
  },

  /**
   * 2. Generate Signed URL for playback (FRONTEND SIMULATION)
   * 
   * NOTE: The REAL backend implementation is now available in `backend/server.js`.
   * The backend code strictly enforces Domain Locking by verifying the request origin.
   * 
   * In this frontend simulation, we mimic that logic by generating a mock token URL.
   */
  async getSignedPlaybackUrl(videoUid: string, allowedOrigins: string[] = []): Promise<string> {
    console.log(`[Frontend-Sim] Requesting Token for Video: ${videoUid}`);
    console.log(`[Frontend-Sim] Access Restrictions: ${allowedOrigins.length > 0 ? allowedOrigins.join(', ') : 'None'}`);

    const originTag = allowedOrigins.length > 0 
        ? `locked-to-${allowedOrigins.map(s => s.replace(/[^a-z0-9]/gi, '')).join('-')}` 
        : 'unlocked';
        
    const mockToken = `mock-jwt-${originTag}-${Date.now()}`;
    
    // Simulate network delay
    await new Promise(r => setTimeout(r, 100));

    return `https://${CF_STREAM_DOMAIN}/${videoUid}/manifest/video.m3u8?token=${mockToken}`;
  },

  // 3. Get Embed Code
  getEmbedCode(videoUid: string): string {
    return `<iframe
  src="https://${CF_STREAM_DOMAIN}/${videoUid}/iframe"
  style="border: none"
  height="720"
  width="1280"
  allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture;"
  allowfullscreen="true"
></iframe>`;
  },

  async getVideoAnalytics(startDate: string, endDate: string, uid?: string): Promise<DailyStat[]> {
    try {
      // Call the real backend
      const response = await fetch(`/api/cloudflare-analytics?startDate=${startDate}&endDate=${endDate}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      // Transform to DailyStat format
      return data.map(item => ({
        date: startDate, // Note: CloudFlare aggregates, so using startDate; adjust if per-day data available
        minutes: item.sum.minutesViewed,
        videoId: item.dimensions.uid,
        site: 'CloudFlare'
      }));
    } catch (error) {
      console.error('Error fetching CloudFlare analytics:', error);
      throw error;
    }
  },

  // 5. Delete Video
  async deleteVideo(uid: string): Promise<boolean> {
    console.log(`[API] DELETE https://api.cloudflare.com/client/v4/accounts/${CF_ACCOUNT_ID}/stream/${uid}`);
    return true;
  }
};