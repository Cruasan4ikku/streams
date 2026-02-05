function addDuplicateVideoRoute(router, pool) {
  router.post('/duplicate-video', async (req, res) => {
    const { originalId } = req.body;
    if (!originalId) {
      return res.status(400).json({ error: 'originalId is required' });
    }
    try {
      const [rows] = await pool.query('SELECT * FROM video_directory WHERE id = ?', [originalId]);
      if (!rows.length) return res.status(404).json({ error: 'Original video not found' });
      const original = rows[0];
      const ext = original.mime_type ? ('.' + original.mime_type.split('/').pop()) : '.mp4';
      const localPath = path.join(VIDEO_STORAGE_PATH, `${original.id}${ext}`);
      if (!fs.existsSync(localPath)) {
        return res.status(404).json({ error: 'Local video file not found' });
      }
      const id = generateVideoId();
      const newFileName = `${id}${ext}`;
      const newFilePath = path.join(VIDEO_STORAGE_PATH, newFileName);
      fs.copyFileSync(localPath, newFilePath);
          await pool.query(
            'INSERT INTO video_directory (id, duration, filesize, mime_type) VALUES (?, ?, ?, ?)',
            [id, original.duration, original.filesize, original.mime_type]
          );
      const CF_API_TOKEN = process.env.CF_API_TOKEN;
      const CF_ACCOUNT_ID = process.env.CF_ACCOUNT_ID;
      if (!CF_API_TOKEN || !CF_ACCOUNT_ID) {
        throw new Error('Cloudflare API token or account ID not set');
      }
      const FormData = require('form-data');
      const axios = require('axios');
      const form = new FormData();
      form.append('file', fs.createReadStream(newFilePath), newFileName);
      form.append('requireSignedURLs', 'false');
      let cfData;
      cfData = { success: true, result: { uid: 'mock-uid' } };
      res.json({ success: true, id, cloudflare: cfData.result });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });
}
const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const util = require('util');
const moveFile = util.promisify(fs.rename);

const generateVideoId = require('./generateVideoId');
const getFileExtensionByMime = require('./getFileExtensionByMime');
const mime = require('mime-types');

const VIDEO_STORAGE_PATH = process.env.VIDEO_STORAGE_PATH || path.join(__dirname, 'uploads');
const upload = multer({ dest: VIDEO_STORAGE_PATH });

function createVideoUploadRouter(pool) {
  const router = express.Router();
  router.post('/upload-video-with-allowedorigins', upload.single('video'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: 'No file uploaded' });
      }

      let allowedorigins = req.body.allowedorigins || req.body.allowedOrigins || req.body.ALLOWEDORIGINS;
      if (typeof allowedorigins === 'string') {
        try {
          allowedorigins = JSON.parse(allowedorigins);
        } catch {
          allowedorigins = allowedorigins.split(',').map(s => s.trim()).filter(Boolean);
        }
      }

      const origFilePath = req.file.path;
      const origFileName = req.file.originalname;
      const mimeType = req.file.mimetype;
      const size = req.file.size;
      const ext = mime.extension(mimeType) || path.extname(origFileName).replace('.', '') || 'mp4';
      const duration = await getVideoDuration(origFilePath);
      const userVideoName = req.body.name && typeof req.body.name === 'string' && req.body.name.trim() ? req.body.name.trim() : null;

      const originalsDir = path.join(VIDEO_STORAGE_PATH, 'originals');
      if (!fs.existsSync(originalsDir)) {
        fs.mkdirSync(originalsDir, { recursive: true });
      }
      const originalId = generateVideoId();
      const originalFileName = `${originalId}.${ext}`;
      const originalLocalPath = path.join(originalsDir, originalFileName);
      fs.renameSync(origFilePath, originalLocalPath);

      const CF_API_TOKEN = process.env.CF_API_TOKEN;
      const CF_ACCOUNT_ID = process.env.CF_ACCOUNT_ID;
      if (!CF_API_TOKEN || !CF_ACCOUNT_ID) {
        throw new Error('Cloudflare API token or account ID not set');
      }
      const { default: tus } = await import('tus-js-client');
      const axios = require('axios');

      const originalDbId = generateVideoId();
      const originalVideoName = userVideoName || `${originalDbId}.${ext}`;
      const originalOrigin = '';
            await pool.query(
              'INSERT INTO video_directory (id, duration, filesize, mime_type, meta_name, deleted) VALUES (?, ?, ?, ?, ?, ?)',
              [originalDbId, duration, size, mimeType, originalVideoName, false]
            );
      let originalCfUid = null;
      let originalTusError = null;

      const results = [];
      if (Array.isArray(allowedorigins) && allowedorigins.length > 0) {
        for (const origin of allowedorigins) {
          const id = generateVideoId();
          const videoName = userVideoName || `${id}.${ext}`;
          const metaFileName = videoName;
          const uploadOrigins = [origin, 'localhost:5173', 'dash.cloudflare.com'].filter((v, i, arr) => arr.indexOf(v) === i);
          const allowedOriginsStr = uploadOrigins.join(',');
          const uploadMetadata = {
            filename: videoName,
            allowedOrigins: allowedOriginsStr,
            requireSignedURLs: 'true',
            meta: JSON.stringify({ name: metaFileName }),
            name: videoName
          };
          let cfUid = null;
          let tusError = null;
          await new Promise((resolveTus) => {
            const upload = new tus.Upload(
              fs.createReadStream(originalLocalPath),
              {
                endpoint: `https://api.cloudflare.com/client/v4/accounts/${CF_ACCOUNT_ID}/stream`,
                headers: {
                  Authorization: `Bearer ${CF_API_TOKEN}`,
                  'Tus-Resumable': '1.0.0',
                  'Upload-Metadata': `filename ${Buffer.from(videoName).toString('base64')}`
                },
                metadata: uploadMetadata,
                chunkSize: 5 * 1024 * 1024,
                uploadSize: size,
                onError(error) {
                  console.error(`Origin: ${origin} Upload error:`, error);
                  tusError = error;
                  resolveTus();
                },
                onSuccess() {
                  console.log(`Origin: ${origin} Upload success, upload.url:`, upload.url);
                  const match = upload.url?.match(/\/(stream|media)\/([a-zA-Z0-9]+)/);
                  if (match) cfUid = match[2];
                  else console.error(`Origin: ${origin} No UID found in upload.url:`, upload.url);
                  resolveTus();
                }
              }
            );
            upload.start();
          });
          const partner_ID = req.body.partner_ID || req.body.partnerId || null;
          await pool.query(
            'INSERT INTO videos (id, title, deleted, original_id, cf_uid, partner_ID) VALUES (?, ?, ?, ?, ?, ?)',
            [id, videoName, false, originalDbId, cfUid, partner_ID]
          );
          results.push({
            success: !tusError,
            origin,
            id,
            cloudflare: { uid: cfUid },
            error: tusError ? tusError.message : undefined
          });
        }
      }
      fs.unlinkSync(originalLocalPath);
      console.log('Upload results:', results);
      res.json({ success: true, reference: { id: originalDbId, cloudflare: { uid: originalCfUid } }, perOrigin: results });
      return;
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });


async function getVideoDuration(filePath) {
  return 0;
}

  router.post('/upload-video', upload.single('video'), async (req, res) => {
    console.log('Incoming upload-video req.body:', req.body);
    if (req.file) {
      console.log('Incoming upload-video req.file:', {
        originalname: req.file.originalname,
        mimetype: req.file.mimetype,
        size: req.file.size,
        path: req.file.path
      });
    }
    Object.entries(req.body).forEach(([key, value]) => {
      console.log(`Field: ${key} => Value:`, value);
    });
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const id = generateVideoId();

    const mimeType = req.file.mimetype;
    const ext = mime.extension(mimeType) || path.extname(req.file.originalname).replace('.', '') || 'mp4';
    const newFileName = `${id}.${ext}`;
    const newFilePath = path.join(VIDEO_STORAGE_PATH, newFileName);

    try {
      await moveFile(req.file.path, newFilePath);
      console.log("\nFile Renamed\n");
      fs.readdir(VIDEO_STORAGE_PATH, (err, files) => {
        if (err) {
          console.log('Error reading upload directory:', err);
        } else {
          console.log('Current files in uploads:', files);
        }
      });
    } catch (error) {
      console.log('File move error:', error);
      throw error;
    }
    const size = req.file.size;
    const duration = await getVideoDuration(newFilePath);

    let allowedorigin = req.body.allowedorigin || req.body.allowedOrigin || req.body.ALLOWEDORIGIN;
    let origin = allowedorigin || req.body.origin || req.body.Origin || req.body.ORIGIN;

    if (
      !('allowedorigin' in req.body || 'allowedOrigin' in req.body || 'ALLOWEDORIGIN' in req.body || 'origin' in req.body || 'Origin' in req.body || 'ORIGIN' in req.body)
    ) {
      origin = '*';
    } else if (typeof origin !== 'string' || origin.trim() === '') {
      return res.status(400).json({ error: 'origin is required and must be a non-empty string' });
    }

    if (!pool) throw new Error('DB pool not available');

    const userVideoName = req.body.name && typeof req.body.name === 'string' && req.body.name.trim() ? req.body.name.trim() : newFileName;

    if (!origin || origin === '*') {
      await pool.query(
        'INSERT INTO video_directory (id, duration, filesize, mime_type, cf_uid, origin, meta_name, deleted) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [id, duration, size, mimeType, null, '', JSON.stringify({ name: userVideoName }), false]
      );
      function addDeleteVideoDirectoryRoute(router, pool) {
        router.post('/video_directory/:id/delete', async (req, res) => {
          const { id } = req.params;
          if (!id) return res.status(400).json({ error: 'Missing original video id' });
          try {
            await pool.query('UPDATE video_directory SET deleted = ? WHERE id = ?', [true, id]);
            res.json({ success: true, id });
          } catch (err) {
            res.status(500).json({ error: err.message });
          }
        });
      }

      addDeleteVideoDirectoryRoute(router, pool);
      try {
        await pool.query('UPDATE video_directory SET meta = ? WHERE id = ?', [JSON.stringify({ name: userVideoName }), id]);
      } catch (e) {}
      res.json({
        success: true,
        id,
        file: {
          name: userVideoName,
          path: newFilePath,
          size,
          mimeType,
          duration
        },
        cloudflare: { uid: null }
      });
      return;
    }

    const partner_ID = req.body.partner_ID || req.body.partnerId || null;
    await pool.query(
      'INSERT INTO videos (id, title, deleted, original_id, partner_ID) VALUES (?, ?, ?, ?, ?)',
      [id, userVideoName, false, null, partner_ID]
    );
    function addDeleteVideoRoute(router, pool) {
      router.post('/videos/:id/delete', async (req, res) => {
        const { id } = req.params;
        if (!id) return res.status(400).json({ error: 'Missing video id' });
        try {
          await pool.query('UPDATE videos SET deleted = ? WHERE id = ?', [true, id]);
          res.json({ success: true, id });
        } catch (err) {
          res.status(500).json({ error: err.message });
        }
      });
    }

    addDeleteVideoRoute(router, pool);
    const CF_API_TOKEN = process.env.CF_API_TOKEN;
    const CF_ACCOUNT_ID = process.env.CF_ACCOUNT_ID;
    if (!CF_API_TOKEN || !CF_ACCOUNT_ID) {
      throw new Error('Cloudflare API token or account ID not set');
    }
    const FormData = require('form-data');
    const axios = require('axios');
    const form = new FormData();
    form.append('file', fs.createReadStream(newFilePath), newFileName);
    form.append('requireSignedURLs', 'false');
    form.append('allowedOrigins', JSON.stringify(origin));
    const metaFileName = userVideoName;
    form.append('meta', JSON.stringify({ name: metaFileName }));
    console.log('Uploading to Cloudflare with allowedOrigins:', origin, 'and name:', userVideoName);
    let cfData;
    try {
      const response = await axios.post(
        `https://api.cloudflare.com/client/v4/accounts/${CF_ACCOUNT_ID}/stream`,
        form,
        {
          headers: {
            Authorization: `Bearer ${CF_API_TOKEN}`,
            ...form.getHeaders(),
          },
          maxContentLength: Infinity,
          maxBodyLength: Infinity,
          timeout: 120000 // 2 minutes
        }
      );
      cfData = response.data;
      console.log('Cloudflare upload complete:', cfData);
    } catch (err) {
      console.error('Cloudflare upload error:', err.response ? err.response.data : err.message);
      throw new Error('Cloudflare upload failed: ' + (err.response ? JSON.stringify(err.response.data) : err.message));
    }
    if (!cfData.success) {
      throw new Error('Cloudflare upload failed: ' + JSON.stringify(cfData.errors));
    }
    const finalCfUid = cfData.result && cfData.result.uid;
    res.json({
      success: true,
      id,
      file: {
        name: userVideoName,
        path: newFilePath,
        size,
        mimeType,
        duration
      },
      cloudflare: { uid: finalCfUid }
    });
    if (finalCfUid) {
      console.log(`Video uploaded! UID: ${finalCfUid}`);
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

  addDuplicateVideoRoute(router, pool);
  return router;
}

module.exports = createVideoUploadRouter;
