-- Putovio preview host profile fields; public display data only.
ALTER TABLE preview_accounts ADD COLUMN public_name TEXT NOT NULL DEFAULT '';
ALTER TABLE preview_accounts ADD COLUMN bio TEXT NOT NULL DEFAULT '';
ALTER TABLE preview_accounts ADD COLUMN avatar_key TEXT NOT NULL DEFAULT '';
