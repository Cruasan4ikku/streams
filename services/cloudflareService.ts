import { DailyStat } from "../types";

// Environment variables
const CF_ACCOUNT_ID = process.env.REACT_APP_CF_ACCOUNT_ID || 'mock-account-id';
const CF_STREAM_DOMAIN = process.env.REACT_APP_CF_STREAM_DOMAIN || 'customer-m033z5x00ks6qn1.cloudflarestream.com';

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

  // 4. Get Analytics (GraphQL)
  async getVideoAnalytics(startDate: string, endDate: string, uid?: string): Promise<DailyStat[]> {
    console.log(`[GraphQL] Executing query: ${ANALYTICS_QUERY}`);
    console.log(`[GraphQL] Variables: { start: "${startDate}", end: "${endDate}", accountTag: "${CF_ACCOUNT_ID}", uid: "${uid || 'ALL'}" }`);

    // Mock Fetch - simulating the response of the GraphQL API
    return new Promise((resolve) => {
      setTimeout(() => {
        const stats: DailyStat[] = [];
        const now = new Date();
        
        // Generate mock data for last 90 days to allow for "Last Month" filtering
        const DAYS_TO_GENERATE = 90;
        const knownVideos = ['v1', 'v2', 'v3', 'v4', 'v5'];
        
        for (let i = 0; i < DAYS_TO_GENERATE; i++) {
            const d = new Date(now);
            d.setDate(d.getDate() - i);
            const dateStr = d.toISOString().split('T')[0];
            
            // Skip dates outside the requested range
            if (dateStr < startDate || dateStr > endDate) continue;

            // Iterate through our mock video IDs to generate diverse data
            knownVideos.forEach(vid => {
                // If a specific UID was requested, only generate for that one
                if (!uid || uid.includes(vid) || uid === 'ALL') {
                     // Random chance to have views on any given day
                     // v1 and v3 are more popular (Public)
                     // Bump popularity to ensure data for dashboard demo
                     const popularity = 0.4; 
                     
                     if (Math.random() < popularity) {
                         stats.push({
                            date: dateStr,
                            minutes: parseFloat((Math.random() * (vid === 'v1' ? 120 : 60)).toFixed(2)),
                            videoId: vid,
                            // Mocking origins: v2/v5 restricted to bobs-movies, others public or mixed
                            site: (vid === 'v2' || vid === 'v5') ? 'https://bobs-movies.com' : (Math.random() > 0.5 ? 'https://streamstats.com' : 'Direct')
                         });
                     }
                }
            });
        }
        resolve(stats);
      }, 600);
    });
  },

  // 5. Delete Video
  async deleteVideo(uid: string): Promise<boolean> {
    console.log(`[API] DELETE https://api.cloudflare.com/client/v4/accounts/${CF_ACCOUNT_ID}/stream/${uid}`);
    return true;
  }
};