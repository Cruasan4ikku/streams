// Utility to generate a unique video ID
const { randomUUID } = require('crypto');

module.exports = function generateVideoId() {
  return randomUUID();
};
