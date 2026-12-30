-- Private contact and identity details collected at host account registration.
ALTER TABLE preview_accounts ADD COLUMN first_name TEXT NOT NULL DEFAULT '';
ALTER TABLE preview_accounts ADD COLUMN last_name TEXT NOT NULL DEFAULT '';
ALTER TABLE preview_accounts ADD COLUMN address TEXT NOT NULL DEFAULT '';
ALTER TABLE preview_accounts ADD COLUMN email TEXT NOT NULL DEFAULT '';
ALTER TABLE preview_accounts ADD COLUMN phone TEXT NOT NULL DEFAULT '';
CREATE UNIQUE INDEX IF NOT EXISTS idx_preview_accounts_email_host ON preview_accounts(email) WHERE role='host' AND email<>'';
