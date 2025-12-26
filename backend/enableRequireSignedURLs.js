// Script to enable requireSignedURLs for all Cloudflare Stream videos in your account
// Usage: node enableRequireSignedURLs.js

const fetch = require('node-fetch');
require('dotenv').config();

const CF_ACCOUNT_ID = process.env.CF_ACCOUNT_ID;
const CF_API_TOKEN = process.env.CF_API_TOKEN;

if (!CF_ACCOUNT_ID || !CF_API_TOKEN) {
  console.error('Missing CF_ACCOUNT_ID or CF_API_TOKEN in .env');
  process.exit(1);
}

async function getAllVideos() {
  let videos = [];
  let page = 1;
  let hasMore = true;
  while (hasMore) {
    const url = `https://api.cloudflare.com/client/v4/accounts/${CF_ACCOUNT_ID}/stream?per_page=100&page=${page}`;
    const res = await fetch(url, {
      headers: {
        'Authorization': `Bearer ${CF_API_TOKEN}`,
        'Content-Type': 'application/json',
      },
    });
    const data = await res.json();
    if (!data.success) throw new Error(JSON.stringify(data.errors));
    videos = videos.concat(data.result);
    hasMore = data.result_info && data.result_info.total_count > videos.length;
    page++;
  }
  return videos;
}

async function enableRequireSignedURLsForAll() {
  const videos = await getAllVideos();
  console.log(`Found ${videos.length} videos.`);
  for (const video of videos) {
    if (video.requireSignedURLs) {
      console.log(`Already enabled for ${video.uid}`);
      continue;
    }
    const url = `https://api.cloudflare.com/client/v4/accounts/${CF_ACCOUNT_ID}/stream/${video.uid}`;
    const res = await fetch(url, {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${CF_API_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ requireSignedURLs: true }),
    });
    const data = await res.json();
    if (data.success) {
      console.log(`Enabled requireSignedURLs for ${video.uid}`);
    } else {
      console.error(`Failed for ${video.uid}:`, data.errors);
    }
  }
}

enableRequireSignedURLsForAll().catch(err => {
  console.error('Error:', err);
  process.exit(1);
});
