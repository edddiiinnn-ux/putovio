CREATE TABLE IF NOT EXISTS preview_accounts (
 id TEXT PRIMARY KEY, username TEXT NOT NULL UNIQUE, password_salt TEXT NOT NULL, password_hash TEXT NOT NULL,
 role TEXT NOT NULL CHECK(role IN ('guest','host')), created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS preview_sessions (
 token_hash TEXT PRIMARY KEY, account_id TEXT NOT NULL REFERENCES preview_accounts(id) ON DELETE CASCADE, expires_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS preview_sessions_account ON preview_sessions(account_id);
CREATE TABLE IF NOT EXISTS preview_auth_limits (
 bucket_key TEXT PRIMARY KEY, expires_at INTEGER NOT NULL, attempts INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS preview_drafts (
 id TEXT PRIMARY KEY, owner_id TEXT NOT NULL REFERENCES preview_accounts(id) ON DELETE CASCADE,
 title TEXT NOT NULL, city TEXT NOT NULL, country TEXT NOT NULL, type TEXT NOT NULL,
 guests INTEGER NOT NULL CHECK(guests BETWEEN 1 AND 20), price INTEGER NOT NULL CHECK(price BETWEEN 0 AND 9999),
 amenities TEXT NOT NULL, description TEXT NOT NULL, created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS preview_drafts_owner ON preview_drafts(owner_id,created_at);
