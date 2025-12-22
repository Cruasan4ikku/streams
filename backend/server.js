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

async function getStreamLink(uid) {
  if (!uid) throw new Error('Missing video uid');
  if (!CF_ACCOUNT_ID) throw new Error('Missing Cloudflare Account ID');
  if (!CF_API_TOKEN) throw new Error('Missing Cloudflare API Token');
  const url = `https://api.cloudflare.com/client/v4/accounts/${CF_ACCOUNT_ID}/stream/${uid}`;
  try {
    const res = await fetch(url, {
      headers: {
        'Authorization': `Bearer ${CF_API_TOKEN}`,
        'Content-Type': 'application/json',
      },
    });
    const data = await res.json();
    if (!data.success) throw new Error(JSON.stringify(data.errors));
    const hls = data.result.playback?.hls;
    if (hls) {
      console.log('[Cloudflare HLS URL]', hls);
    } else {
      console.log('[Cloudflare HLS URL not ready yet for uid]', uid);
    }
    return {
      hls,
      dash: data.result.playback?.dash,
      mp4: data.result.playback?.mp4,
      poster: data.result.thumbnail,
    };
  } catch (error) {
    console.error('Error fetching stream link:', error);
    throw error;
  }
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

const app = express();
const PORT = process.env.PORT || 3000;

// Get Cloudflare Stream playback links for a given UID
app.get('/api/videos/:uid/playback', async (req, res) => {
  try {
    const result = await getStreamLink(req.params.uid);
    res.json(result);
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
app.use(cors({ origin: '*' }));

// Request Logger
app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
    next();
});

// CLOUDFLARE CONFIG

const CF_STREAM_DOMAIN = process.env.CF_STREAM_DOMAIN || 'customer-xyz.cloudflarestream.com';
const CF_KEY_ID = process.env.CF_STREAM_KEY_ID;
const CF_PRIVATE_KEY = process.env.CF_STREAM_RSA_PRIVATE_KEY 
  ? Buffer.from(process.env.CF_STREAM_RSA_PRIVATE_KEY, 'base64').toString('utf-8') 
  : null;

// Cloudflare Stream API configuration (for creating videos from a URL)
const CF_ACCOUNT_ID = process.env.CF_ACCOUNT_ID;
const CF_API_TOKEN = process.env.CF_API_TOKEN; 

// Cloudflare SDK client
let Cloudflare;
try {
  Cloudflare = require('cloudflare');
} catch (e) {
  Cloudflare = null;
}

const client = Cloudflare
  ? new Cloudflare({ apiToken: CF_API_TOKEN })
  : null;

async function getStreamEmbed(uid) {
  if (!client) throw new Error('Cloudflare SDK not installed');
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
  const userId = req.query.userId;
  if (!userId) return res.status(400).json({ error: 'userId is required' });
  try {
    const [[userStats]] = await pool.query(
      'SELECT u.id, u.name, u.email, u.usage_minutes, u.last_active, COUNT(v.id) as videoCount FROM users u LEFT JOIN videos v ON v.id IN (SELECT video_id FROM video_permissions WHERE user_id = u.id) WHERE u.id = ? GROUP BY u.id',
      [userId]
    );
    if (!userStats) return res.status(404).json({ error: 'User not found' });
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
  origins.push('http://127.0.0.1:5500', 'http://127.0.0.1:5501', 'http://localhost:5173', 'https://attendance-grain-green-symbols.trycloudflare.com/');
  return origins;
};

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
          '127.0.0.1:5502',    
          '127.0.0.1:5500',   
          '127.0.0.1:5501',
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
    
const signStreamUrl = (videoId, allowedReferrers = []) => {
  if (!CF_PRIVATE_KEY) {
    return `https://${CF_STREAM_DOMAIN}/${videoId}/manifest/video.m3u8`;
  }
  const expiry = Math.floor(Date.now() / 1000) + (6 * 60 * 60); 
  let accessRules;
  if (allowedReferrers.length > 0) {
    accessRules = allowedReferrers.map(referrer => ({
      type: 'referrer',
      action: 'allow',
      data: { origin: [referrer + '/*'] }
    }));
  } else {
    accessRules = [{ type: 'any', action: 'allow' }];
  }
  const payload = {
    sub: videoId,
    exp: expiry,
    nbf: Math.floor(Date.now() / 1000) - 60,
    accessRules: accessRules
  };
  // Change to HS256 if using symmetric key
  const token = jwt.sign(payload, CF_PRIVATE_KEY, { algorithm: 'HS256' }); // Assuming CF_PRIVATE_KEY is the symmetric key
  return `https://${CF_STREAM_DOMAIN}/${videoId}/manifest/video.m3u8?token=${token}`;
};

// --- ROUTES ---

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
      await pool.query('UPDATE users SET last_active = NOW() WHERE id = ?', [user.id]);
      user.usageMinutes = parseFloat(user.usage_minutes || 0);
      user.websiteUrl = user.website_url;
      user.billingCycleStart = user.created_at; 
      return res.json(user);
    } else {
      if (isSocial) {
        const id = crypto.randomUUID();
        const newUser = { id, email, name, role: 'USER', status: 'ACTIVE', plan: 'FREE', provider: provider || 'GOOGLE', usage_minutes: 0 };
        await pool.query('INSERT INTO users (id, email, name, role, status, plan, provider) VALUES (?, ?, ?, ?, ?, ?, ?)', [id, email, name, 'USER', 'ACTIVE', 'FREE', provider]);
        return res.json({ ...newUser, usageMinutes: 0, websiteUrl: '' });
      }
      return res.status(404).json({ error: 'User not found' });
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/auth/register', async (req, res) => {
    const { email, name, role } = req.body;
    try {
        const id = crypto.randomUUID();
        await pool.query('INSERT INTO users (id, email, name, role, status, plan, provider) VALUES (?, ?, ?, ?, ?, ?, ?)', [id, email, name, role || 'USER', 'ACTIVE', 'FREE', 'EMAIL']);
        const [rows] = await pool.query('SELECT * FROM users WHERE id = ?', [id]);
        const user = rows[0];
        user.usageMinutes = 0;
        user.websiteUrl = '';
        res.json(user);
    } catch (err) {
        if (err.code === 'ER_DUP_ENTRY') return res.status(400).json({ error: 'Email already exists' });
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

        const mappedVideos = rows.map(v => {
             const allowedUserIds = v.allowed_users ? v.allowed_users.split(',') : [];
             const allowedOrigins = allowedUserIds.map(uid => userMap.get(uid)).filter(url => !!url);
             return {
                 id: v.id, cfUid: v.cf_uid, title: v.title, filename: 'video.mp4', accessType: v.access_type,
                 allowedUserIds, allowedOrigins, uploadDate: v.upload_date, duration: v.duration, status: v.status,
                 thumbnailUrl: v.thumbnail_url || `https://customer-${process.env.CF_ACCOUNT_ID || 'demo'}.cloudflarestream.com/${v.cf_uid}/thumbnails/thumbnail.jpg`,
                 playbackUrl: `https://${CF_STREAM_DOMAIN}/${v.cf_uid}/manifest/video.m3u8`
             };
        });
        res.json({ data: mappedVideos, total: countResult[0].total });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/videos/from-url', async (req, res) => {
    const { title, sourceUrl, accessType, allowedUserIds } = req.body;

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
                'INSERT INTO videos (id, cf_uid, title, access_type, duration, status) VALUES (?, ?, ?, ?, ?, ?)',
                [
                    id,
                    cfResult.uid,
                    title || 'Untitled Video',
                    accessType || 'RESTRICTED',
                    0,
                    'processing', // will be ready once Cloudflare finishes encoding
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
        await connection.query('INSERT INTO videos (id, cf_uid, title, access_type, duration, status) VALUES (?, ?, ?, ?, ?, ?)', [id, cfUid, title, accessType || 'RESTRICTED', duration || 0, 'ready']);
        if (allowedUserIds && allowedUserIds.length > 0) {
            const values = allowedUserIds.map(uid => [id, uid]);
            await connection.query('INSERT INTO video_permissions (video_id, user_id) VALUES ?', [values]);
        }
        await connection.commit();
        res.json({ success: true, id });
    } catch (err) {
        await connection.rollback();
        res.status(500).json({ error: err.message });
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

        const allowedReferrers = allowedOrigins(user);
        const signedUrl = signStreamUrl(videoRows[0].cf_uid, allowedReferrers);
        console.log('Generated stream URL:', signedUrl);
        res.json({ streamUrl: signedUrl });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.get('/api/stats', async (req, res) => {
    const { userId, startDate, endDate } = req.query;
    try {
      let query = `SELECT ds.date, ds.minutes, ds.site, v.id as videoId FROM daily_stats ds JOIN users u ON ds.partner_id = u.id JOIN videos v ON ds.video_id = v.id WHERE ds.date >= ? AND ds.date <= ?`;
      const params = [startDate, endDate];
      if (userId) { query += ' AND ds.partner_id = ?'; params.push(userId); }
      console.log('[API /api/stats] userId:', userId, 'startDate:', startDate, 'endDate:', endDate);
      console.log('[API /api/stats] SQL:', query);
      console.log('[API /api/stats] params:', params);
      const [rows] = await pool.query(query, params);
      console.log('[API /api/stats] rows:', rows);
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

    const allowedReferrers = allowedOrigins(user);
    const signedUrl = signStreamUrl(videoRows[0].cf_uid, allowedReferrers);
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
    const { partner_id } = sessionRows[0];
    const [userRows] = await pool.query('SELECT website_url FROM users WHERE id = ?', [partner_id]);
    if (userRows.length === 0) {
      console.log('User not found for partner_id:', partner_id);
      return res.status(400).json({ error: 'User not found' });
    }
    const userWebsite = userRows[0].website_url;
    // For testing, allow specific origins
    const allowedOrigins = [
      'http://127.0.0.1:5500',
      'http://127.0.0.1:5501',
      'http://localhost:5173',
      'https://attendance-grain-green-symbols.trycloudflare.com/'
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
