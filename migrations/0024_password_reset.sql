CREATE TABLE IF NOT EXISTS preview_password_resets (
 token_hash TEXT PRIMARY KEY,
 account_id TEXT NOT NULL REFERENCES preview_accounts(id) ON DELETE CASCADE,
 verified_email TEXT NOT NULL,
 expires_at INTEGER NOT NULL,
 created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS preview_password_resets_account ON preview_password_resets(account_id);
CREATE INDEX IF NOT EXISTS preview_password_resets_expiry ON preview_password_resets(expires_at);
