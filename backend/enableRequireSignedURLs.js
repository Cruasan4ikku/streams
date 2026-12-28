// Script to enable requireSignedURLs for all Cloudflare Stream videos in your account
// Usage: node enableRequireSignedURLs.js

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
require('dotenv').config();

async function main() {
  const CF_API_TOKEN = process.env.CF_API_TOKEN;
  const CF_ACCOUNT_ID = process.env.CF_ACCOUNT_ID;

  if (!CF_ACCOUNT_ID || !CF_API_TOKEN) {
    console.error("Missing CF_ACCOUNT_ID or CF_API_TOKEN in .env");
    process.exit(1);
  }
}

async function getAllVideos() {
  let videos = [];
  let page = 1;
  let totalPages = 1;
  do {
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
    totalPages = data.result_info.total_pages;
    page++;
  } while (page <= totalPages);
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
    try {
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
        console.error(`Failed for ${video.uid}:`, JSON.stringify(data.errors));
      }
    } catch (err) {
      console.error(`Exception for ${video.uid}:`, err);
    }
  }
}

enableRequireSignedURLsForAll().catch(err => {
  console.error('Error:', err);
  process.exit(1);
});
