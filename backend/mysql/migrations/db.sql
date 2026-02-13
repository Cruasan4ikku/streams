ALTER TABLE users
  ADD COLUMN IF NOT EXISTS password VARCHAR(255),
  ADD COLUMN IF NOT EXISTS provider VARCHAR(50) DEFAULT 'EMAIL',
  ADD COLUMN IF NOT EXISTS usage_minutes DECIMAL(10,2) DEFAULT 0,
  ADD COLUMN IF NOT EXISTS subscription_start_time DATETIME DEFAULT NULL;

ALTER TABLE video_directory
  ADD COLUMN IF NOT EXISTS name VARCHAR(255) DEFAULT NULL;

CREATE TABLE IF NOT EXISTS plans (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(50) NOT NULL UNIQUE,
  origin_limit INT NOT NULL DEFAULT 1
);

INSERT IGNORE INTO plans (name, origin_limit) VALUES
  ('FREE', 1),
  ('BASIC', 3),
  ('PRO', 10);

CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(36) NOT NULL PRIMARY KEY,
  email VARCHAR(255) NOT NULL UNIQUE,
  name VARCHAR(255) DEFAULT NULL,
  password VARCHAR(255) DEFAULT NULL,
  role VARCHAR(50) DEFAULT 'USER',
  status VARCHAR(50) DEFAULT 'ACTIVE',
  plan VARCHAR(50) DEFAULT 'FREE',
  provider VARCHAR(50) DEFAULT 'EMAIL',
  usage_minutes DECIMAL(10,2) DEFAULT 0,
  website_url VARCHAR(255) DEFAULT NULL,
  created_at_time DATETIME DEFAULT CURRENT_TIMESTAMP,
  last_active_time DATETIME DEFAULT NULL,
  subscription_start_time DATETIME DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS videos (
  id VARCHAR(36) NOT NULL PRIMARY KEY,
  cf_uid VARCHAR(128) DEFAULT NULL,
  title VARCHAR(255) DEFAULT NULL,
  duration DECIMAL(10,2) DEFAULT 0,
  filesize BIGINT DEFAULT 0,
  status VARCHAR(50) DEFAULT NULL,
  original_id VARCHAR(36) DEFAULT NULL,
  partner_ID VARCHAR(36) DEFAULT NULL,
  deleted BOOLEAN DEFAULT FALSE,
  upload_date DATETIME DEFAULT CURRENT_TIMESTAMP,
  thumbnail_url VARCHAR(512) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS video_directory (
  id VARCHAR(36) NOT NULL PRIMARY KEY,
  duration DECIMAL(10,2) DEFAULT 0,
  filesize BIGINT DEFAULT 0,
  mime_type VARCHAR(100) DEFAULT NULL,
  meta_name VARCHAR(255) DEFAULT NULL,
  cf_uid VARCHAR(128) DEFAULT NULL,
  origin VARCHAR(255) DEFAULT NULL,
  meta JSON DEFAULT NULL,
  deleted BOOLEAN DEFAULT FALSE,
  name VARCHAR(255) DEFAULT NULL,
  upload_date DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS video_permissions (
  video_id VARCHAR(36) NOT NULL,
  user_id VARCHAR(36) NOT NULL,
  PRIMARY KEY (video_id, user_id),
  KEY idx_video_permissions_user (user_id),
  CONSTRAINT fk_vp_video FOREIGN KEY (video_id) REFERENCES videos(id) ON DELETE CASCADE,
  CONSTRAINT fk_vp_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS daily_stats (
  date DATE NOT NULL,
  partner_id VARCHAR(36) DEFAULT NULL,
  video_id VARCHAR(36) NOT NULL,
  site VARCHAR(255) DEFAULT NULL,
  minutes DECIMAL(10,2) DEFAULT 0,
  PRIMARY KEY (date, partner_id, video_id, site),
  KEY idx_daily_stats_video (video_id),
  KEY idx_daily_stats_partner (partner_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS views (
  id VARCHAR(36) NOT NULL PRIMARY KEY,
  token_id VARCHAR(255) DEFAULT NULL,
  event VARCHAR(100) DEFAULT NULL,
  current_time INT DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


INSERT INTO video_directory (id, duration, filesize, mime_type) VALUES (?, ?, ?, ?);

INSERT INTO video_directory (id, duration, filesize, mime_type, meta_name, deleted) VALUES (?, ?, ?, ?, ?, ?);

INSERT INTO videos (id, title, deleted, original_id, cf_uid, partner_ID) VALUES (?, ?, ?, ?, ?, ?);


INSERT INTO video_directory (id, duration, filesize, mime_type, cf_uid, origin, meta_name, deleted) VALUES (?, ?, ?, ?, ?, ?, ?, ?);

INSERT INTO videos (id, title, deleted, original_id, partner_ID) VALUES (?, ?, ?, ?, ?);

UPDATE video_directory SET deleted = ? WHERE id = ?;

UPDATE video_directory SET meta = ? WHERE id = ?;

UPDATE videos SET deleted = ? WHERE id = ?;

INSERT INTO daily_stats (date, partner_id, video_id, site, minutes) VALUES (?, ?, ?, ?, ?)
  ON DUPLICATE KEY UPDATE minutes = VALUES(minutes);

DELETE FROM daily_stats WHERE date = ? AND video_id = ? AND NOT (site = ? AND partner_id <=> ?);

SELECT * FROM video_directory WHERE id = ?;
SELECT * FROM videos WHERE id = ? OR cf_uid = ?;
SELECT user_id FROM video_permissions WHERE video_id = ?;
SELECT website_url FROM users WHERE id IN (?);
SELECT id FROM videos WHERE cf_uid = ?;

INSERT INTO users (id, email, name, role, status, plan, provider, usage_minutes) VALUES (?, ?, ?, ?, ?, ?, ?, ?);
INSERT INTO users (id, email, name, password, role, status, plan, provider, usage_minutes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?);
UPDATE users SET last_active_time = NOW() WHERE id = ?;

INSERT INTO videos (id, cf_uid, title, duration, status, original_id) VALUES (?, ?, ?, ?, 'processing', NULL);

INSERT INTO video_permissions (video_id, user_id) VALUES ?;

INSERT INTO views (id, token_id, event, current_time) VALUES (?, ?, ?, ?);

DELETE FROM users WHERE id = ?;
DELETE FROM videos WHERE id = ?;

SELECT u.id, u.name, u.email, u.usage_minutes, u.last_active_time, COUNT(v.id) as videoCount
  FROM users u
  LEFT JOIN videos v ON v.id IN (SELECT video_id FROM video_permissions WHERE user_id = u.id)
  WHERE u.id = ? GROUP BY u.id;

SELECT date, SUM(minutes) as minutes, origin, site FROM daily_stats WHERE (origin IN (?) OR site IN (?)) AND date BETWEEN ? AND ? GROUP BY date, origin, site ORDER BY date DESC LIMIT 30;
