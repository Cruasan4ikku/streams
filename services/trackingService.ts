import { ApiService } from "./api";

/**
 * TRACKING SYSTEM FRONTEND SERVICE
 * 
 * Bridges the gap between the React components and the Backend API.
 */

export const TrackingService = {

  /**
   * Calls POST /api/session
   */
  async generateSession(partnerId: string, videoId: string) {
    // Delegate to ApiService which calls the real backend
    return await ApiService.generateSession(partnerId, videoId);
  },

  /**
   * Calls POST /api/track
   */
  async trackEvent(payload: { token_id: string, event: 'play' | 'pause' | 'timeupdate' | 'ended', current_time: number }) {
    // Delegate to ApiService
    ApiService.trackEvent(payload);
  },

  /**
   * Generates the client-side JavaScript code for partners.
   */
  getIntegrationCode(tokenId: string) {
    const API_ENDPOINT = "https://contractedly-fibered-aden.ngrok-free.dev/api/track"; // Change this to your public backend URL if deploying frontend externally, e.g., "https://your-ngrok-url.ngrok.io/api/track"

    return `<!-- StreamStats Hub Tracking Code -->
<script>
(function() {
  // Configuration
  const TOKEN_ID = "${tokenId}";
  const TRACKING_ENDPOINT = "${API_ENDPOINT}";
  
  // Find the player (Standard HTML5 or Cloudflare Wrapper, or common players)
  const video = document.querySelector('video') || document.querySelector('stream') || document.querySelector('.video-player video') || document.querySelector('#video') || document.querySelector('[data-video]');
  
  if (!video) { 
    console.warn("StreamStats: No video player found. Supported selectors: 'video', 'stream', '.video-player video', '#video', '[data-video]'. Update the code if your player uses a different selector.");
    return; 
  }

  let lastTimeUpdate = 0;

  // Helper to send data
  function sendEvent(eventName, currentTime) {
    console.log('StreamStats: Sending event', eventName, 'at', currentTime);
    const data = JSON.stringify({
      token_id: TOKEN_ID,
      event: eventName,
      current_time: currentTime,
      referrer: document.referrer || window.location.origin
    });
    
    if (navigator.sendBeacon) {
      navigator.sendBeacon(TRACKING_ENDPOINT, data);
    } else {
      fetch(TRACKING_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: data,
        keepalive: true
      }).catch(e => console.error("Tracking Error:", e));
    }
  }

  // Event Listeners
  video.addEventListener('play', () => sendEvent('play', video.currentTime));
  
  video.addEventListener('pause', () => sendEvent('pause', video.currentTime));
  
  video.addEventListener('ended', () => sendEvent('ended', video.duration));
  
  video.addEventListener('timeupdate', () => {
    const now = Date.now();
    // Throttle: No more than once every 1 second for testing
    if (now - lastTimeUpdate > 1000) {
      sendEvent('timeupdate', video.currentTime);
      lastTimeUpdate = now;
    }
  });

  console.log("StreamStats: Tracking Initialized for Token " + TOKEN_ID);
})();
</script>`;
  }
};
