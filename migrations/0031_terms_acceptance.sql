CREATE TABLE IF NOT EXISTS putovio_terms_acceptance (
 account_id TEXT NOT NULL REFERENCES preview_accounts(id) ON DELETE CASCADE,
 terms_version TEXT NOT NULL,
 accepted_at INTEGER NOT NULL,
 method TEXT NOT NULL CHECK (method IN ('password','email','google')),
 PRIMARY KEY (account_id,terms_version)
);
ALTER TABLE preview_auth_intents ADD COLUMN terms_version TEXT NOT NULL DEFAULT '';
