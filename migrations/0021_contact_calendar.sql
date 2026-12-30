CREATE TABLE IF NOT EXISTS preview_verified_contacts (
 account_id TEXT NOT NULL REFERENCES preview_accounts(id) ON DELETE CASCADE,
 kind TEXT NOT NULL CHECK(kind IN ('email','phone')), value TEXT NOT NULL,
 verified_at INTEGER NOT NULL, whatsapp INTEGER NOT NULL DEFAULT 0 CHECK(whatsapp IN (0,1)), viber INTEGER NOT NULL DEFAULT 0 CHECK(viber IN (0,1)),
 PRIMARY KEY(account_id,kind)
);
CREATE TABLE IF NOT EXISTS preview_contact_checks (
 account_id TEXT NOT NULL REFERENCES preview_accounts(id) ON DELETE CASCADE,
 kind TEXT NOT NULL CHECK(kind IN ('email','phone')), value TEXT NOT NULL, digest TEXT NOT NULL, salt TEXT NOT NULL,
 expires_at INTEGER NOT NULL, sent_at INTEGER NOT NULL, attempts INTEGER NOT NULL DEFAULT 0,
 PRIMARY KEY(account_id,kind)
);
CREATE TABLE IF NOT EXISTS preview_ical_feeds (
 draft_id TEXT NOT NULL REFERENCES preview_drafts(id) ON DELETE CASCADE,
 source TEXT NOT NULL CHECK(source IN ('airbnb','booking')), url TEXT NOT NULL,
 next_at INTEGER NOT NULL DEFAULT 0, synced_at INTEGER, error TEXT NOT NULL DEFAULT '',
 PRIMARY KEY(draft_id,source)
);
CREATE INDEX IF NOT EXISTS preview_ical_due ON preview_ical_feeds(next_at);
CREATE TABLE IF NOT EXISTS preview_ical_exports (
 draft_id TEXT PRIMARY KEY REFERENCES preview_drafts(id) ON DELETE CASCADE,
 token TEXT NOT NULL UNIQUE
);
