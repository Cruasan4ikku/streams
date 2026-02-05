require("dotenv").config(); 

const JWK_B64 = process.env.JWK_B64 || ""; 
const KEY_ID = process.env.KEY_ID || "";
const { webcrypto } = require('crypto');

function base64UrlFromBytes(bytes) {
  return Buffer.from(bytes)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}
function base64UrlFromString(str) {
  return base64UrlFromBytes(Buffer.from(str, 'utf8'));
}
function decodeB64ToUtf8(b64) {
  return Buffer.from(b64, 'base64').toString('utf8');
}

async function signVideoJWT(videoId, expiresInSec = 3600) {
  if (!JWK_B64 || !KEY_ID) throw new Error('Missing JWK_B64 or KEY_ID');
  const now = Math.floor(Date.now() / 1000);
  const exp = now + expiresInSec;
  const header = { alg: 'RS256', kid: KEY_ID };
  const payload = { sub: videoId, kid: KEY_ID, nbf: now, exp };
  const unsigned = `${base64UrlFromString(JSON.stringify(header))}.${base64UrlFromString(JSON.stringify(payload))}`;
  const jwkJson = decodeB64ToUtf8(JWK_B64);
  const jwk = JSON.parse(jwkJson);
  const key = await webcrypto.subtle.importKey(
    'jwk',
    jwk,
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await webcrypto.subtle.sign(
    { name: 'RSASSA-PKCS1-v1_5' },
    key,
    Buffer.from(unsigned)
  );
  return `${unsigned}.${base64UrlFromBytes(new Uint8Array(sig))}`;
}

const fs = require("fs");
const { pipeline } = require("stream/promises");

let fetch;
try {
  fetch = require('node-fetch');
  if (fetch.default) fetch = fetch.default;
} catch (e) {
  if (typeof globalThis.fetch === 'function') {
    fetch = globalThis.fetch;
  } else {
    throw new Error('node-fetch is not installed. Please run: npm install node-fetch');
  }
}

async function main() {

  const CF_API_TOKEN = process.env.CF_API_TOKEN;
  const CF_ACCOUNT_ID = process.env.CF_ACCOUNT_ID;
  let VIDEO_UID = process.env.VIDEO_UID || "";
  console.log('Raw VIDEO_UID:', JSON.stringify(VIDEO_UID));
  VIDEO_UID = VIDEO_UID.trim().replace(/^['"`]+|['"`;]+$/g, '');
  console.log('Sanitized VIDEO_UID:', JSON.stringify(VIDEO_UID));

  if (!CF_API_TOKEN || !CF_ACCOUNT_ID) {
    throw new Error("Missing CF_API_TOKEN or CF_ACCOUNT_ID");
  }
  if (!VIDEO_UID) {
    throw new Error("Missing VIDEO_UID. Set it in your environment variables or code.");
  }

  const headers = {
    Authorization: `Bearer ${CF_API_TOKEN}`,
  };

  console.log("Account ID:", CF_ACCOUNT_ID);

  const verifyRes = await fetch(
    "https://api.cloudflare.com/client/v4/user/tokens/verify",
    { headers }
  );
  console.log(await verifyRes.json());

  if (!/^[a-f0-9]{32}$/.test(VIDEO_UID)) {
    throw new Error(`VIDEO_UID appears invalid: "${VIDEO_UID}"`);
  }

  const tokenRes = await fetch(
    `https://api.cloudflare.com/client/v4/accounts/${CF_ACCOUNT_ID}/stream/${VIDEO_UID}/token`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${CF_API_TOKEN}`,
      },
    }
  );
  const tokenJson = await tokenRes.json();
  if (!tokenJson.success) {
    console.error('Cloudflare API error:', tokenJson.errors);
    if (tokenJson.errors && Array.isArray(tokenJson.errors)) {
      for (const err of tokenJson.errors) {
        if (err.code === 10003) {
          console.error('Cloudflare 10003: Not Found. Check that VIDEO_UID and CF_ACCOUNT_ID are correct and the video exists in your account.');
        }
      }
    }
    throw new Error('Failed to get signed token');
  }
  const token = tokenJson.result?.token;
  if (!token) {
    console.error('Unexpected token response:', tokenJson);
    throw new Error("No token returned");
  }


  const customerDomain = "customer-ponh772jlaezhbud.cloudflarestream.com";
  const thumbnailUrl = `https://${customerDomain}/${token}/thumbnails/thumbnail.jpg`;
  const res = await fetch(thumbnailUrl);

  await pipeline(res.body, fs.createWriteStream("thumbnail.jpg"));
  console.log("Thumbnail saved");

  const videoUrl = `https://${customerDomain}/${token}/manifest/video.mp4`;
  const videoRes = await fetch(videoUrl);

  if (!videoRes.ok) {
    throw new Error(`Failed to download video: ${videoRes.status}`);
  }

  await pipeline(videoRes.body, fs.createWriteStream("video.mp4"));
  console.log("Video saved to video.mp4");
}

/**
 * Generate a Cloudflare Stream playback URL with JWT token
 * @param {string} videoId - The Cloudflare Stream video UID
 * @returns {Promise<string>} - The playback URL with JWT token
 */
async function getSignedStreamUrl(videoId) {
  if (!CF_API_TOKEN || !CF_ACCOUNT_ID) throw new Error('Missing CF_API_TOKEN or CF_ACCOUNT_ID');
  const apiUrl = `https://api.cloudflare.com/client/v4/accounts/${CF_ACCOUNT_ID}/stream/${videoId}/token`;
  const res = await fetch(apiUrl, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${CF_API_TOKEN}`,
      'Content-Type': 'application/json',
    },
  });
  const data = await res.json();
  if (!data.success) throw new Error('Failed to get signed token: ' + JSON.stringify(data.errors));
  const token = data.result.token;
  return {
    videoUrl: `https://customer-ponh772jlaezhbud.cloudflarestream.com/${token}/manifest/video.m3u8`,
    thumbnailUrl: `https://customer-ponh772jlaezhbud.cloudflarestream.com/${token}/thumbnails/thumbnail.jpg`,
  };
}

const VIDEO_UID = "";

async function printSignedHLSUrl() {

  const CF_API_TOKEN = process.env.CF_API_TOKEN;
  const CF_ACCOUNT_ID = process.env.CF_ACCOUNT_ID;
  let VIDEO_UID = process.env.VIDEO_UID || "";

  VIDEO_UID = VIDEO_UID.trim().replace(/^['"`]+|['"`;]+$/g, '');

  if (!CF_API_TOKEN || !CF_ACCOUNT_ID || !VIDEO_UID) {
    throw new Error("Missing CF_API_TOKEN, CF_ACCOUNT_ID, or VIDEO_UID");
  }

  const tokenRes = await fetch(
    `https://api.cloudflare.com/client/v4/accounts/${CF_ACCOUNT_ID}/stream/${VIDEO_UID}/token`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${CF_API_TOKEN}`,
      },
    }
  );

  const tokenJson = await tokenRes.json();

  if (!tokenJson.success) {
    throw new Error(
      'Failed to get signed token: ' + JSON.stringify(tokenJson.errors)
    );
  }

  const streamToken = tokenJson.result?.token;

  if (!streamToken) {
    throw new Error('No token returned');
  }

  const playbackUrl =
    `https://${CF_STREAM_DOMAIN}/${streamToken}/manifest/video.m3u8`;

  console.log('Signed HLS URL:', playbackUrl);
}

printSignedHLSUrl().catch(console.error);

const EXPIRES_IN_S = parseInt(process.env.EXPIRES_IN_S || '3600', 10);
const ALLOW_COUNTRIES = (process.env.ALLOW_COUNTRIES || 'GB')
  .split(',')
  .map(s => s.trim())
  .filter(Boolean);

function base64UrlFromBytes(bytes) {
  return Buffer.from(bytes)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

function base64UrlFromString(str) {
  return base64UrlFromBytes(Buffer.from(str, 'utf8'));
}

function decodeB64ToUtf8(b64) {
  return Buffer.from(b64, 'base64').toString('utf8');
}

async function streamSignedToken() {
  if (!JWK_B64 || !KEY_ID || !VIDEO_UID) {
    console.error('Missing env vars. Set: JWK_B64, KEY_ID, VIDEO_UID');
    process.exit(1);
  }

  const expiresIn = Math.floor(Date.now() / 1000) + 3600;

  const header = { alg: 'RS256', kid: KEY_ID };
  const payload = {
    sub: VIDEO_UID,
    kid: KEY_ID,
    nbf: expiresIn - 7200, 
    exp: expiresIn,
  };
  const unsigned = `${base64UrlFromString(JSON.stringify(header))}.${base64UrlFromString(JSON.stringify(payload))}`;

  const jwkJson = decodeB64ToUtf8(JWK_B64);
  const jwk = JSON.parse(jwkJson);

  const key = await webcrypto.subtle.importKey(
    'jwk',
    jwk,
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['sign']
  );

  const sig = await webcrypto.subtle.sign(
    { name: 'RSASSA-PKCS1-v1_5' },
    key,
    new TextEncoder().encode(unsigned)
  );

  return `${unsigned}.${base64UrlFromBytes(new Uint8Array(sig))}`;
}

/**
 * Get Cloudflare Stream playback links for a given video UID (REST API)
 * @param {string} uid - The Cloudflare Stream video UID
 * @returns {Promise<object>} The playback links object
 */

console.log('Loaded KEY_ID:', process.env.KEY_ID);

console.log('Loaded JWK_B64:', process.env.JWK_B64);

async function getStreamLink(uid) {
  if (!uid) throw new Error('Missing video uid');
  if (!CF_ACCOUNT_ID) throw new Error('Missing Cloudflare Account ID');
  if (!CF_API_TOKEN) throw new Error('Missing Cloudflare API Token');
  const infoUrl = `https://api.cloudflare.com/client/v4/accounts/${CF_ACCOUNT_ID}/stream/${uid}`;
  const infoRes = await fetch(infoUrl, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${CF_API_TOKEN}`,
      'Content-Type': 'application/json',
    },
  });
  const infoContentType = infoRes.headers.get('content-type') || '';
  let infoData;
  if (infoContentType.includes('application/json')) {
    infoData = await infoRes.json();
  } else {
    const text = await infoRes.text();
    console.error('Non-JSON response received (info):', text);
    throw new Error('Expected JSON but got: ' + text.slice(0, 200));
  }
  if (!infoRes.ok || !infoData.success || !infoData.result) {
    throw new Error(`Cloudflare video not found or error: ${JSON.stringify(infoData.errors || infoData)}`);
  }
  const hls = infoData.result.playback?.hls;
  const dash = infoData.result.playback?.dash;
  const mp4 = infoData.result.playback?.mp4;
  const poster = infoData.result.thumbnail;
  if (hls || dash || mp4) {
    return { hls, dash, mp4, poster };
  }
  return { hls, dash, mp4, poster };
}

module.exports.getStreamLink = getStreamLink;
const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '.env') });

const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const bcrypt = require('bcrypt');

const app = express();
const PORT = process.env.PORT || 3000;

app.get('/api/videos/:uid/signed-token', async (req, res) => {
  const videoId = req.params.uid;
  if (!videoId) return res.status(400).json({ error: 'Missing video id' });
  try {
    // Optionally: check if video exists in DB
    // const [rows] = await pool.query('SELECT * FROM videos WHERE id = ?', [videoId]);
    // if (!rows.length) return res.status(404).json({ error: 'Video not found' });
    const token = await signVideoJWT(videoId);
    // You can also return a playback URL if you have a custom player endpoint
    res.json({ token });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Get Cloudflare Stream playback links for a given UID
app.get('/api/videos/:uid/playback', async (req, res) => {
  // Origin check for signed URL generation
  const requestOrigin = req.headers['origin'] || req.headers['referer'] || '';
  const videoId = req.params.uid;
  if (!videoId) return res.status(400).json({ error: 'Missing video id' });
  try {
    // Find video and allowed users
    const [videoRows] = await pool.query('SELECT * FROM videos WHERE id = ? OR cf_uid = ?', [videoId, videoId]);
    if (!videoRows.length) return res.status(404).json({ error: 'Video not found' });
    let video = videoRows[0];

    // If this is an original, check if a copy exists for this user (by originalId and userId)
    // For demo, use the first allowed user as the 'owner' of the copy (customize as needed)
    if (video.is_original === 1 || video.is_original === true) {
      // Find a copy for this original and user
      const [copyRows] = await pool.query('SELECT * FROM videos WHERE is_original = 0 AND original_id = ?', [video.id]);
      let copy = copyRows && copyRows.length > 0 ? copyRows[0] : null;
      if (!copy) {
        console.log('Attempting copy for:', video.cf_uid);
        // Check if video exists on Cloudflare first
        const checkRes = await fetch(
          `https://api.cloudflare.com/client/v4/accounts/${CF_ACCOUNT_ID}/stream/${video.cf_uid}`,
          {
            method: 'GET',
            headers: {
              Authorization: `Bearer ${CF_API_TOKEN}`,
              'Content-Type': 'application/json'
            }
          }
        );
        let checkJson, checkRawText;
        try {
          checkRawText = await checkRes.text();
          checkJson = JSON.parse(checkRawText);
        } catch (e) {
          console.error('Failed to parse Cloudflare video check response as JSON:', checkRawText);
          return res.status(502).json({ error: 'Cloudflare video check did not return valid JSON', details: checkRawText });
        }
        if (!checkRes.ok || !checkJson.result) {
          console.error('Cloudflare video not found or error:', checkJson.errors || checkJson);
          return res.status(404).json({ error: 'Cloudflare video not found', details: checkJson.errors || checkJson });
        }
        console.log('Cloudflare video exists:', video.cf_uid);

        // Now attempt to create a copy
        const copyRes = await fetch(
          `https://api.cloudflare.com/client/v4/accounts/${CF_ACCOUNT_ID}/stream/${video.cf_uid}/copy`,
          {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${CF_API_TOKEN}`,
              'Content-Type': 'application/json'
            }
          }
        );

        let copyJson;
        let rawText;
        try {
          rawText = await copyRes.text();
          copyJson = JSON.parse(rawText);
        } catch (e) {
          console.error('Failed to parse Cloudflare copy API response as JSON:', rawText);
          return res.status(502).json({ error: 'Cloudflare copy API did not return valid JSON', details: rawText });
        }
        console.log('Copy response:', copyJson);

        if (!copyRes.ok || !copyJson.success) {
          console.error('Cloudflare copy API error:', copyJson.errors || copyJson);
          return res.status(502).json({ error: 'Cloudflare copy API error', details: copyJson.errors || copyJson });
        }

        const newCopyUid = copyJson.result.uid;
        const newCopyId = crypto.randomUUID();

        await pool.query(
          'INSERT INTO videos (id, cf_uid, title, access_type, duration, status, is_original, original_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
          [newCopyId, newCopyUid, video.title + ' (Copy)', video.access_type, video.duration, 'ready', 0, video.id]
        );

        copy = {
          ...video,
          id: newCopyId,
          cf_uid: newCopyUid,
          is_original: 0,
          original_id: video.id
        };
        video = copy;
      }
    }
    // Get allowed user ids for this video
    const [permRows] = await pool.query('SELECT user_id FROM video_permissions WHERE video_id = ?', [video.id]);
    const allowedUserIds = permRows.map(r => r.user_id);
    if (!allowedUserIds.length) return res.status(403).json({ error: 'No allowed users for this video' });
    // Get allowed origins for all users
    const [userRows] = await pool.query('SELECT website_url, plan FROM users WHERE id IN (?)', [allowedUserIds]);
    let allowedOrigins = userRows.map(u => u.website_url).filter(Boolean);
    // Enforce plan origin limit: get the highest plan among allowed users
    let plan = 'FREE';
    if (userRows.length > 0) {
      // Use the highest plan (PRO > BASIC > FREE)
      const planOrder = { 'FREE': 1, 'BASIC': 2, 'PRO': 3 };
      plan = userRows.reduce((acc, u) => planOrder[u.plan] > planOrder[acc] ? u.plan : acc, 'FREE');
    }
    // Get plan origin limit from plans table
    let originLimit = 1;
    try {
      const [planRows] = await pool.query('SELECT origin_limit FROM plans WHERE name = ?', [plan]);
      if (planRows.length > 0) originLimit = planRows[0].origin_limit;
    } catch (e) { /* fallback to default */ }
    // If allowedOrigins exceeds limit, ignore all origins (block access)
    if (allowedOrigins.length > originLimit) {
      allowedOrigins = [];
    }
    // Always allow localhost for dev
    allowedOrigins.push('localhost', '127.0.0.1:5500');
    // Check if requestOrigin is allowed
    const isAllowed = allowedOrigins.some(origin => requestOrigin.includes(origin));
    if (!isAllowed) {
      return res.status(403).json({ error: 'Origin not allowed for this video' });
    }
    // End origin check
    // Get signed token from our endpoint
    const tokenResponse = await fetch(`http://localhost:${PORT}/api/cloudflare/signed-token/${video.cf_uid}`);
    if (!tokenResponse.ok) {
      const error = await tokenResponse.text();
      console.error('Failed to get signed token:', error);
      return res.status(500).json({ error: 'Failed to generate signed URL' });
    }
    const { token } = await tokenResponse.json();
    const signedUrl = `https://${CF_STREAM_DOMAIN}/${video.cf_uid}/manifest/video.m3u8?token=${token}`;
    res.json({ url: signedUrl, isCopy: video.is_original === 0, originalId: video.original_id || null });
  } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

// Database Connection Configuration
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'streamstats',
  port: process.env.DB_PORT ? parseInt(process.env.DB_PORT) : 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  dateStrings: true 
});

// Test DB Connection on Start
pool.getConnection()
    .then(conn => {
        console.log("Successfully connected to MySQL Database");
        conn.release();
    })
    .catch(err => {
        console.error("Failed to connect to MySQL:", err.message);
        console.error("Ensure MySQL is running and .env is configured correctly.");
    });

// Middleware

app.use(express.json());
// Allow all origins for dev simplicity to prevent CORS errors during testing
app.use(cors({ origin: '*' }));

// Middleware to restrict analytics endpoints to allowed origins only
const analyticsOriginCheckMiddleware = async (req, res, next) => {
  // Only apply to analytics endpoints
  const isListRequest = req.path.startsWith('/api/stats') || req.path.startsWith('/api/user/statistics');
  if (!isListRequest) return next();

  // Get request origin
  const requestOrigin = req.headers['origin'] || req.headers['referer'] || '';
  if (!requestOrigin) return res.status(403).json({ error: 'Missing Origin' });

  try {
    // Determine user(s) being queried
    let userIds = [];
    if (req.method === 'GET' && req.query.userId) {
      userIds = Array.isArray(req.query.userId) ? req.query.userId : [req.query.userId];
    } else if (req.method === 'GET' && req.query.uid) {
      userIds = [req.query.uid];
    } else if (req.method === 'POST' && req.body && req.body.userId) {
      userIds = Array.isArray(req.body.userId) ? req.body.userId : [req.body.userId];
    }
    // If no userId specified, allow (for admin/global stats)
    if (!userIds.length) return next();

    // Get allowed origins for these users
    const [userRows] = await pool.query('SELECT website_url FROM users WHERE id IN (?)', [userIds]);
    const allowedOrigins = userRows.map(u => u.website_url).filter(Boolean);
    // Always allow localhost for dev
    allowedOrigins.push('localhost', '127.0.0.1:5500');
    // Check if requestOrigin is allowed
    const isAllowed = allowedOrigins.some(origin => requestOrigin.includes(origin));
    if (!isAllowed) {
      return res.status(403).json({ error: 'Origin not allowed for analytics' });
    }
    next();
  } catch (err) {
    return res.status(500).json({ error: 'Origin check failed' });
  }
};
app.use(analyticsOriginCheckMiddleware);

// Middleware to check allowed origins for video requests
const videoOriginCheckMiddleware = async (req, res, next) => {
  // Only apply to video playback, hls, stream-url endpoints
  const isVideoRequest = req.path.startsWith('/api/videos/') && (req.path.includes('/playback') || req.path.includes('/hls') || req.path.includes('/stream-url'));
  if (!isVideoRequest) return next();

  // Extract video id and partner id if present
  const videoId = req.params.uid || req.params.id;
  const partnerId = req.query.partnerId || req.body?.partnerId;
  // Get request origin
  const requestOrigin = req.headers['origin'] || req.headers['referer'] || '';
  if (!videoId) return res.status(400).json({ error: 'Missing video id' });

  try {
    // Find video and allowed users
    const [videoRows] = await pool.query('SELECT * FROM videos WHERE id = ? OR cf_uid = ?', [videoId, videoId]);
    if (!videoRows.length) return res.status(404).json({ error: 'Video not found' });
    const video = videoRows[0];
    // Get allowed user ids for this video
    const [permRows] = await pool.query('SELECT user_id FROM video_permissions WHERE video_id = ?', [video.id]);
    const allowedUserIds = permRows.map(r => r.user_id);
    if (!allowedUserIds.length) return res.status(403).json({ error: 'No allowed users for this video' });
    // Get allowed origins for all users
    const [userRows] = await pool.query('SELECT website_url FROM users WHERE id IN (?)', [allowedUserIds]);
    const allowedOrigins = userRows.map(u => u.website_url).filter(Boolean);
    // Always allow localhost for dev
    allowedOrigins.push('localhost', '127.0.0.1:5500');
    // Check if requestOrigin is allowed
    const isAllowed = allowedOrigins.some(origin => requestOrigin.includes(origin));
    if (!isAllowed) {
      return res.status(403).json({ error: 'Origin not allowed for this video' });
    }
    next();
  } catch (err) {
    return res.status(500).json({ error: 'Origin check failed' });
  }
};
app.use(videoOriginCheckMiddleware);

// Request Logger
app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
    next();
});

// CLOUDFLARE CONFIG
  /**
   * Paginated endpoint to list allowed origins for a video
   * GET /api/videos/:uid/allowed-origins?page=1&pageSize=10
   */
  app.get('/api/videos/:uid/allowed-origins', async (req, res) => {
    const videoId = req.params.uid;
    const page = parseInt(req.query.page) || 1;
    const pageSize = parseInt(req.query.pageSize) || 10;
    if (!videoId) return res.status(400).json({ error: 'Missing video id' });
    try {
      // Find video and allowed users
      const [videoRows] = await pool.query('SELECT * FROM videos WHERE id = ? OR cf_uid = ?', [videoId, videoId]);
      if (!videoRows.length) return res.status(404).json({ error: 'Video not found' });
      const video = videoRows[0];
      // Get allowed user ids for this video
      const [permRows] = await pool.query('SELECT user_id FROM video_permissions WHERE video_id = ?', [video.id]);
      const allowedUserIds = permRows.map(r => r.user_id);
      if (!allowedUserIds.length) return res.status(403).json({ error: 'No allowed users for this video' });
      // Get allowed origins for all users
      const [userRows] = await pool.query('SELECT website_url FROM users WHERE id IN (?)', [allowedUserIds]);
      let allowedOrigins = userRows.map(u => u.website_url).filter(Boolean);
      // Always allow localhost for dev
      allowedOrigins.push('localhost', '127.0.0.1:5500');
      // Pagination logic
      const total = allowedOrigins.length;
      const start = (page - 1) * pageSize;
      const end = start + pageSize;
      const paginatedOrigins = allowedOrigins.slice(start, end);
      res.json({
        origins: paginatedOrigins,
        page,
        pageSize,
        total,
        hasMore: end < total
      });
    } catch (err) {
      return res.status(500).json({ error: 'Failed to fetch allowed origins' });
    }
  });

const CF_STREAM_DOMAIN = process.env.CF_STREAM_DOMAIN || 'customer-xyz.cloudflarestream.com';
const CF_KEY_ID = process.env.CF_STREAM_KEY_ID;
const CF_PRIVATE_KEY = process.env.CF_STREAM_RSA_PRIVATE_KEY 
  ? Buffer.from(process.env.CF_STREAM_RSA_PRIVATE_KEY, 'base64').toString('utf-8') 
  : null;

// Cloudflare Stream API configuration (for creating videos from a URL)
const CF_ACCOUNT_ID = process.env.CF_ACCOUNT_ID;
const CF_API_TOKEN = process.env.CF_API_TOKEN; // must have Stream:Edit permissions

// Cloudflare SDK client
let Cloudflare;
try {
  Cloudflare = require('cloudflare');
} catch (e) {
  Cloudflare = null;
}

if (Cloudflare) {
  app.post('/api/cloudflare/copy-from-url', async (req, res) => {
    try {
      const { url } = req.body;
      if (!url) return res.status(400).json({ error: 'Missing video URL' });
      const client = new Cloudflare({
        apiToken: CF_API_TOKEN,
      });
      const video = await client.stream.copy.create({
        account_id: CF_ACCOUNT_ID,
        url,
      });
      console.log('Cloudflare video copy created:', video.uid);
      res.json({ uid: video.uid, result: video });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });
}

if (typeof Cloudflare !== 'undefined' && Cloudflare) {
  app.post('/api/cloudflare/copy-from-url', async (req, res) => {
    try {
      const { url } = req.body;
      if (!url) return res.status(400).json({ error: 'Missing video URL' });
      const client = new Cloudflare({
        apiToken: CF_API_TOKEN,
      });
      const video = await client.stream.copy.create({
        account_id: CF_ACCOUNT_ID,
        url,
      });
      console.log('Cloudflare video copy created:', video.uid);
      res.json({ uid: video.uid, result: video });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });
}

if (typeof Cloudflare !== 'undefined' && Cloudflare) {
  app.post('/api/cloudflare/copy-from-url', async (req, res) => {
    try {
      const { url } = req.body;
      if (!url) return res.status(400).json({ error: 'Missing video URL' });
      const client = new Cloudflare({
        apiToken: CF_API_TOKEN,
      });
      const video = await client.stream.copy.create({
        account_id: CF_ACCOUNT_ID,
        url,
      });
      console.log('Cloudflare video copy created:', video.uid);
      res.json({ uid: video.uid, result: video });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });
}


// Function to fetch CloudFlare analytics via GraphQL
const getCloudflareAnalytics = async (startDate, endDate) => {
  if (!CF_API_TOKEN || !CF_ACCOUNT_ID) {
    throw new Error('Missing CF_API_TOKEN or CF_ACCOUNT_ID');
  }

  const payload = {
    query: `
      query StreamGetMinutes($accountTag: string!, $start: Date!, $end: Date!) {
        viewer {
          accounts(filter: { accountTag: $accountTag }) {
            streamMinutesViewedAdaptiveGroups(
              filter: { date_geq: $start, date_leq: $end }
              limit: 100
              orderBy: [sum_minutesViewed_DESC]
            ) {
              dimensions { uid }
              sum { minutesViewed }
            }
          }
        }
      }
    `,
    variables: {
      accountTag: CF_ACCOUNT_ID,
      start: startDate,
      end: endDate,
    },
  };

  const res = await fetch('https://api.cloudflare.com/client/v4/graphql', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${CF_API_TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  const json = await res.json();

  if (json.errors) {
    throw new Error(`CloudFlare API error: ${JSON.stringify(json.errors)}`);
  }

  console.log('CF analytics data:', json.data.viewer.accounts[0].streamMinutesViewedAdaptiveGroups);

  return json.data.viewer.accounts[0].streamMinutesViewedAdaptiveGroups;
};

// --- PERIODIC ANALYTICS SYNC JOB ---
const SYNC_INTERVAL_MINUTES = 10; // how often to sync (minutes)
async function syncCloudflareAnalyticsToMySQL() {
  try {
    const now = new Date();
    const endDate = now.toISOString().split('T')[0];
    const startDate = new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString().split('T')[0]; // last 24h
    const analytics = await getCloudflareAnalytics(startDate, endDate);
    for (const item of analytics) {
      const uid = item?.dimensions?.uid || item?.videoId || item?.uid;
      const minutes = Number(item?.sum?.minutesViewed || item?.sum?.timeViewedMinutes || item?.minutes || 0);
      if (!uid || !minutes) continue;
      // Find video (no partner_id)
      const [videoRows] = await pool.query('SELECT id FROM videos WHERE cf_uid = ?', [uid]);
      if (!videoRows.length) continue;
      const videoId = videoRows[0].id;
      // Try to get the partner_id and website_url for this video
      const [permRows] = await pool.query('SELECT user_id FROM video_permissions WHERE video_id = ?', [videoId]);
      const partnerId = permRows.length > 0 ? permRows[0].user_id : null;
      let site = 'Direct';
      let userRows = [];
      if (partnerId) {
        [userRows] = await pool.query('SELECT website_url FROM users WHERE id = ?', [partnerId]);
        if (userRows.length > 0 && userRows[0].website_url) {
          site = userRows[0].website_url;
        }
      }
      // Debug logging
      console.log('[CF Analytics Sync] videoId:', videoId, 'partnerId:', partnerId, 'userRows:', userRows);
      // Upsert into daily_stats, use NULL or 0 for partner_id
      await pool.query(
        `INSERT INTO daily_stats (date, partner_id, video_id, site, minutes) VALUES (?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE minutes = VALUES(minutes)`,
        [endDate, partnerId, videoId, site, minutes]
      );
    }
    console.log(`[Analytics Sync] Synced Cloudflare analytics to MySQL for ${startDate} to ${endDate}`);
  } catch (err) {
    console.error('[Analytics Sync] Error syncing analytics:', err);
  }
}
setInterval(syncCloudflareAnalyticsToMySQL, SYNC_INTERVAL_MINUTES * 60 * 1000);
// Optionally, run once on startup
syncCloudflareAnalyticsToMySQL();

const cfClient = Cloudflare
  ? new Cloudflare({ apiToken: CF_API_TOKEN })
  : null;

/**
 * Get Cloudflare Stream embed info for a given video UID
 * @param {string} uid - The Cloudflare Stream video UID
 * @returns {Promise<object>} The embed info object
 */
async function getStreamEmbed(uid) {
  if (!cfClient) throw new Error('Cloudflare SDK not installed');
  if (!uid) throw new Error('Missing video uid');
  if (!CF_ACCOUNT_ID) throw new Error('Missing Cloudflare Account ID');
  try {
    const url = `https://${CF_STREAM_DOMAIN}/e/${uid}.m3u8`;
    console.log('[Cloudflare Stream URL]', url);
    return { url };
  } catch (error) {
    console.error('Error building stream url:', error);
    throw error;
  }
}

module.exports.getStreamEmbed = getStreamEmbed;

app.get('/api/videos/:uid/hls', async (req, res) => {
  try {
    const { uid } = req.params;
    const { getStreamLink } = require('./backend/server.js');
    const result = await getStreamLink(uid);
    res.json({ hls: result.hls });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get statistics for a specific user (User Statistics)
app.get('/api/user/statistics', async (req, res) => {
  // In a real app, you would get userId from authentication (e.g., JWT or session)
  // For demo, allow userId as a query param
  const userId = req.query.userId;
  if (!userId) return res.status(400).json({ error: 'userId is required' });
  try {
    // Example: total minutes watched, number of videos, last active, etc.
    const [[userStats]] = await pool.query(
      'SELECT u.id, u.name, u.email, u.usage_minutes, u.last_active, COUNT(v.id) as videoCount FROM users u LEFT JOIN videos v ON v.id IN (SELECT video_id FROM video_permissions WHERE user_id = u.id) WHERE u.id = ? GROUP BY u.id',
      [userId]
    );
    if (!userStats) return res.status(404).json({ error: 'User not found' });
    // Optionally, fetch more detailed stats (e.g., daily breakdown)
    // Get allowed origins for user
    const originsToMonitor = allowedOrigins(userStats);
    console.log(`[UserAnalytics] WebsiteURL: ${userStats.website_url}, AllowedOrigins:`, originsToMonitor);

    // Fetch stats for all allowed origins (origin or site)
    const [dailyStats] = await pool.query(
      'SELECT date, SUM(minutes) as minutes, origin, site FROM daily_stats WHERE (origin IN (?) OR site IN (?)) AND date BETWEEN ? AND ? GROUP BY date, origin, site ORDER BY date DESC LIMIT 30',
      [originsToMonitor, originsToMonitor, req.query.startDate, req.query.endDate]
    );
    console.log(`[UserAnalytics] Fetched stats for origins:`, originsToMonitor, 'from', req.query.startDate, 'to', req.query.endDate);

    res.json({
      ...userStats,
      dailyStats
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Function to get allowed origins for a user
const allowedOrigins = (user) => {
  const origins = [];
  if (user.website_url) {
    origins.push(user.website_url);
  }
  // For testing, allow specific origins
  origins.push('http://127.0.0.1:5500', 'http://127.0.0.1:5503', 'http://localhost:5173', 'https://attendance-grain-green-symbols.trycloudflare.com/');
  return origins;
};

// Create a Cloudflare Stream direct upload URL (browser uploads file directly to CF)
const createDirectUploadUrl = async (meta = {}) => {
  if (!CF_ACCOUNT_ID || !CF_API_TOKEN) {
    throw new Error('Cloudflare account id / API token not configured');
  }
  
  console.log('Account ID:', CF_ACCOUNT_ID);
  console.log('Token:     ', CF_API_TOKEN);
  console.log('Meta:     ', JSON.stringify(meta, null, 2));
  const url = `https://api.cloudflare.com/client/v4/accounts/${CF_ACCOUNT_ID}/stream/direct_upload`;

  const response = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${CF_API_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        maxDurationSeconds: 360,
        allowedOrigins: [
          '127.0.0.1:5501',    
          '127.0.0.1:5500',   
          '127.0.0.1:5503',
          'attendance-grain-green-symbols.trycloudflare.com',    
        ],
        meta,
      }),
    });

  const data = await response.json();
    
  console.log('CF direct_upload raw response:', JSON.stringify(data, null, 2));

  if (!data.success) {
    const msg = (data.errors || []).map(e => e.message).join('; ') || 'Unknown Cloudflare error';
    throw new Error(`Cloudflare direct upload error: ${msg}`);
  }

  // result has { uploadURL, uid, ... }
  return data.result;
};

// Get direct upload URL for browser
app.post('/api/videos/direct-upload-url', async (req, res) => {
  try {
    const { title } = req.body || {};
    const result = await createDirectUploadUrl({ 'name': title });
    res.json({ uploadUrl: result.uploadURL, uid: result.uid });
  } catch (err) {
    console.error('Error creating direct upload URL', err);
    res.status(500).json({ error: err.message || 'Failed to create direct upload URL' });
  }
});
    
const signStreamUrl = async (videoId, allowedReferrers = []) => {
  if (!CF_PRIVATE_KEY) {
    return `https://${CF_STREAM_DOMAIN}/${videoId}/manifest/video.m3u8`;
  }
  let durationSeconds = 0;
  try {
    // Try to get video duration from DB
    if (pool) {
      // Try both id and cf_uid
      const [rows] = await pool.query('SELECT duration FROM videos WHERE id = ? OR cf_uid = ?', [videoId, videoId]);
      if (rows && rows.length > 0 && rows[0].duration) {
        durationSeconds = Number(rows[0].duration) || 0;
      }
    }
  } catch (e) { /* ignore */ }
  // Default expiry is 6h, double it by adding duration
  const expiry = Math.floor(Date.now() / 1000) + (6 * 60 * 60) + durationSeconds;
  let accessRules;
  const payload = {
    sub: videoId,
    exp: expiry,
    nbf: Math.floor(Date.now() / 1000) - 60
  };
  // Change to HS256 if using symmetric key
  const token = jwt.sign(payload, CF_PRIVATE_KEY, { algorithm: 'HS256' }); // Assuming CF_PRIVATE_KEY is the symmetric key
  return `https://${CF_STREAM_DOMAIN}/${videoId}/manifest/video.m3u8?token=${token}`;
};

// ROUTES

// Root route to verify server is running
app.get('/', (req, res) => {
    res.send(`StreamStats Backend is running on port ${PORT}`);
});

app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date() });
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password, isSocial, name, provider } = req.body;
  
  try {
    const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
    
    if (rows.length > 0) {
      const user = rows[0];
      if (user.status === 'BLOCKED') return res.status(403).json({ error: 'Account blocked' });
      
      // For non-social login, verify password
      if (!isSocial) {
        if (!password) {
          return res.status(400).json({ error: 'Password is required' });
        }
        if (!user.password) {
          return res.status(400).json({ error: 'This account was created with social login. Please use social login or reset your password.' });
        }
        const isValidPassword = await bcrypt.compare(password, user.password);
        if (!isValidPassword) {
          return res.status(401).json({ error: 'Invalid password' });
        }
      }
      
      await pool.query('UPDATE users SET last_active = NOW() WHERE id = ?', [user.id]);
      user.usageMinutes = parseFloat(user.usage_minutes || 0);
      user.websiteUrl = user.website_url;
      user.billingCycleStart = user.created_at; 
      
      // Generate JWT token
      const token = jwt.sign(
        { userId: user.id, email: user.email, role: user.role },
        process.env.JWT_SECRET || 'your-secret-key',
        { expiresIn: '24h' }
      );
      
      return res.json({ ...user, token });
    } else {
      // User doesn't exist
      if (isSocial) {
        // Create new user for social login
        const id = crypto.randomUUID();
        const newUser = { id, email, name, role: 'USER', status: 'ACTIVE', plan: 'FREE', provider: provider || 'GOOGLE', usage_minutes: 0 };
        await pool.query('INSERT INTO users (id, email, name, role, status, plan, provider, usage_minutes) VALUES (?, ?, ?, ?, ?, ?, ?, ?)', [id, email, name, 'USER', 'ACTIVE', 'FREE', provider, 0]);
        
        // Generate JWT token for new user
        const token = jwt.sign(
          { userId: id, email, role: 'USER' },
          process.env.JWT_SECRET || 'your-secret-key',
          { expiresIn: '24h' }
        );
        
        return res.json({ ...newUser, usageMinutes: 0, websiteUrl: '', billingCycleStart: new Date().toISOString(), token });
      } else {
        return res.status(404).json({ error: 'User not found' });
      }
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/auth/logout', (req, res) => {
    // For stateless JWT, logout is handled client-side by removing the token
    res.json({ success: true, message: 'Logged out successfully' });
});

app.post('/api/auth/register', async (req, res) => {
  const { name, email, password, role = 'USER' } = req.body;
  
  // Validation
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Name, email, and password are required' });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters long' });
  }
  
  try {
    // Check if user already exists
    const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length > 0) {
      return res.status(400).json({ error: 'User already exists with this email' });
    }
    
    // Hash the password
    const hashedPassword = await bcrypt.hash(password, 10);
    
    // Create new user
    const id = crypto.randomUUID();
    await pool.query(
      'INSERT INTO users (id, email, name, password, role, status, plan, provider, usage_minutes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)', 
      [id, email, name, hashedPassword, role, 'ACTIVE', 'FREE', 'EMAIL', 0]
    );
    
    // Generate JWT token
    const token = jwt.sign(
      { userId: id, email, role },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '24h' }
    );
    
    const user = { id, email, name, role, status: 'ACTIVE', plan: 'FREE', provider: 'EMAIL', usageMinutes: 0, websiteUrl: '', billingCycleStart: new Date().toISOString() };
    res.json({ ...user, token });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// JWT Authentication Middleware
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
        return res.status(401).json({ error: 'Access token required' });
    }

    jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key', (err, user) => {
        if (err) {
            return res.status(403).json({ error: 'Invalid or expired token' });
        }
        req.user = user;
        next();
    });
};

// Middleware to get current user from token (optional auth)
const optionalAuth = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (token) {
        jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key', (err, user) => {
            if (!err) {
                req.user = user;
            }
        });
    }
    next();
};

// Get current user info from token
app.get('/api/auth/me', authenticateToken, async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM users WHERE id = ?', [req.user.userId]);
        if (rows.length === 0) return res.status(404).json({ error: 'User not found' });
        
        const user = rows[0];
        user.usageMinutes = parseFloat(user.usage_minutes || 0);
        user.websiteUrl = user.website_url;
        user.billingCycleStart = user.created_at;
        
        res.json(user);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// LIST users from MySQL
app.get('/api/users', async (req, res) => {
  const { page = 1, limit = 20, search, status, plan } = req.query;
  const offset = (parseInt(page) - 1) * parseInt(limit);

  let query = 'SELECT * FROM users WHERE 1=1';
  const params = [];

  if (search) { query += ' AND (name LIKE ? OR email LIKE ?)'; params.push(`%${search}%`, `%${search}%`); }
  if (status && status !== 'ALL') { query += ' AND status = ?'; params.push(status); }
  if (plan && plan !== 'ALL') { query += ' AND plan = ?'; params.push(plan); }

  const countQuery = query.replace('SELECT *', 'SELECT COUNT(*) as total');
  query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
  params.push(parseInt(limit), parseInt(offset));

  const [countRows] = await pool.query(countQuery, params.slice(0, -2));
  const [users] = await pool.query(query, params);

  res.json({
    data: users.map(u => ({
      ...u,
      usageMinutes: parseFloat(u.usage_minutes || 0),
      websiteUrl: u.website_url,
      billingCycleStart: u.created_at,
    })),
    total: countRows[0].total,
  });
});

app.put('/api/users/:id', async (req, res) => {
    const { id } = req.params;
    const updates = req.body; 
    try {
        const fields = [];
        const values = [];
        if (updates.status) { fields.push('status = ?'); values.push(updates.status); }
        if (updates.plan) { fields.push('plan = ?'); values.push(updates.plan); }
        if (updates.websiteUrl !== undefined) { fields.push('website_url = ?'); values.push(updates.websiteUrl); }
        if (fields.length === 0) return res.json({ success: true });
        values.push(id);
        await pool.query(`UPDATE users SET ${fields.join(', ')} WHERE id = ?`, values);
        const [rows] = await pool.query('SELECT * FROM users WHERE id = ?', [id]);
        res.json({ ...rows[0], usageMinutes: parseFloat(rows[0].usage_minutes || 0), websiteUrl: rows[0].website_url, billingCycleStart: rows[0].created_at });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.delete('/api/users/:id', async (req, res) => {
    try {
        await pool.query('DELETE FROM users WHERE id = ?', [req.params.id]);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.get('/api/videos', async (req, res) => {
    const { page = 1, limit = 20, userId } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    try {
        let query = `SELECT v.*, GROUP_CONCAT(vp.user_id) as allowed_users FROM videos v LEFT JOIN video_permissions vp ON v.id = vp.video_id`;
        const params = [];
        if (userId) { query += ` WHERE v.access_type = 'PUBLIC' OR vp.user_id = ?`; params.push(userId); }
        query += ` GROUP BY v.id ORDER BY v.upload_date DESC LIMIT ? OFFSET ?`;
        params.push(parseInt(limit), parseInt(offset));

        const [rows] = await pool.query(query, params);
        const [countResult] = await pool.query('SELECT COUNT(*) as total FROM videos');
        const [allUsers] = await pool.query('SELECT id, website_url FROM users');
        const userMap = new Map(allUsers.map(u => [u.id, u.website_url]));

        // Use the correct domain for playback URLs
        const streamDomain = process.env.CF_STREAM_DOMAIN || 'customer-xyz.cloudflarestream.com';

        // Log JWK_B64 and KEY_ID presence
        if (!JWK_B64) {
          console.error('JWK_B64 is missing or empty!');
        } else {
          console.log('JWK_B64 is loaded.');
        }
        if (!KEY_ID) {
          console.error('KEY_ID is missing or empty!');
        } else {
          console.log('KEY_ID is loaded.');
        }

        const mappedVideos = await Promise.all(rows.map(async v => {
          const allowedUserIds = v.allowed_users ? v.allowed_users.split(',') : [];
          const allowedOrigins = allowedUserIds.map(uid => userMap.get(uid)).filter(url => !!url);
          let signedToken = null;
          let playbackUrl = null;
          try {
            signedToken = await signVideoJWT(v.cf_uid);
            // Use the token in the path, not the UID
            playbackUrl = `https://${streamDomain}/${signedToken}/manifest/video.m3u8`;
          } catch (e) {
            console.error(`Failed to sign JWT for video UID ${v.cf_uid}:`, e);
          }
          // Generate signed thumbnail URL using the token
          let thumbnailUrl = null;
          if (signedToken) {
            thumbnailUrl = `https://${streamDomain}/${signedToken}/thumbnails/thumbnail.jpg`;
          } else {
            // fallback to default or legacy thumbnail URL if token is missing
            thumbnailUrl = v.thumbnail_url || `https://customer-${process.env.CF_ACCOUNT_ID || 'demo'}.cloudflarestream.com/${signedToken}/thumbnails/thumbnail.jpg`;
          }
          return {
            id: v.id,
            cfUid: v.cf_uid,
            title: v.title,
            filename: 'video.mp4',
            accessType: v.access_type,
            allowedUserIds,
            allowedOrigins,
            uploadDate: v.upload_date,
            duration: v.duration,
            status: v.status,
            thumbnailUrl,
            playbackToken: signedToken,
            playbackUrl,
            isOriginal: v.is_original === 1 || v.is_original === true,
            originalId: v.original_id || null
          };
        }));
        res.json({ data: mappedVideos, total: mappedVideos.length });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Create a video by providing a source URL; this will create the asset in Cloudflare Stream
// and then insert a corresponding record in the `videos` table.
app.post('/api/videos/from-url', async (req, res) => {
    const { title, sourceUrl, accessType, allowedUserIds, isOriginal = true, originalId = null } = req.body;

    if (!sourceUrl) {
        return res.status(400).json({ error: 'sourceUrl is required' });
    }

    try {
        // 1. Ask Cloudflare Stream to create a video from the URL
        const cfResult = await createStreamFromUrl(sourceUrl, { title });

        const id = crypto.randomUUID();
        const connection = await pool.getConnection();

        try {
            await connection.beginTransaction();

            // 2. Insert video record pointing at the new Cloudflare Stream UID
            await connection.query(
              'INSERT INTO videos (id, cf_uid, title, access_type, duration, status, is_original, original_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
              [
                id,
                cfResult.uid,
                title || 'Untitled Video',
                accessType || 'RESTRICTED',
                0,
                'processing', // will be ready once Cloudflare finishes encoding
                isOriginal ? 1 : 0,
                originalId
              ],
            );

            // 3. Optional: restrict access to specific users
            if (allowedUserIds && Array.isArray(allowedUserIds) && allowedUserIds.length > 0) {
                const values = allowedUserIds.map((uid) => [id, uid]);
                await connection.query('INSERT INTO video_permissions (video_id, user_id) VALUES ?', [values]);
            }

            await connection.commit();
        } catch (dbErr) {
            await connection.rollback();
            throw dbErr;
        } finally {
            connection.release();
        }

        return res.status(201).json({
            success: true,
            id,
            cfUid: cfResult.uid,
            status: 'processing',
        });
    } catch (err) {
        console.error('Error creating video from URL', err);
        return res.status(500).json({ error: err.message || 'Failed to create video from URL' });
    }
});

app.post('/api/videos', async (req, res) => {
  const { title, cfUid, accessType, allowedUserIds, duration } = req.body;
  const id = crypto.randomUUID();
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    await connection.query(
      `INSERT INTO videos 
       (id, cf_uid, title, access_type, duration, status, is_original, original_id)
       VALUES (?, ?, ?, ?, ?, ?, 1, NULL)`,
      [id, cfUid, title, accessType || 'RESTRICTED', duration || 0, 'processing']
    );

    if (allowedUserIds?.length) {
      const values = allowedUserIds.map(uid => [id, uid]);
      await connection.query(
        'INSERT INTO video_permissions (video_id, user_id) VALUES ?',
        [values]
      );
    }

    await connection.commit();
    res.json({ success: true, videoId: id });
  } catch (err) {
    await connection.rollback();
    res.status(500).json({ error: err.message });
  } finally {
    connection.release();
  }
});

app.post('/api/cloudflare/webhook', async (req, res) => {
  const { uid, status } = req.body;

  if (status !== 'ready') return res.sendStatus(200);

  const connection = await pool.getConnection();

  try {
    const [[original]] = await connection.query(
      'SELECT * FROM videos WHERE cf_uid = ? AND is_original = 1',
      [uid]
    );

    if (!original) return res.sendStatus(200);

    // Create copy on Cloudflare
    const copyRes = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${CF_ACCOUNT_ID}/stream/copy`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${CF_API_TOKEN}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          source_video_uid: uid,
          meta: { originalId: original.id }
        })
      }
    );

    const copyJson = await copyRes.json();
    if (!copyJson.success) {
      console.error('Cloudflare copy error:', copyJson);
      throw new Error(copyJson.errors?.[0]?.message || 'Copy failed');
    }

    const copyUid = copyJson.result.uid;
    const copyId = crypto.randomUUID();

    await connection.beginTransaction();

    await connection.query(
      `INSERT INTO videos
       (id, cf_uid, title, access_type, duration, status, is_original, original_id)
       VALUES (?, ?, ?, ?, ?, 'ready', 0, ?)`,
      [
        copyId,
        copyUid,
        original.title + ' (Copy)',
        original.access_type,
        original.duration,
        original.id
      ]
    );

    // copy permissions
    await connection.query(
      `INSERT INTO video_permissions (video_id, user_id)
       SELECT ?, user_id FROM video_permissions WHERE video_id = ?`,
      [copyId, original.id]
    );

    await connection.commit();
    res.sendStatus(200);
  } catch (err) {
    await connection.rollback();
    console.error(err);
    res.sendStatus(500);
  } finally {
    connection.release();
  }
});

app.put('/api/videos/:id', async (req, res) => {
    const { id } = req.params;
    const { title, allowedUserIds } = req.body;
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();
        await connection.query('UPDATE videos SET title = ? WHERE id = ?', [title, id]);
        await connection.query('DELETE FROM video_permissions WHERE video_id = ?', [id]);
        if (allowedUserIds && allowedUserIds.length > 0) {
            const values = allowedUserIds.map(uid => [id, uid]);
            await connection.query('INSERT INTO video_permissions (video_id, user_id) VALUES ?', [values]);
        }
        await connection.commit();
        res.json({ success: true });
    } catch (err) {
        await connection.rollback();
        res.status(500).json({ error: err.message });
    } finally {
        connection.release();
    }
});

app.get('/api/cloudflare-analytics', async (req, res) => {
    const { startDate, endDate } = req.query;
    res.set('Cache-Control', 'no-cache');
    try {
        const data = await getCloudflareAnalytics(startDate, endDate);
        res.json(data);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.delete('/api/videos/:id', async (req, res) => {
    try {
        await pool.query('DELETE FROM videos WHERE id = ?', [req.params.id]);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.get('/api/videos/:id/upload-url', async (req, res) => {
    try {
        const result = await createDirectUploadUrl({ 'name': 'Video Upload' });
        res.json({ uploadUrl: result.uploadURL, uid: result.uid });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});



app.get('/api/videos/:id/stream-url', async (req, res) => {
    const { partnerId } = req.query;
    if (!partnerId) return res.status(400).json({ error: 'partnerId required' });
    try {
        const [userRows] = await pool.query('SELECT website_url, plan, status, role FROM users WHERE id = ?', [partnerId]);
        if (userRows.length === 0) return res.status(404).json({ error: 'Partner not found' });
        const user = userRows[0];
        if (user.status !== 'ACTIVE') return res.status(403).json({ error: 'Account blocked' });
        if (user.plan === 'FREE') return res.status(403).json({ error: 'Upgrade required' });

        const requestOrigin = req.headers['origin'] || req.headers['referer'];
        if (user.role !== 'ADMIN') {
            if (user.website_url) {
                const allowedHost = user.website_url.replace(/^https?:\/\//, '').replace(/\/$/, '');
                const requestHost = requestOrigin ? requestOrigin.replace(/^https?:\/\//, '').replace(/\/$/, '') : '';
                if (!requestHost.includes(allowedHost) && !requestHost.includes('localhost')) {
                    return res.status(403).json({ error: 'Domain Lock: Origin not authorized.' });
                }
            } else {
                return res.status(403).json({ error: 'Domain Lock: No authorized domain configured.' });
            }
        }

        const [videoRows] = await pool.query('SELECT v.cf_uid FROM videos v JOIN video_permissions vp ON v.id = vp.video_id WHERE v.id = ? AND vp.user_id = ?', [req.params.id, partnerId]);
        if (videoRows.length === 0) return res.status(404).json({ error: 'Video not found or not assigned to this user' });

        // Get signed token from our endpoint
        const tokenResponse = await fetch(`http://localhost:${PORT}/api/cloudflare/signed-token/${videoRows[0].cf_uid}`);
        if (!tokenResponse.ok) {
          const error = await tokenResponse.text();
          console.error('Failed to get signed token:', error);
          return res.status(500).json({ error: 'Failed to generate signed URL' });
        }
        const { token } = await tokenResponse.json();
        const signedUrl = `https://${CF_STREAM_DOMAIN}/${token}/manifest/video.m3u8?`;
        console.log('Generated stream URL:', signedUrl);
        res.json({ streamUrl: signedUrl });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.get('/api/stats', async (req, res) => {
  try {
    // Disable cache for analytics
    res.set('Cache-Control', 'no-store');
    // Accept multiple possible query param names for user id
    const userId = req.query.userId || req.query.user_id || req.query.partnerId || req.query.partner_id;
    // Accept multiple date param variants and provide sensible defaults
    let startDate = req.query.startDate || req.query.start_date;
    let endDate = req.query.endDate || req.query.end_date;

    const today = new Date();
    if (!endDate) endDate = today.toISOString().split('T')[0];
    if (!startDate) {
      const d = new Date(today);
      d.setDate(d.getDate() - 30); // default to last 30 days
      startDate = d.toISOString().split('T')[0];
    }

    const params = [startDate, endDate];
    let query = `SELECT ds.date, ds.minutes, ds.site, v.id as videoId FROM daily_stats ds JOIN users u ON ds.partner_id = u.id JOIN videos v ON ds.video_id = v.id WHERE ds.date >= ? AND ds.date <= ?`;
    if (userId) { query += ' AND ds.partner_id = ?'; params.push(userId); }

    console.log('[API /api/stats] userId:', userId, 'startDate:', startDate, 'endDate:', endDate);
    console.log('[API /api/stats] SQL:', query);
    console.log('[API /api/stats] params:', params);

    const [rows] = await pool.query(query, params);
    console.log('[API /api/stats] rows:', rows && rows.length ? rows.length : 0);
    res.json(rows.map(r => ({ date: r.date, minutes: parseFloat(r.minutes), site: r.site || 'Direct', videoId: r.videoId })));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/session', async (req, res) => {
  const { videoId, partnerId } = req.body;
  try {
    const [userRows] = await pool.query('SELECT website_url, plan, status, role FROM users WHERE id = ?', [partnerId]);
    if (userRows.length === 0) return res.status(404).json({ error: 'Partner not found' });
    const user = userRows[0];
    if (user.status !== 'ACTIVE') return res.status(403).json({ error: 'Account blocked' });
    if (user.plan === 'FREE') return res.status(403).json({ error: 'Upgrade required' });

    const requestOrigin = req.headers['origin'] || req.headers['referer'];
    if (user.role !== 'ADMIN') {
        if (user.website_url) {
            const allowedHost = user.website_url.replace(/^https?:\/\//, '').replace(/\/$/, '');
            const requestHost = requestOrigin ? requestOrigin.replace(/^https?:\/\//, '').replace(/\/$/, '') : '';
            if (!requestHost.includes(allowedHost) && !requestHost.includes('localhost')) {
                return res.status(403).json({ error: 'Domain Lock: Origin not authorized.' });
            }
        } else {
            return res.status(403).json({ error: 'Domain Lock: No authorized domain configured.' });
        }
    }

    const [videoRows] = await pool.query('SELECT v.cf_uid FROM videos v JOIN video_permissions vp ON v.id = vp.video_id WHERE v.id = ? AND vp.user_id = ?', [videoId, partnerId]);
    if (videoRows.length === 0) return res.status(404).json({ error: 'Video not found or not assigned to this user' });

    // Get all allowed users for this video and their website URLs
    const [permRows] = await pool.query('SELECT user_id FROM video_permissions WHERE video_id = ?', [videoId]);
    const allowedUserIds = permRows.map(r => r.user_id);
    const [allowedUserRows] = await pool.query('SELECT website_url FROM users WHERE id IN (?)', [allowedUserIds]);
    const allowedReferrers = allowedUserRows.map(u => u.website_url).filter(Boolean);
    // Always allow localhost for dev
    allowedReferrers.push('localhost', '127.0.0.1:5500', '127.0.0.1:5503');

    // Get signed token from our endpoint
    const tokenResponse = await fetch(`http://localhost:${PORT}/api/cloudflare/signed-token/${videoRows[0].cf_uid}`);
    if (!tokenResponse.ok) {
      const error = await tokenResponse.text();
      console.error('Failed to get signed token:', error);
      return res.status(500).json({ error: 'Failed to generate signed URL' });
    }
    const { token } = await tokenResponse.json();
    const signedUrl = `https://${CF_STREAM_DOMAIN}/${token}/manifest/video.m3u8?`;
    const tokenId = crypto.randomUUID();
    console.log('Generated stream URL:', signedUrl);
    await pool.query('INSERT INTO stream_sessions (token_id, video_id, partner_id, signed_url) VALUES (?, ?, ?, ?)', [tokenId, videoId, partnerId, signedUrl]);
    res.json({ token_id: tokenId, url: signedUrl });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/track', async (req, res) => {
  const { token_id, event, current_time, referrer: bodyReferrer } = req.body;
  const referrer = bodyReferrer || req.headers.referer || req.headers.origin || '';
  try {
    console.log('Track request:', { token_id, event, referrer });
    // Validate origin: Get user from session and check referrer
    const [sessionRows] = await pool.query('SELECT partner_id FROM stream_sessions WHERE token_id = ?', [token_id]);
    if (sessionRows.length === 0) {
      console.log('Invalid session for token:', token_id);
      return res.status(400).json({ error: 'Invalid session' });
    }
    const { partner_id } = sessionRows[0]; // Fix typo: always use partner_id
    const [userRows] = await pool.query('SELECT website_url FROM users WHERE id = ?', [partner_id]);
    if (userRows.length === 0) {
      console.log('User not found for partner_id:', partner_id);
      return res.status(400).json({ error: 'User not found' });
    }
    const userWebsite = userRows[0].website_url;
    // For testing, allow specific origins
    const allowedOrigins = [
      'http://127.0.0.1:5500',
      'http://127.0.0.1:5503',
      'http://localhost:5173',
      'https://attendance-grain-green-symbols.trycloudflare.com',
    ];
    const normalizeUrl = (url) => url ? url.replace(/^https?:\/\//, '').replace(/\/$/, '') : '';
    const normalizedReferrer = normalizeUrl(referrer);
    const normalizedWebsite = normalizeUrl(userWebsite);
    const isAllowed = !userWebsite || normalizedReferrer.startsWith(normalizedWebsite) || allowedOrigins.some(origin => normalizedReferrer.startsWith(normalizeUrl(origin)));
    console.log('Referrer check:', { referrer, userWebsite, normalizedReferrer, normalizedWebsite, isAllowed });
    if (!isAllowed) {
      console.log('Origin mismatch, rejecting event');
      return res.status(403).json({ error: 'Access denied: Invalid origin' });
    }

    const viewId = crypto.randomUUID();
    await pool.query('INSERT INTO views (id, token_id, event, current_time) VALUES (?, ?, ?, ?)', [viewId, token_id, event, current_time || 0]);
    if (event === 'timeupdate') {
       const [sessionRows] = await pool.query('SELECT partner_id, video_id FROM stream_sessions WHERE token_id = ?', [token_id]);
       if (sessionRows.length > 0) {
           const { partner_id, video_id } = sessionRows[0];
           const [userRoleRows] = await pool.query('SELECT role, website_url FROM users WHERE id = ?', [partner_id]);
           const userRole = userRoleRows.length > 0 ? userRoleRows[0].role : 'USER';
           const userSite = userRoleRows.length > 0 ? userRoleRows[0].website_url : null;
           if (userRole === 'ADMIN' || isAllowed) {
             const site = userRole === 'ADMIN' ? (normalizedReferrer || 'Direct') : (userSite || normalizedReferrer || 'Direct');
             console.log('Updating daily_stats for', partner_id, video_id, site, 'minutes 0.166');
             await pool.query('UPDATE users SET usage_minutes = usage_minutes + 0.166, last_active = NOW() WHERE id = ?', [partner_id]);
             await pool.query(`INSERT INTO daily_stats (date, partner_id, video_id, site, minutes) VALUES (?, ?, ?, ?, 0.166) ON DUPLICATE KEY UPDATE minutes = minutes + 0.166`, [new Date().toISOString().split('T')[0], partner_id, video_id, site]);
           }
       }
    }
    res.sendStatus(200);
  } catch (err) {
    res.sendStatus(500);
  }
});

app.listen(PORT, () => {
  console.log(`Backend Server running on port ${PORT}`);
});

// Route to generate a signed Cloudflare Stream token for a video
app.get('/api/cloudflare/signed-token/:videoUid', async (req, res) => {
  try {
    const videoUID = req.params.videoUid;
    if (!videoUID) return res.status(400).json({ error: 'Missing video UID' });

    // Get video and allowed origins from database
    const [videoRows] = await pool.query(
      `SELECT v.*, GROUP_CONCAT(vp.user_id) as allowed_users 
       FROM videos v 
       LEFT JOIN video_permissions vp ON v.id = vp.video_id 
       WHERE v.cf_uid = ? 
       GROUP BY v.id`,
      [videoUID]
    );

    if (videoRows.length === 0) {
      return res.status(404).json({ error: 'Video not found' });
    }

    const video = videoRows[0];
    const allowedUserIds = video.allowed_users ? video.allowed_users.split(',') : [];
    
    // Get website URLs for allowed users
    let allowedOrigins = [];
    if (allowedUserIds.length > 0) {
      const [userRows] = await pool.query(
        'SELECT website_url FROM users WHERE id IN (?) AND website_url IS NOT NULL',
        [allowedUserIds]
      );
      allowedOrigins = userRows.map(u => u.website_url).filter(url => url);
    }

    // Add localhost for development
    allowedOrigins.push('localhost', '127.0.0.1:5500');

    // Log request headers for debugging
    console.log('--- Cloudflare Signed Token Debug ---');
    console.log('Video UID:', videoUID);
    console.log('Allowed origins:', allowedOrigins);
    console.log('Request Origin:', req.headers['origin']);
    console.log('Request Referer:', req.headers['referer']);

    // These should be securely loaded from env/config in production
    const jwkB64 = process.env.CF_STREAM_JWK_B64 || process.env.JWK_B64 || JWK_B64;
    const keyID = process.env.CF_STREAM_KEY_ID || process.env.KEY_ID || KEY_ID;
    const expiresTimeInS = 3600; // 1 hour lifetime for signed tokens

    const encoder = new TextEncoder();
    const expiresIn = Math.floor(Date.now() / 1000) + 3600;
    const headers = {
      alg: 'RS256',
      kid: keyID,
    };

    // Use 'any' access rule to allow all clients (no domain locking)
    const accessRules = [{ type: 'any', action: 'allow' }];
    console.log('Access rules:', JSON.stringify(accessRules, null, 2));

    const data = {
      sub: videoUID,
      exp: expiresIn,
    };
    console.log('Token payload:', JSON.stringify(data, null, 2));
    function base64UrlFromBytes(bytes) {
      return Buffer.from(bytes)
        .toString('base64')
        .replace(/=/g, '')
        .replace(/\+/g, '-')
        .replace(/\//g, '_');
    }
    function base64UrlFromString(str) {
      return base64UrlFromBytes(Buffer.from(str, 'utf8'));
    }

    const token = `${base64UrlFromString(JSON.stringify(headers))}.${base64UrlFromString(JSON.stringify(data))}`;

    // Decode JWK from base64url to JSON
    const jwkJson = Buffer.from(jwkB64, 'base64').toString('utf8');
    const jwk = JSON.parse(jwkJson);
    console.log('Decoded JWK kid:', jwk.kid);
    console.log('Using keyID:', keyID);

    let key;
    try {
      key = await webcrypto.subtle.importKey(
        'jwk',
        jwk,
        { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
        false,
        ['sign']
      );
      console.log('Key imported successfully');
    } catch (keyError) {
      console.error('Key import failed:', keyError.message);
      return res.status(500).json({ error: 'Invalid JWK key' });
    }

    let signature;
    try {
      signature = await webcrypto.subtle.sign(
        { name: 'RSASSA-PKCS1-v1_5' },
        key,
        encoder.encode(token)
      );
      console.log('Signature generated successfully');
    } catch (signError) {
      console.error('Signature generation failed:', signError.message);
      return res.status(500).json({ error: 'Failed to sign token' });
    }

    const signedToken = `${token}.${base64UrlFromBytes(new Uint8Array(signature))}`;
    console.log('Generated token for video:', videoUID);
    console.log('Token length:', signedToken.length);
    // Only return the signed token and expiry, never the JWK or private key
    res.json({ token: signedToken, expires: expiresIn });
  } catch (err) {
    console.error('Error generating signed token:', err);
    res.status(500).json({ error: 'Failed to generate signed token' });
  }
});

function getRequestDomain(req) {
    const origin = req.headers.origin;
    const referer = req.headers.referer;

    if (origin) {
        return new URL(origin).hostname;
    }

    if (referer) {
        return new URL(referer).hostname;
    }

    return null;
}

app.get('/api/video/:id', async (req, res) => {
    const videoId = req.params.id;
    

    const domain = getRequestDomain(req);
    // const domain = req.query.domain;
    if (!domain) {
        return res.status(403).send('Domain not detected');
    }

    try {
        const connection = await pool.getConnection();

        const [domains] = await connection.query(
            `SELECT id FROM users WHERE domain = ?`,
            [domain]
        );

        if (domains.length === 0) {
            return res.status(403).send('Domain not allowed: ' + domain);
        }

        const domainId = domains[0].id;

        const [videos] = await connection.query(
            `
            SELECT v.cf_uid
            FROM videos v
            JOIN video_permissions vp ON vp.video_id = v.id
            WHERE v.id = ?
              AND vp.user_id = ?
            LIMIT 1
            `,
            [videoId, domainId]
        );

        if (videos.length === 0) {
            return res.status(404).send(domainId);
        }

        const cloudflareUID = videos[0].cf_uid;

        res.setHeader('Content-Type', 'text/html');
        res.send(generatePlayerHtml(cloudflareUID));

        connection.release();
    } catch (err) {
        console.error(err);
        res.status(500).send('Internal server error');
    }
});

function generatePlayerHtml(uid) {
    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8" />
    <title>Video Player</title>
    <style>
        html, body {
            margin: 0;
            padding: 0;
            background: #000;
            height: 100%;
        }
        iframe {
            width: 100%;
            height: 100%;
            border: none;
        }
    </style>
</head>
<body>
    <iframe
        src="https://iframe.videodelivery.net/${uid}"
        allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture;"
        allowfullscreen>
    </iframe>
</body>
</html>
`;
}
