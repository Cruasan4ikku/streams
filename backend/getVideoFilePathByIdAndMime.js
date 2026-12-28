// Utility to get the full path to a video file by ID and mime type
const path = require('path');
const mime = require('mime-types');

const VIDEO_STORAGE_PATH = process.env.VIDEO_STORAGE_PATH || path.join(__dirname, 'uploads');

function getVideoFilePathByIdAndMime(id, mimeType) {
  const ext = mime.extension(mimeType);
  if (!ext) throw new Error('Unknown file extension for mime type: ' + mimeType);
  return path.join(VIDEO_STORAGE_PATH, `${id}.${ext}`);
}

module.exports = getVideoFilePathByIdAndMime;
