const mime = require('mime-types');

module.exports = function getFileExtensionByMime(mimeType) {
  return mime.extension(mimeType);
};