ALTER TABLE preview_accounts ADD COLUMN suspended INTEGER NOT NULL DEFAULT 0 CHECK(suspended IN (0,1));
ALTER TABLE preview_drafts ADD COLUMN paused INTEGER NOT NULL DEFAULT 0 CHECK(paused IN (0,1));
ALTER TABLE preview_booking_reviews ADD COLUMN hidden INTEGER NOT NULL DEFAULT 0 CHECK(hidden IN (0,1));
CREATE TABLE IF NOT EXISTS preview_admins (
 account_id TEXT PRIMARY KEY REFERENCES preview_accounts(id) ON DELETE CASCADE,
 granted_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS preview_admin_audit (
 id TEXT PRIMARY KEY,
 actor_id TEXT NOT NULL,
 target_id TEXT NOT NULL,
 action TEXT NOT NULL,
 created_at INTEGER NOT NULL
);
