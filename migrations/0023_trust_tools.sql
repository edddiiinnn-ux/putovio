CREATE TABLE IF NOT EXISTS preview_identity_requests (
 account_id TEXT PRIMARY KEY REFERENCES preview_accounts(id) ON DELETE CASCADE,
 status TEXT NOT NULL CHECK(status IN ('requested','withdrawn')),
 requested_at INTEGER NOT NULL, updated_at INTEGER NOT NULL
);
