ALTER TABLE users
ADD COLUMN firebase_uid VARCHAR(128) NOT NULL UNIQUE;

UPDATE users
SET
    firebase_uid = CONCAT('legacy_', id)
WHERE
    firebase_uid IS NULL;