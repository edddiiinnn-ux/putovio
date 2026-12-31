CREATE TABLE IF NOT EXISTS putovio_founders_campaign (
 id INTEGER PRIMARY KEY CHECK(id=1), enabled INTEGER NOT NULL CHECK(enabled IN (0,1))
);
INSERT OR IGNORE INTO putovio_founders_campaign VALUES(1,1);
CREATE TABLE IF NOT EXISTS putovio_founders (
 slot INTEGER PRIMARY KEY CHECK(slot BETWEEN 1 AND 200),
 account_id TEXT NOT NULL UNIQUE,
 email_key TEXT NOT NULL UNIQUE,
 phone_key TEXT NOT NULL UNIQUE,
 granted_at INTEGER NOT NULL,
 expires_at INTEGER NOT NULL,
 revoked_at INTEGER,
 revoked_reason TEXT NOT NULL DEFAULT ''
);
CREATE TABLE IF NOT EXISTS putovio_stars_promotions (
 id TEXT PRIMARY KEY, account_id TEXT NOT NULL REFERENCES putovio_founders(account_id),
 draft_id TEXT NOT NULL, days INTEGER NOT NULL, cost INTEGER NOT NULL,
 starts_at INTEGER NOT NULL, ends_at INTEGER NOT NULL,
 CHECK((days=3 AND cost=100) OR (days=7 AND cost=250) OR (days=14 AND cost=500) OR (days=30 AND cost=1000)),
 CHECK(ends_at=starts_at+days*86400000)
);
CREATE INDEX IF NOT EXISTS idx_stars_account ON putovio_stars_promotions(account_id,ends_at);
CREATE INDEX IF NOT EXISTS idx_stars_draft ON putovio_stars_promotions(draft_id,ends_at);
